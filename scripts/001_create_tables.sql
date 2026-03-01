-- 001_create_tables.sql
-- TeleRank database schema

-- Profiles: Telegram-authenticated users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_id BIGINT UNIQUE NOT NULL,
  telegram_username TEXT,
  first_name TEXT,
  last_name TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Channels: Registered Telegram channels
CREATE TABLE IF NOT EXISTS public.channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_chat_id BIGINT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  username TEXT,
  description TEXT,
  photo_url TEXT,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_code TEXT,
  member_count INT DEFAULT 0,
  total_posts INT DEFAULT 0,
  total_views_30d BIGINT DEFAULT 0,
  total_reactions_30d BIGINT DEFAULT 0,
  engagement_score FLOAT DEFAULT 0,
  rank_position INT,
  created_at TIMESTAMPTZ DEFAULT now(),
  channel_created_at TIMESTAMPTZ
);

-- Channel Posts: Tracked posts from channels
CREATE TABLE IF NOT EXISTS public.channel_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  telegram_message_id BIGINT NOT NULL,
  text_preview TEXT,
  view_count INT DEFAULT 0,
  reaction_count INT DEFAULT 0,
  posted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(channel_id, telegram_message_id)
);

-- Post Reactions: Reaction breakdown per post
CREATE TABLE IF NOT EXISTS public.post_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.channel_posts(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  count INT DEFAULT 0,
  UNIQUE(post_id, emoji)
);

-- Member Snapshots: Daily member count tracking
CREATE TABLE IF NOT EXISTS public.member_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  member_count INT NOT NULL,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE(channel_id, snapshot_date)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_channels_owner ON public.channels(owner_id);
CREATE INDEX IF NOT EXISTS idx_channels_rank ON public.channels(rank_position ASC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_channels_engagement ON public.channels(engagement_score DESC);
CREATE INDEX IF NOT EXISTS idx_channel_posts_channel ON public.channel_posts(channel_id);
CREATE INDEX IF NOT EXISTS idx_channel_posts_posted_at ON public.channel_posts(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_member_snapshots_channel ON public.member_snapshots(channel_id, snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_telegram_id ON public.profiles(telegram_id);
