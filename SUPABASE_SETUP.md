# StateUp AI - Supabase Setup Guide

StateUp AI uses Supabase for data persistence, but it works perfectly fine without it using local storage fallback.

## Optional: Setting Up Supabase

If you want to use Supabase for cloud data storage and sync:

### 1. Create Supabase Project
- Go to [supabase.com](https://supabase.com)
- Create a new project
- Note your project URL and anon key

### 2. Set Environment Variables
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Database Schema
Run these SQL commands in the Supabase SQL editor:

```sql
-- State logs table
CREATE TABLE state_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT NOT NULL,
  state TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  completed BOOLEAN DEFAULT false,
  action_id TEXT,
  energy_level INTEGER
);

-- User personas table
CREATE TABLE user_personas (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  persona_type TEXT,
  detection_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_state_logs_user_timestamp ON state_logs(user_id, timestamp DESC);
CREATE INDEX idx_state_logs_timestamp ON state_logs(timestamp DESC);
```

### 4. That's It!
The app will automatically use Supabase when credentials are provided, and fall back to local storage when they're not.

## Features

✅ **Onboarding Screen** - Welcome flow for new users
✅ **Home Screen** - Energy score with 6 state buttons (Tired, Stuck, Low, Anxious, Okay, Fix Me Now)
✅ **Micro-Actions** - Personalized recommendations with insights
✅ **Supabase Integration** - Save all state logs with completion tracking
✅ **Progress Tracking** - History screen with completion rates
✅ **Persona Detection** - AI-powered detection (Overthinker, Avoider, Rusher, Depleted)
✅ **Neural Clock** - Predicts low-energy times from past logs
✅ **Ghost Mode** - 60-second venting without storage
✅ **Dark Premium UI** - Mobile-first responsive design

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The app is fully functional without Supabase credentials using local storage fallback!
