-- 003_functions.sql
-- Ranking score function and helpers

-- Function to recalculate engagement scores and rank positions
CREATE OR REPLACE FUNCTION public.recalculate_rankings()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  max_members FLOAT;
  max_views FLOAT;
  max_reactions FLOAT;
BEGIN
  -- Get max values for normalization
  SELECT
    GREATEST(COALESCE(MAX(member_count), 1), 1),
    GREATEST(COALESCE(MAX(total_views_30d), 1), 1),
    GREATEST(COALESCE(MAX(total_reactions_30d), 1), 1)
  INTO max_members, max_views, max_reactions
  FROM public.channels
  WHERE is_verified = true;

  -- Update engagement scores
  UPDATE public.channels
  SET engagement_score = (
    0.5 * (member_count::float / max_members) +
    0.3 * (total_views_30d::float / max_views) +
    0.2 * (total_reactions_30d::float / max_reactions)
  )
  WHERE is_verified = true;

  -- Update rank positions
  WITH ranked AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY engagement_score DESC) as new_rank
    FROM public.channels
    WHERE is_verified = true
  )
  UPDATE public.channels c
  SET rank_position = r.new_rank
  FROM ranked r
  WHERE c.id = r.id;
END;
$$;

-- Function to get channel anniversary info
CREATE OR REPLACE FUNCTION public.get_channel_age_days(channel_uuid UUID)
RETURNS INT
LANGUAGE sql
STABLE
AS $$
  SELECT EXTRACT(DAY FROM (now() - channel_created_at))::INT
  FROM public.channels
  WHERE id = channel_uuid;
$$;
