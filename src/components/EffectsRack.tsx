import React, { useState } from 'react';
import { Plus, Settings, Power, Volume2, Waves, Zap } from 'lucide-react';
import { Track } from '../types/Track';

interface EffectsRackProps {
  selectedTrack?: Track;
}

export const EffectsRack: React.FC<EffectsRackProps> = ({ selectedTrack }) => {
  const [effects] = useState([
    {
      id: 'reverb',
      name: 'Reverb',
      type: 'reverb',
      enabled: true,
      icon: <Waves className="h-4 w-4" />,
      parameters: { room: 0.3, decay: 0.5, wet: 0.2 }
    },
    {
      id: 'delay',
      name: 'Delay',
      type: 'delay',
      enabled: false,
      icon: <Volume2 className="h-4 w-4" />,
      parameters: { time: 0.25, feedback: 0.4, wet: 0.3 }
    },
    {
      id: 'distortion',
      name: 'Distortion',
      type: 'distortion',
      enabled: false,
      icon: <Zap className="h-4 w-4" />,
      parameters: { drive: 0.5, tone: 0.6, output: 0.8 }
    }
  ]);

  if (!selectedTrack) {
    return (
      <div className="p-6 text-center text-gray-400">
        <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg mb-2">No track selected</p>
        <p className="text-sm">Select a track to view and edit effects</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Effects Chain</h3>
        <button className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" />
          <span>Add Effect</span>
        </button>
      </div>

      <div className="text-sm text-gray-400 mb-4">
        Track: <span className="text-white font-medium">{selectedTrack.name}</span>
      </div>

      <div className="space-y-4">
        {effects.map((effect, index) => (
          <div
            key={effect.id}
            className={`bg-gray-700 rounded-lg p-4 border-l-4 ${
              effect.enabled ? 'border-blue-500' : 'border-gray-500'
            }`}
          >
            {/* Effect Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${effect.enabled ? 'bg-blue-600' : 'bg-gray-600'}`}>
                  {effect.icon}
                </div>
                <div>
                  <h4 className="font-medium text-white">{effect.name}</h4>
                  <p className="text-xs text-gray-400">Slot {index + 1}</p>
                </div>
              </div>
              <button
                className={`p-2 rounded-lg transition-colors ${
                  effect.enabled
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
                }`}
              >
                <Power className="h-4 w-4" />
              </button>
            </div>

            {/* Effect Parameters */}
            {effect.enabled && (
              <div className="space-y-3">
                {Object.entries(effect.parameters).map(([param, value]) => (
                  <div key={param}>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm text-gray-300 capitalize">{param}</label>
                      <span className="text-xs text-gray-400">{Math.round(Number(value) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      defaultValue={String(value)}
                      className="w-full accent-blue-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Effect Library */}
      <div className="mt-6">
        <h4 className="text-md font-medium mb-3">Available Effects</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'EQ', icon: <Settings className="h-4 w-4" /> },
            { name: 'Compressor', icon: <Volume2 className="h-4 w-4" /> },
            { name: 'Filter', icon: <Waves className="h-4 w-4" /> },
            { name: 'Chorus', icon: <Zap className="h-4 w-4" /> }
          ].map((effect) => (
            <button
              key={effect.name}
              className="flex items-center space-x-2 p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm"
            >
              {effect.icon}
              <span>{effect.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};