import { StateLog } from './supabase';
import { parseISO, getHours } from 'date-fns';

export interface NeuralPattern {
  hour: number;
  lowEnergyProbability: number;
  commonStates: string[];
  recommendation: string;
}

export class NeuralClock {
  analyzePatterns(logs: StateLog[]): NeuralPattern[] {
    if (logs.length < 5) return [];

    const hourlyData = this.groupByHour(logs);
    const patterns: NeuralPattern[] = [];

    for (let hour = 0; hour < 24; hour++) {
      const hourData = hourlyData[hour] || [];
      if (hourData.length >= 2) {
        const lowEnergyProbability = this.calculateLowEnergyProbability(hourData);
        if (lowEnergyProbability > 0.3) {
          patterns.push({
            hour,
            lowEnergyProbability,
            commonStates: this.getCommonStates(hourData),
            recommendation: this.getRecommendation(hour, lowEnergyProbability, hourData)
          });
        }
      }
    }

    return patterns.sort((a, b) => b.lowEnergyProbability - a.lowEnergyProbability);
  }

  getCurrentHourPrediction(logs: StateLog[]): NeuralPattern | null {
    const currentHour = new Date().getHours();
    const patterns = this.analyzePatterns(logs);
    return patterns.find(p => p.hour === currentHour) || null;
  }

  private groupByHour(logs: StateLog[]): Record<number, StateLog[]> {
    return logs.reduce((acc, log) => {
      const hour = getHours(parseISO(log.timestamp));
      if (!acc[hour]) acc[hour] = [];
      acc[hour].push(log);
      return acc;
    }, {} as Record<number, StateLog[]>);
  }

  private calculateLowEnergyProbability(logs: StateLog[]): number {
    const lowEnergyStates = ['tired', 'low', 'depleted', 'stuck'];
    const lowEnergyCount = logs.filter(log => 
      lowEnergyStates.includes(log.state)
    ).length;
    
    return lowEnergyCount / logs.length;
  }

  private getCommonStates(logs: StateLog[]): string[] {
    const stateCounts = logs.reduce((acc, log) => {
      acc[log.state] = (acc[log.state] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(stateCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([state]) => state);
  }

  private getRecommendation(hour: number, _probability: number, logs: StateLog[]): string {
    const commonStates = this.getCommonStates(logs);
    
    if (hour >= 5 && hour <= 9) {
      return "Prep with energizing micro-actions";
    } else if (hour >= 13 && hour <= 16) {
      return "Schedule restorative breaks";
    } else if (hour >= 18 && hour <= 21) {
      return "Wind down with gentle actions";
    } else if (commonStates.includes('tired') || commonStates.includes('low')) {
      return "Focus on energy restoration";
    } else if (commonStates.includes('anxious')) {
      return "Prepare grounding techniques";
    } else {
      return "Have micro-actions ready";
    }
  }

  getNextPredictedLowEnergyTime(logs: StateLog[]): Date | null {
    const patterns = this.analyzePatterns(logs);
    if (!patterns.length) return null;

    const now = new Date();
    const currentHour = now.getHours();
    
    // Find next predicted time today or tomorrow
    const nextPattern = patterns.find(p => p.hour > currentHour) || patterns[0];
    const nextHour = nextPattern.hour > currentHour ? nextPattern.hour : nextPattern.hour + 24;
    
    const nextTime = new Date(now);
    nextTime.setHours(nextHour % 24, 0, 0, 0);
    if (nextHour >= 24) {
      nextTime.setDate(nextTime.getDate() + 1);
    }
    
    return nextTime;
  }
}

export const neuralClock = new NeuralClock();