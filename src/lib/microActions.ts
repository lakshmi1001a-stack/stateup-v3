export interface MicroAction {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
}

export interface StateConfig {
  name: string;
  icon: string;
  color: string;
  energyLevel: number;
  insight: string;
  actions: MicroAction[];
}

export const stateConfigs: Record<string, StateConfig> = {
  tired: {
    name: "Tired",
    icon: "😴",
    color: "from-amber-500 to-orange-500",
    energyLevel: 2,
    insight: "Your body is asking for restoration. Even 60 seconds of intentional rest can reset your energy.",
    actions: [
      {
        id: "tired_1",
        title: "Close your eyes and breathe",
        description: "Take 5 deep breaths, exhaling slowly. Feel the fatigue melting away.",
        duration: "60 seconds",
        category: "restoration"
      },
      {
        id: "tired_2",
        title: "Stretch your spine",
        description: "Gently roll your shoulders back and reach your arms overhead.",
        duration: "90 seconds",
        category: "movement"
      },
      {
        id: "tired_3",
        title: "Hydrate mindfully",
        description: "Drink a full glass of water, noticing each sip.",
        duration: "60 seconds",
        category: "nourishment"
      }
    ]
  },
  stuck: {
    name: "Stuck",
    icon: "🔄",
    color: "from-violet-500 to-purple-500",
    energyLevel: 3,
    insight: "Feeling stuck means you're ready for a new perspective. Micro-movements create momentum.",
    actions: [
      {
        id: "stuck_1",
        title: "Change your physical state",
        description: "Stand up, stretch, or move to a different spot. Shift your body, shift your mind.",
        duration: "90 seconds",
        category: "movement"
      },
      {
        id: "stuck_2",
        title: "Write one small next step",
        description: "On paper or phone, write the tiniest possible action you could take.",
        duration: "60 seconds",
        category: "clarity"
      },
      {
        id: "stuck_3",
        title: "Look out the window",
        description: "Gaze at something far away. Let your mind wander for 60 seconds.",
        duration: "60 seconds",
        category: "mental_reset"
      }
    ]
  },
  low: {
    name: "Low",
    icon: "📉",
    color: "from-gray-500 to-slate-500",
    energyLevel: 2,
    insight: "Low moments are temporary. A small win can reconnect you to your capability.",
    actions: [
      {
        id: "low_1",
        title: "Do one tiny thing",
        description: "Make your bed, put away one item, or send a short text. Create a micro-win.",
        duration: "90 seconds",
        category: "momentum"
      },
      {
        id: "low_2",
        title: "Play an energizing song",
        description: "Put on music that makes you feel something. Listen for 60 seconds.",
        duration: "60 seconds",
        category: "energy"
      },
      {
        id: "low_3",
        title: "Step outside briefly",
        description: "Feel the air on your skin. Take 3 deep breaths of fresh air.",
        duration: "90 seconds",
        category: "environment"
      }
    ]
  },
  anxious: {
    name: "Anxious",
    icon: "⚡",
    color: "from-red-500 to-rose-500",
    energyLevel: 4,
    insight: "Anxiety is energy looking for direction. Ground yourself in the present moment.",
    actions: [
      {
        id: "anxious_1",
        title: "5-4-3-2-1 grounding technique",
        description: "Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.",
        duration: "90 seconds",
        category: "grounding"
      },
      {
        id: "anxious_2",
        title: "Box breathing",
        description: "Breathe in for 4, hold for 4, out for 4, hold for 4. Repeat 3 times.",
        duration: "80 seconds",
        category: "breathing"
      },
      {
        id: "anxious_3",
        title: "Write it down and release",
        description: "Jot down what's worrying you, then physically close the notebook.",
        duration: "90 seconds",
        category: "release"
      }
    ]
  },
  okay: {
    name: "Okay",
    icon: "🆗",
    color: "from-blue-500 to-cyan-500",
    energyLevel: 5,
    insight: "Okay is a solid foundation. A small boost can elevate you to thriving.",
    actions: [
      {
        id: "okay_1",
        title: "Practice gratitude",
        description: "Think of one thing you appreciate right now. Feel it for 60 seconds.",
        duration: "60 seconds",
        category: "mindset"
      },
      {
        id: "okay_2",
        title: "Power pose",
        description: "Stand tall with arms raised for 60 seconds. Feel your confidence grow.",
        duration: "60 seconds",
        category: "embodiment"
      },
      {
        id: "okay_3",
        title: "Connect with someone",
        description: "Send a quick message to someone you care about.",
        duration: "90 seconds",
        category: "connection"
      }
    ]
  },
  emergency: {
    name: "Fix Me Now",
    icon: "🚨",
    color: "from-rose-500 to-red-600",
    energyLevel: 1,
    insight: "Emergency mode activated. Let's get you back to baseline with something proven to work.",
    actions: [
      {
        id: "emergency_1",
        title: "Cold water on wrists and face",
        description: "Shock your system back to presence with cold water. Reset your nervous system.",
        duration: "60 seconds",
        category: "reset"
      },
      {
        id: "emergency_2",
        title: "Intense physical burst",
        description: "Do 10 jumping jacks or run in place for 30 seconds. Change your chemistry.",
        duration: "60 seconds",
        category: "activation"
      },
      {
        id: "emergency_3",
        title: "Scream into a pillow",
        description: "Release pent-up energy safely. Let it out, then breathe deeply.",
        duration: "60 seconds",
        category: "release"
      }
    ]
  }
};

export const getRandomAction = (state: string): MicroAction | null => {
  const config = stateConfigs[state];
  if (!config || !config.actions.length) return null;
  
  const randomIndex = Math.floor(Math.random() * config.actions.length);
  return config.actions[randomIndex];
};

export const getEnergyScore = (logs: Array<{ state: string; timestamp: string }>): number => {
  if (!logs.length) return 5;
  
  const recentLogs = logs.slice(0, 5);
  const avgEnergy = recentLogs.reduce((sum, log) => {
    const config = stateConfigs[log.state];
    return sum + (config?.energyLevel || 3);
  }, 0) / recentLogs.length;
  
  return Math.round(avgEnergy);
};
