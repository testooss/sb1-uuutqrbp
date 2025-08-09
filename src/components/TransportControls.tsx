import React from 'react';
import { Play, Pause, Square, Circle, SkipBack, SkipForward } from 'lucide-react';

interface TransportControlsProps {
  isPlaying: boolean;
  isRecording: boolean;
  currentTime: number;
  bpm: number;
  onPlay: () => void;
  onStop: () => void;
  onRecord: () => void;
  onBpmChange: (bpm: number) => void;
}

export const TransportControls: React.FC<TransportControlsProps> = ({
  isPlaying,
  isRecording,
  currentTime,
  bpm,
  onPlay,
  onStop,
  onRecord,
  onBpmChange,
}) => {
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const centiseconds = Math.floor((time % 1) * 100);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${centiseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {/* Transport Buttons */}
        <div className="flex items-center space-x-2 bg-gray-700 rounded-lg p-2">
          <button className="p-2 hover:bg-gray-600 rounded text-gray-300 hover:text-white transition-colors">
            <SkipBack className="h-5 w-5" />
          </button>
          
          <button
            onClick={onPlay}
            className={`p-2 rounded transition-colors ${
              isPlaying 
                ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          
          <button
            onClick={onStop}
            className="p-2 hover:bg-gray-600 rounded text-gray-300 hover:text-white transition-colors"
          >
            <Square className="h-5 w-5" />
          </button>
          
          <button
            onClick={onRecord}
            className={`p-2 rounded transition-colors ${
              isRecording 
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse shadow-lg shadow-red-500/50' 
                : 'hover:bg-gray-600 text-gray-300 hover:text-white'
            }`}
            title={isRecording ? 'Stop Recording' : 'Start Recording'}
          >
            <Circle className="h-5 w-5" />
          </button>
          
          <button className="p-2 hover:bg-gray-600 rounded text-gray-300 hover:text-white transition-colors">
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        {/* Time Display */}
        <div className="bg-gray-700 px-4 py-2 rounded-lg">
          <span className="text-xl font-mono text-green-400">{formatTime(currentTime)}</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* BPM Control */}
        <div className="flex items-center space-x-2 bg-gray-700 rounded-lg p-2">
          <label className="text-gray-300 text-sm font-medium">BPM:</label>
          <input
            type="number"
            value={bpm}
            onChange={(e) => onBpmChange(Number(e.target.value))}
            className="w-16 bg-gray-600 text-white px-2 py-1 rounded text-sm"
            min="60"
            max="200"
          />
        </div>

        {/* Metronome */}
        <button className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-gray-300 hover:text-white transition-colors">
          Click
        </button>

        {/* Master Volume */}
        <div className="flex items-center space-x-2 bg-gray-700 rounded-lg p-2">
          <label className="text-gray-300 text-sm font-medium">Master:</label>
          <input
            type="range"
            min="0"
            max="100"
            defaultValue="80"
            className="w-20 accent-blue-500"
          />
        </div>
      </div>
    </div>
  );
};