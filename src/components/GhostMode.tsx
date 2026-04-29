import { useState, useRef, useEffect } from 'react';
import { X, MessageCircle } from 'lucide-react';

interface GhostModeProps {
  onBack: () => void;
}

export function GhostMode({ onBack }: GhostModeProps) {
  const [text, setText] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsActive(false);
            setText('');
            return 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive]);

  useEffect(() => {
    if (isActive && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isActive]);

  const handleStart = () => {
    setIsActive(true);
    setTimeRemaining(60);
  };

  const handleComplete = () => {
    setIsActive(false);
    setText('');
    setTimeRemaining(60);
  };

  const handleReset = () => {
    setText('');
    setTimeRemaining(60);
    setIsActive(false);
  };

  if (!isActive) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 flex items-center justify-center">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-500 to-gray-600">
              <MessageCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Ghost Mode</h2>
            <p className="text-gray-400">
              Vent freely for 60 seconds. Nothing you write will be stored.
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-green-400 text-sm">Privacy Mode Active</p>
            </div>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 rounded-full bg-gray-400" />
                <span>Your text is never saved</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 rounded-full bg-gray-400" />
                <span>Automatic deletion after 60 seconds</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 rounded-full bg-gray-400" />
                <span>Close anytime to exit</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleStart}
              className="w-full py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-semibold rounded-xl shadow-lg shadow-gray-600/30 hover:shadow-gray-600/50 transition-all duration-200 hover:scale-105"
            >
              Start Ghost Mode
            </button>
            
            <button
              onClick={onBack}
              className="w-full py-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-all duration-200 text-gray-300"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 flex flex-col">
      {/* Header */}
      <div className="max-w-md mx-auto w-full pt-8 pb-4">
        <div className="flex items-center justify-between">
          <button
            onClick={handleComplete}
            className="p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-200"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-red-400 font-mono text-lg">
              {timeRemaining}s
            </span>
          </div>
        </div>
      </div>

      {/* Text Area */}
      <div className="flex-1 max-w-md mx-auto w-full">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind? Write anything..."
          className="w-full h-full bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
        />
      </div>

      {/* Footer */}
      <div className="max-w-md mx-auto w-full py-4">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Privacy mode • Auto-delete in {timeRemaining}s</span>
          <button
            onClick={handleReset}
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
