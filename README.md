# StateUp AI ⚡

An AI-powered web app that helps users shift low-energy mental and physical states through instant micro-actions.

## 🎯 Features

### Core Functionality
- **Onboarding Flow** - Beautiful welcome screen introducing the app
- **Energy Score** - Dynamic 1-7 energy tracking system
- **6 State Buttons** - Quick access to state-specific actions
  - 😴 Tired
  - 🔄 Stuck  
  - 📉 Low
  - ⚡ Anxious
  - 🆗 Okay
  - 🚨 Fix Me Now

### Micro-Actions
- Personalized 60-90 second actions tailored to your state
- AI-powered insights for each state
- Done/Skip buttons for completion tracking
- Multiple actions per state for variety

### Data & Analytics
- **Supabase Integration** - Optional cloud storage with local fallback
- **Progress Tracking** - View your history and completion rates
- **Persona Detection** - AI analyzes your patterns to identify:
  - 🧠 Overthinker - Analysis paralysis, multiple state switches
  - 🚶 Avoider - Low completion rates, frequent skipping
  - ⚡ Rusher - Quick completions, minimal reflection
  - 😴 Depleted - High tired/low states, needs restoration

### Neural Clock
- AI-powered prediction of your low-energy times
- Learns from your past state logs
- Proactive recommendations for specific hours
- Real-time alerts during predicted low-energy periods

### Ghost Mode 👻
- 60-second private venting space
- **Nothing is stored** - complete privacy
- Auto-clears after timer ends
- Visual countdown and privacy indicators

### UI/UX
- Dark, premium design
- Mobile-first responsive layout
- Smooth animations and transitions
- Gradient backgrounds and modern styling

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

## 🔧 Optional: Supabase Setup

The app works perfectly without Supabase using local storage. To enable cloud sync:

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Create a `.env` file:
```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

3. Run the SQL schema from `SUPABASE_SETUP.md`

## 📊 How It Works

1. **Select Your State** - Tap how you're feeling right now
2. **Get Insight** - AI provides context about your state
3. **Take Action** - Complete a micro-action (60-90 seconds)
4. **Track Progress** - Mark as done or skip
5. **Learn Patterns** - AI detects your persona and energy cycles
6. **Stay Ahead** - Neural Clock predicts and prevents low-energy times

## 🛠️ Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Supabase** - Optional backend (with local storage fallback)
- **Lucide React** - Icons
- **date-fns** - Date utilities

## 📱 Mobile-First Design

StateUp AI is designed primarily for mobile use with a beautiful dark theme that's easy on the eyes during low-energy moments.

## 🔒 Privacy

- Ghost Mode text is **never stored** anywhere
- All data stays on your device unless you configure Supabase
- No tracking, no analytics, no third-party services

## 📄 License

MIT

---

Built with ❤️ for better mental and physical state management
