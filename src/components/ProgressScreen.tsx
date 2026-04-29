import { useState } from 'react';
import { X, Calendar, Brain, Clock, Zap, Award } from 'lucide-react';
import { StateLog } from '../lib/supabase';
import { PersonaDetection } from '../lib/personaDetector';
import { NeuralPattern } from '../lib/neuralClock';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { stateConfigs } from '../lib/microActions';

interface ProgressScreenProps {
  logs: StateLog[];
  persona: PersonaDetection | null;
  neuralPatterns: NeuralPattern[];
  onBack: () => void;
}

export function ProgressScreen({ logs, persona, neuralPatterns, onBack }: ProgressScreenProps) {
  const [selectedTab, setSelectedTab] = useState<'logs' | 'patterns' | 'persona'>('logs');

  const completedLogs = logs.filter(log => log.completed);
  const completionRate = logs.length > 0 ? Math.round((completedLogs.length / logs.length) * 100) : 0;
  
  const recentLogs = logs.slice(0, 10);
  
  const getStateDisplay = (state: string) => {
    const config = stateConfigs[state as keyof typeof stateConfigs];
    return {
      name: config?.name || state,
      icon: config?.icon || '📝',
      color: config?.color || 'from-gray-500 to-gray-600'
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pt-8">
          <h2 className="text-2xl font-bold text-white">Progress</h2>
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-200"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <p className="text-gray-400 text-sm">Total Sessions</p>
            </div>
            <p className="text-2xl font-bold text-white">{logs.length}</p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="flex items-center space-x-2 mb-2">
              <Award className="w-4 h-4 text-green-400" />
              <p className="text-gray-400 text-sm">Completion</p>
            </div>
            <p className="text-2xl font-bold text-white">{completionRate}%</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-white/5 backdrop-blur-sm rounded-xl p-1 border border-white/10">
          <button
            onClick={() => setSelectedTab('logs')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              selectedTab === 'logs'
                ? 'bg-purple-500/20 text-purple-300'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            History
          </button>
          <button
            onClick={() => setSelectedTab('patterns')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              selectedTab === 'patterns'
                ? 'bg-purple-500/20 text-purple-300'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Patterns
          </button>
          <button
            onClick={() => setSelectedTab('persona')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              selectedTab === 'persona'
                ? 'bg-purple-500/20 text-purple-300'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Persona
          </button>
        </div>

        {/* Tab Content */}
        {selectedTab === 'logs' && (
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
                <Calendar className="w-8 h-8 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No sessions yet</p>
                <p className="text-gray-500 text-xs mt-1">Start by selecting your current state</p>
              </div>
            ) : (
              recentLogs.map((log) => {
                const stateDisplay = getStateDisplay(log.state);
                return (
                  <div
                    key={log.id}
                    className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{stateDisplay.icon}</div>
                        <div>
                          <p className="text-white font-medium">{stateDisplay.name}</p>
                          <p className="text-gray-400 text-xs">
                            {formatDistanceToNow(parseISO(log.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {log.completed ? (
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 rounded-full bg-green-400" />
                            <span className="text-green-400 text-xs">Done</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 rounded-full bg-gray-400" />
                            <span className="text-gray-400 text-xs">Skipped</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {selectedTab === 'patterns' && (
          <div className="space-y-3">
            {neuralPatterns.length === 0 ? (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
                <Clock className="w-8 h-8 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No patterns detected yet</p>
                <p className="text-gray-500 text-xs mt-1">
                  Keep logging to discover your low-energy times
                </p>
              </div>
            ) : (
              <>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Brain className="w-4 h-4 text-amber-400" />
                    <p className="text-amber-200 text-sm font-medium">Neural Clock</p>
                  </div>
                  <p className="text-amber-100 text-xs">
                    AI detected {neuralPatterns.length} low-energy pattern{neuralPatterns.length !== 1 ? 's' : ''}
                  </p>
                </div>
                
                {neuralPatterns.slice(0, 5).map((pattern, index) => (
                  <div
                    key={`${pattern.hour}-${index}`}
                    className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-white font-medium">
                        {pattern.hour}:00
                      </p>
                      <p className="text-amber-400 text-sm">
                        {Math.round(pattern.lowEnergyProbability * 100)}%
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-3">
                      {pattern.commonStates.map((state) => {
                        const stateDisplay = getStateDisplay(state);
                        return (
                          <span
                            key={state}
                            className="text-xs bg-white/5 px-2 py-1 rounded text-gray-300"
                          >
                            {stateDisplay.icon} {stateDisplay.name}
                          </span>
                        );
                      })}
                    </div>
                    
                    <p className="text-gray-400 text-xs">
                      {pattern.recommendation}
                    </p>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {selectedTab === 'persona' && (
          <div className="space-y-3">
            {persona ? (
              <>
                <div className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl p-6 border border-violet-500/20">
                  <div className="text-center space-y-3">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white capitalize">
                        {persona.persona?.replace('_', ' ')}
                      </h3>
                      <p className="text-purple-300 text-sm">
                        Confidence: {Math.round(persona.confidence * 100)}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <h4 className="text-white font-medium mb-3">Key Traits</h4>
                  <ul className="space-y-2">
                    {persona.traits.map((trait, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        <span className="text-gray-300 text-sm">{trait}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <h4 className="text-white font-medium mb-3">Recommendations</h4>
                  <ul className="space-y-2">
                    {persona.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2" />
                        <span className="text-gray-300 text-sm">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
                <Brain className="w-8 h-8 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Persona not detected yet</p>
                <p className="text-gray-500 text-xs mt-1">
                  Complete at least 3 sessions to discover your patterns
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}