import { StateLog } from './supabase';

export type PersonaType = 'overthinker' | 'avoider' | 'rusher' | 'depleted' | null;

export interface PersonaDetection {
  persona: PersonaType;
  confidence: number;
  traits: string[];
  recommendations: string[];
}

export class PersonaDetector {
  detectPersona(logs: StateLog[]): PersonaDetection | null {
    if (logs.length < 3) return null;

    const recentLogs = logs.slice(0, 10);
    const patterns = this.analyzePatterns(recentLogs);
    
    let maxScore = 0;
    let detectedPersona: PersonaType = null;
    let traits: string[] = [];

    // Check for Overthinker
    const overthinkingScore = this.calculateOverthinkingScore(patterns);
    if (overthinkingScore > maxScore && overthinkingScore > 0.6) {
      maxScore = overthinkingScore;
      detectedPersona = 'overthinker';
      traits = ['Analyzes before acting', 'Multiple state switches', 'High cognitive load'];
    }

    // Check for Avoider
    const avoidanceScore = this.calculateAvoidanceScore(patterns);
    if (avoidanceScore > maxScore && avoidanceScore > 0.6) {
      maxScore = avoidanceScore;
      detectedPersona = 'avoider';
      traits = ['Delays action', 'Frequent skipping', 'Low completion rate'];
    }

    // Check for Rusher
    const rushingScore = this.calculateRushingScore(patterns);
    if (rushingScore > maxScore && rushingScore > 0.6) {
      maxScore = rushingScore;
      detectedPersona = 'rusher';
      traits = ['Quick completions', 'Minimal reflection', 'Action-oriented'];
    }

    // Check for Depleted
    const depletionScore = this.calculateDepletionScore(patterns);
    if (depletionScore > maxScore && depletionScore > 0.6) {
      maxScore = depletionScore;
      detectedPersona = 'depleted';
      traits = ['High tired/low states', 'Low energy', 'Needs restoration'];
    }

    if (!detectedPersona) return null;

    return {
      persona: detectedPersona,
      confidence: maxScore,
      traits,
      recommendations: this.getRecommendations(detectedPersona)
    };
  }

  private analyzePatterns(logs: StateLog[]) {
    const stateCounts = logs.reduce((acc, log) => {
      acc[log.state] = (acc[log.state] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const completionRate = logs.filter(log => log.completed).length / logs.length;
    const avgTimeBetweenStates = this.calculateAvgTimeBetweenStates(logs);
    const uniqueStates = Object.keys(stateCounts).length;

    return {
      stateCounts,
      completionRate,
      avgTimeBetweenStates,
      uniqueStates,
      totalLogs: logs.length
    };
  }

  private calculateOverthinkingScore(patterns: any): number {
    let score = 0;
    if (patterns.uniqueStates >= 4) score += 0.3;
    if (patterns.avgTimeBetweenStates < 2) score += 0.3;
    if (patterns.stateCounts['stuck'] > patterns.totalLogs * 0.3) score += 0.4;
    return Math.min(score, 1);
  }

  private calculateAvoidanceScore(patterns: any): number {
    let score = 0;
    if (patterns.completionRate < 0.4) score += 0.5;
    if (patterns.avgTimeBetweenStates > 10) score += 0.3;
    if (patterns.stateCounts['anxious'] > patterns.totalLogs * 0.3) score += 0.2;
    return Math.min(score, 1);
  }

  private calculateRushingScore(patterns: any): number {
    let score = 0;
    if (patterns.completionRate > 0.8) score += 0.4;
    if (patterns.avgTimeBetweenStates < 1) score += 0.3;
    if (patterns.uniqueStates <= 3) score += 0.3;
    return Math.min(score, 1);
  }

  private calculateDepletionScore(patterns: any): number {
    let score = 0;
    if ((patterns.stateCounts['tired'] || 0) + (patterns.stateCounts['low'] || 0) > patterns.totalLogs * 0.5) {
      score += 0.6;
    }
    if (patterns.completionRate < 0.5) score += 0.2;
    if (patterns.avgTimeBetweenStates > 5) score += 0.2;
    return Math.min(score, 1);
  }

  private getRecommendations(persona: Exclude<PersonaType, null>): string[] {
    const recommendations = {
      overthinker: [
        'Start with 2-minute actions to bypass analysis',
        'Use "done is better than perfect" mantra',
        'Set a timer for decision-making'
      ],
      avoider: [
        'Break tasks into 30-second micro-actions',
        'Focus on "just starting" not finishing',
        'Use the 5-second rule to act quickly'
      ],
      rusher: [
        'Add 1-minute reflection after each action',
        'Practice mindful completion',
        'Quality over speed focus'
      ],
      depleted: [
        'Prioritize rest and recovery actions',
        'Use energizing micro-movements',
        'Focus on nourishment and hydration'
      ]
    };
    
    return recommendations[persona];
  }

  private calculateAvgTimeBetweenStates(logs: StateLog[]): number {
    if (logs.length < 2) return 0;
    
    let totalDiff = 0;
    for (let i = 1; i < logs.length; i++) {
      const diff = Math.abs(
        new Date(logs[i].timestamp).getTime() - new Date(logs[i-1].timestamp).getTime()
      );
      totalDiff += diff;
    }
    
    return totalDiff / ((logs.length - 1) * 60000); // Convert to minutes
  }
}

export const personaDetector = new PersonaDetector();