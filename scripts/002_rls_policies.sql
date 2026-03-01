-- 002_rls_policies.sql
-- Row Level Security for all tables

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_snapshots ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Allow service role to insert profiles (for Telegram auth flow)
CREATE POLICY "profiles_insert_service" ON public.profiles
  FOR INSERT WITH CHECK (true);

-- CHANNELS policies
-- Public can read all channels (for leaderboard)
CREATE POLICY "channels_select_public" ON public.channels
  FOR SELECT USING (true);

-- Owners can update their own channels
CREATE POLICY "channels_update_owner" ON public.channels
  FOR UPDATE USING (auth.uid() = owner_id);

-- Authenticated users can insert channels
CREATE POLICY "channels_insert_authenticated" ON public.channels
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Owners can delete their channels
CREATE POLICY "channels_delete_owner" ON public.channels
  FOR DELETE USING (auth.uid() = owner_id);

-- CHANNEL_POSTS policies
-- Public can read all posts (for channel profile pages)
CREATE POLICY "channel_posts_select_public" ON public.channel_posts
  FOR SELECT USING (true);

-- Service role inserts posts via webhook (uses service key, bypasses RLS)
-- We still need a permissive policy for admin inserts
CREATE POLICY "channel_posts_insert_service" ON public.channel_posts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "channel_posts_update_service" ON public.channel_posts
  FOR UPDATE USING (true);

-- POST_REACTIONS policies
CREATE POLICY "post_reactions_select_public" ON public.post_reactions
  FOR SELECT USING (true);

CREATE POLICY "post_reactions_insert_service" ON public.post_reactions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "post_reactions_update_service" ON public.post_reactions
  FOR UPDATE USING (true);

-- MEMBER_SNAPSHOTS policies
CREATE POLICY "member_snapshots_select_public" ON public.member_snapshots
  FOR SELECT USING (true);

CREATE POLICY "member_snapshots_insert_service" ON public.member_snapshots
  FOR INSERT WITH CHECK (true);
