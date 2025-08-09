import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { Timeline } from './components/Timeline';
import { Mixer } from './components/Mixer';
import { TransportControls } from './components/TransportControls';
import { EffectsRack } from './components/EffectsRack';
import { PianoRoll } from './components/PianoRoll';
import { ProjectManager } from './components/ProjectManager';
import { AudioEngine } from './utils/AudioEngine';
import { Track } from './types/Track';

function App() {
  const [tracks, setTracks] = useState<Track[]>([
    { id: 1, name: 'Track 1', volume: 0.8, pan: 0, muted: false, solo: false, armed: false, color: '#3B82F6' },
    { id: 2, name: 'Track 2', volume: 0.8, pan: 0, muted: false, solo: false, armed: false, color: '#10B981' },
    { id: 3, name: 'Track 3', volume: 0.8, pan: 0, muted: false, solo: false, armed: false, color: '#F59E0B' },
    { id: 4, name: 'Track 4', volume: 0.8, pan: 0, muted: false, solo: false, armed: false, color: '#EF4444' }
  ]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [bpm, setBpm] = useState(120);
  const [activeView, setActiveView] = useState<'timeline' | 'piano-roll'>('timeline');
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const [recordingTrackId, setRecordingTrackId] = useState<number | null>(null);

  useEffect(() => {
    audioEngineRef.current = new AudioEngine();
    return () => {
      audioEngineRef.current?.cleanup();
    };
  }, []);

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
    if (audioEngineRef.current) {
      if (!isPlaying) {
        audioEngineRef.current.play();
      } else {
        audioEngineRef.current.pause();
      }
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    audioEngineRef.current?.stop();
  };

  const handleRecord = () => {
    if (!isRecording) {
      // Find the first armed track or use selected track
      const armedTrack = tracks.find(track => track.armed);
      const targetTrack = armedTrack || tracks.find(track => track.id === selectedTrackId) || tracks[0];
      
      if (audioEngineRef.current) {
        audioEngineRef.current.startRecording().then((success) => {
          if (success) {
            setIsRecording(true);
            setRecordingTrackId(targetTrack.id);
          }
        });
      }
    } else {
      // Stop recording and process the audio
      if (audioEngineRef.current && recordingTrackId) {
        audioEngineRef.current.stopRecording().then((audioBuffer) => {
          if (audioBuffer) {
            // Create a new audio clip
            const newClip = {
              id: `clip_${Date.now()}`,
              name: `Recording ${new Date().toLocaleTimeString()}`,
              start: currentTime,
              duration: audioBuffer.duration,
              trackId: recordingTrackId,
              audioBuffer: audioBuffer,
              gain: 1,
              fade: { in: 0, out: 0 }
            };

            // Add the clip to the track
            updateTrack(recordingTrackId, {
              clips: [...(tracks.find(t => t.id === recordingTrackId)?.clips || []), newClip]
            });
          }
          
          setIsRecording(false);
          setRecordingTrackId(null);
        });
      }
    }
  };

  const updateTrack = (id: number, updates: Partial<Track>) => {
    setTracks(prev => prev.map(track => 
      track.id === id ? { ...track, ...updates } : track
    ));
  };

  const addTrack = () => {
    const newId = Math.max(...tracks.map(t => t.id)) + 1;
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    const newTrack: Track = {
      id: newId,
      name: `Track ${newId}`,
      volume: 0.8,
      pan: 0,
      muted: false,
      solo: false,
      armed: false,
      color: colors[newId % colors.length]
    };
    setTracks(prev => [...prev, newTrack]);
  };

  const deleteTrack = (id: number) => {
    if (tracks.length > 1) {
      setTracks(prev => prev.filter(track => track.id !== id));
      if (selectedTrackId === id) {
        setSelectedTrackId(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <Header />
      
      <div className="flex-1 flex flex-col">
        {/* Transport Controls */}
        <div className="bg-gray-800 border-b border-gray-700 p-4">
          <TransportControls
            isPlaying={isPlaying}
            isRecording={isRecording}
            currentTime={currentTime}
            bpm={bpm}
            onPlay={handlePlay}
            onStop={handleStop}
            onRecord={handleRecord}
            onBpmChange={setBpm}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Left Panel - Mixer */}
          <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-700">
              <h2 className="text-lg font-semibold mb-4">Mixer</h2>
              <button
                onClick={addTrack}
                className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Add Track
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Mixer 
                tracks={tracks}
                onUpdateTrack={updateTrack}
                onDeleteTrack={deleteTrack}
                selectedTrackId={selectedTrackId}
                onSelectTrack={setSelectedTrackId}
              />
            </div>
          </div>

          {/* Center Panel - Timeline/Piano Roll */}
          <div className="flex-1 flex flex-col bg-gray-900">
            <div className="bg-gray-800 border-b border-gray-700 p-2">
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveView('timeline')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'timeline' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                >
                  Timeline
                </button>
                <button
                  onClick={() => setActiveView('piano-roll')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeView === 'piano-roll' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                >
                  Piano Roll
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-hidden">
              {activeView === 'timeline' ? (
                <Timeline 
                  tracks={tracks}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  bpm={bpm}
                  selectedTrackId={selectedTrackId}
                  onSelectTrack={setSelectedTrackId}
                />
              ) : (
                <PianoRoll
                  selectedTrack={tracks.find(t => t.id === selectedTrackId)}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  bpm={bpm}
                />
              )}
            </div>
          </div>

          {/* Right Panel - Effects & Project */}
          <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
            <div className="border-b border-gray-700">
              <div className="flex">
                <button className="flex-1 px-4 py-3 text-sm font-medium bg-blue-600 text-white border-b-2 border-blue-600">
                  Effects
                </button>
                <button className="flex-1 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-700 transition-colors">
                  Project
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <EffectsRack selectedTrack={tracks.find(t => t.id === selectedTrackId)} />
              <div className="hidden">
                <ProjectManager />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;