import React from 'react';
import { Volume2, VolumeX, Headphones, Mic, Trash2 } from 'lucide-react';
import { Track } from '../types/Track';

interface MixerProps {
  tracks: Track[];
  onUpdateTrack: (id: number, updates: Partial<Track>) => void;
  onDeleteTrack: (id: number) => void;
  selectedTrackId: number | null;
  onSelectTrack: (id: number) => void;
}

export const Mixer: React.FC<MixerProps> = ({
  tracks,
  onUpdateTrack,
  onDeleteTrack,
  selectedTrackId,
  onSelectTrack,
}) => {
  return (
    <div className="p-4">
      <div className="space-y-4">
        {tracks.map((track) => (
          <div
            key={track.id}
            className={`bg-gray-700 rounded-lg p-4 border-2 transition-all cursor-pointer ${
              selectedTrackId === track.id
                ? 'border-blue-500 bg-gray-650'
                : 'border-transparent hover:border-gray-600'
            }`}
            onClick={() => onSelectTrack(track.id)}
          >
            {/* Track Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: track.color }}
                />
                <input
                  type="text"
                  value={track.name}
                  onChange={(e) => onUpdateTrack(track.id, { name: e.target.value })}
                  className="bg-transparent text-white text-sm font-medium border-none outline-none"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteTrack(track.id);
                }}
                className="text-gray-400 hover:text-red-400 transition-colors"
                disabled={tracks.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Control Buttons */}
            <div className="flex space-x-2 mb-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateTrack(track.id, { muted: !track.muted });
                }}
                className={`flex-1 py-1 px-2 rounded text-xs font-medium transition-colors ${
                  track.muted
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                }`}
              >
                M
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateTrack(track.id, { solo: !track.solo });
                }}
                className={`flex-1 py-1 px-2 rounded text-xs font-medium transition-colors ${
                  track.solo
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                }`}
              >
                S
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateTrack(track.id, { armed: !track.armed });
                }}
                className={`flex-1 py-1 px-2 rounded text-xs font-medium transition-colors ${
                  track.armed
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                }`}
              >
                R
              </button>
            </div>

            {/* Volume Fader */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <Volume2 className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-400">{Math.round(track.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={track.volume}
                onChange={(e) => onUpdateTrack(track.id, { volume: parseFloat(e.target.value) })}
                className="w-full accent-blue-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Pan Control */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <Headphones className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-400">
                  {track.pan === 0 ? 'C' : track.pan > 0 ? `R${Math.round(track.pan * 100)}` : `L${Math.round(-track.pan * 100)}`}
                </span>
              </div>
              <input
                type="range"
                min="-1"
                max="1"
                step="0.01"
                value={track.pan}
                onChange={(e) => onUpdateTrack(track.id, { pan: parseFloat(e.target.value) })}
                className="w-full accent-green-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Level Meters */}
            <div className="flex space-x-1 h-2 mb-2">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${
                    i < Math.floor(track.volume * 10)
                      ? i < 7
                        ? 'bg-green-500'
                        : i < 9
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};