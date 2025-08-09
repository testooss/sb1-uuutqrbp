import React, { useRef, useEffect, useState } from 'react';
import { Track } from '../types/Track';

interface PianoRollProps {
  selectedTrack?: Track;
  currentTime: number;
  isPlaying: boolean;
  bpm: number;
}

export const PianoRoll: React.FC<PianoRollProps> = ({
  selectedTrack,
  currentTime,
  isPlaying,
  bpm,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  const noteHeight = 20;
  const keyWidth = 80;
  const pixelsPerBeat = 40 * zoom;
  const totalNotes = 88; // Piano range (C1 to C8)
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw piano roll
    drawPianoKeys(ctx, rect.height);
    drawGrid(ctx, rect.width, rect.height);
    drawNotes(ctx, rect.width, rect.height);
    drawPlayhead(ctx, rect.height);
  }, [selectedTrack, currentTime, zoom, scrollX, scrollY, bpm]);

  const drawPianoKeys = (ctx: CanvasRenderingContext2D, height: number) => {
    for (let i = 0; i < totalNotes; i++) {
      const y = (totalNotes - 1 - i) * noteHeight - scrollY;
      if (y < -noteHeight || y > height) continue;

      const noteIndex = i % 12;
      const isBlackKey = [1, 3, 6, 8, 10].includes(noteIndex);
      const octave = Math.floor(i / 12) + 1;

      // Key background
      ctx.fillStyle = isBlackKey ? '#1F2937' : '#F9FAFB';
      ctx.fillRect(0, y, keyWidth, noteHeight);

      // Key border
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, y, keyWidth, noteHeight);

      // Note name
      if (!isBlackKey || zoom > 1.5) {
        ctx.fillStyle = isBlackKey ? '#F9FAFB' : '#111827';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${noteNames[noteIndex]}${octave}`, 8, y + 14);
      }
    }
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Vertical grid lines (beats)
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;

    const startBeat = Math.floor(scrollX / pixelsPerBeat);
    const endBeat = Math.ceil((scrollX + width - keyWidth) / pixelsPerBeat);

    for (let beat = startBeat; beat <= endBeat; beat++) {
      const x = keyWidth + beat * pixelsPerBeat - scrollX;
      
      if (beat % 4 === 0) {
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1;
      }
      
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal grid lines (notes)
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;

    for (let i = 0; i <= totalNotes; i++) {
      const y = (totalNotes - i) * noteHeight - scrollY;
      if (y < 0 || y > height) continue;

      const noteIndex = (totalNotes - 1 - i) % 12;
      const isC = noteIndex === 0;

      if (isC) {
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1;
      }

      ctx.beginPath();
      ctx.moveTo(keyWidth, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawNotes = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!selectedTrack) return;

    // Sample MIDI notes for demonstration
    const sampleNotes = [
      { note: 60, start: 0, duration: 0.5, velocity: 100 }, // C4
      { note: 64, start: 0.5, duration: 0.5, velocity: 80 }, // E4
      { note: 67, start: 1, duration: 0.5, velocity: 90 }, // G4
      { note: 72, start: 1.5, duration: 1, velocity: 110 }, // C5
    ];

    sampleNotes.forEach(note => {
      const noteY = (totalNotes - 1 - (note.note - 21)) * noteHeight - scrollY;
      const noteX = keyWidth + note.start * pixelsPerBeat - scrollX;
      const noteWidth = note.duration * pixelsPerBeat;

      if (noteY < -noteHeight || noteY > height || noteX + noteWidth < keyWidth || noteX > width) {
        return;
      }

      // Note rectangle
      const alpha = note.velocity / 127;
      ctx.fillStyle = selectedTrack.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
      ctx.fillRect(noteX, noteY, noteWidth, noteHeight - 2);

      // Note border
      ctx.strokeStyle = selectedTrack.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(noteX, noteY, noteWidth, noteHeight - 2);
    });
  };

  const drawPlayhead = (ctx: CanvasRenderingContext2D, height: number) => {
    const x = keyWidth + (currentTime * bpm / 60) * pixelsPerBeat - scrollX;
    
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const delta = e.deltaY * -0.01;
      setZoom(prev => Math.max(0.1, Math.min(5, prev + delta)));
    } else if (e.shiftKey) {
      // Horizontal scroll
      setScrollX(prev => Math.max(0, prev + e.deltaY));
    } else {
      // Vertical scroll
      setScrollY(prev => Math.max(0, prev + e.deltaY));
    }
  };

  return (
    <div className="relative h-full bg-gray-900 overflow-hidden">
      {!selectedTrack && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <p className="text-lg mb-2">Select a track to edit MIDI</p>
            <p className="text-sm">Click on a track in the mixer to start composing</p>
          </div>
        </div>
      )}
      
      {selectedTrack && (
        <>
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-crosshair"
            onWheel={handleWheel}
            style={{ height: totalNotes * noteHeight }}
          />
          
          {/* Piano Roll Controls */}
          <div className="absolute top-4 right-4 flex items-center space-x-2 bg-gray-800 rounded-lg p-2">
            <button
              onClick={() => setZoom(prev => Math.max(0.1, prev - 0.2))}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
            >
              -
            </button>
            <span className="text-sm text-gray-300 w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom(prev => Math.min(5, prev + 0.2))}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
            >
              +
            </button>
          </div>

          <div className="absolute bottom-4 left-4 text-sm text-gray-400">
            Editing: <span className="text-white font-medium">{selectedTrack.name}</span>
          </div>
        </>
      )}
    </div>
  );
};