import React, { useRef, useEffect, useState } from 'react';
import { Track } from '../types/Track';

interface TimelineProps {
  tracks: Track[];
  currentTime: number;
  isPlaying: boolean;
  bpm: number;
  selectedTrackId: number | null;
  onSelectTrack: (id: number) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  tracks,
  currentTime,
  isPlaying,
  bpm,
  selectedTrackId,
  onSelectTrack,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [scrollX, setScrollX] = useState(0);

  const beatsPerMinute = bpm;
  const pixelsPerBeat = 40 * zoom;
  const trackHeight = 80;
  const timelineHeight = 40;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw timeline
    drawTimeline(ctx, rect.width, rect.height);
    
    // Draw tracks
    drawTracks(ctx, rect.width, rect.height);
    
    // Draw playhead
    drawPlayhead(ctx, rect.height);
  }, [tracks, currentTime, zoom, scrollX, selectedTrackId, bpm]);

  const drawTimeline = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Timeline background
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(0, 0, width, timelineHeight);

    // Draw time markers
    ctx.strokeStyle = '#374151';
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '12px monospace';

    const startBeat = Math.floor(scrollX / pixelsPerBeat);
    const endBeat = Math.ceil((scrollX + width) / pixelsPerBeat);

    for (let beat = startBeat; beat <= endBeat; beat++) {
      const x = beat * pixelsPerBeat - scrollX;
      
      // Major beat lines (every 4 beats)
      if (beat % 4 === 0) {
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2;
        const bar = Math.floor(beat / 4) + 1;
        ctx.fillText(`${bar}`, x + 4, 15);
      } else {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1;
      }
      
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  };

  const drawTracks = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    tracks.forEach((track, index) => {
      const y = timelineHeight + index * trackHeight;
      
      // Track background
      const isSelected = selectedTrackId === track.id;
      const isArmed = track.armed;
      
      if (isArmed && isSelected) {
        ctx.fillStyle = '#DC2626'; // Red for armed and selected
      } else if (isArmed) {
        ctx.fillStyle = '#991B1B'; // Dark red for armed
      } else if (isSelected) {
        ctx.fillStyle = '#1E40AF'; // Blue for selected
      } else {
        ctx.fillStyle = '#1F2937'; // Default gray
      }
      ctx.fillRect(0, y, width, trackHeight);
      
      // Track border
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, y, width, trackHeight);
      
      // Track color indicator
      ctx.fillStyle = track.color;
      ctx.fillRect(0, y, 4, trackHeight);
      
      // Track name
      ctx.fillStyle = '#F9FAFB';
      ctx.font = '14px sans-serif';
      ctx.fillText(track.name, 12, y + 20);
      
      // Draw audio clips
      if (track.clips && track.clips.length > 0) {
        track.clips.forEach(clip => {
          const clipStart = clip.start * pixelsPerBeat;
          const clipWidth = clip.duration * pixelsPerBeat;
          const clipX = clipStart - scrollX;
          
          // Skip if clip is not visible
          if (clipX + clipWidth < 0 || clipX > width) return;
          
          const clipY = y + 30;
          const clipHeight = 40;
          
          // Clip background
          ctx.fillStyle = track.color + '40';
          ctx.fillRect(clipX, clipY, clipWidth, clipHeight);
          
          // Clip border
          ctx.strokeStyle = track.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(clipX, clipY, clipWidth, clipHeight);
          
          // Clip name
          ctx.fillStyle = '#F9FAFB';
          ctx.font = '12px sans-serif';
          ctx.fillText(clip.name, clipX + 4, clipY + 15);
          
          // Simple waveform visualization
          if (clip.audioBuffer) {
            ctx.strokeStyle = track.color;
            ctx.lineWidth = 1;
            
            const channelData = clip.audioBuffer.getChannelData(0);
            const samplesPerPixel = Math.floor(channelData.length / clipWidth);
            
            for (let x = 0; x < clipWidth && x < width - clipX; x += 2) {
              const sampleIndex = Math.floor(x * samplesPerPixel);
              if (sampleIndex < channelData.length) {
                const amplitude = channelData[sampleIndex] * 15;
                ctx.beginPath();
                ctx.moveTo(clipX + x, clipY + clipHeight / 2);
                ctx.lineTo(clipX + x, clipY + clipHeight / 2 + amplitude);
                ctx.stroke();
              }
            }
          }
        });
      }
      
      // Draw recording indicator for armed tracks
      if (track.armed) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(width - 20, y + 20, 6, 0, 2 * Math.PI);
        ctx.fill();
        
        // Pulsing effect during recording
        if (isPlaying) {
          ctx.fillStyle = '#FCA5A5';
          ctx.beginPath();
          ctx.arc(width - 20, y + 20, 8, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    });
  };

  // Add sample clips for demonstration (remove this in production)
  useEffect(() => {
    if (tracks.length > 0 && !tracks[0].clips) {
      // Add a sample clip to the first track for demonstration
      const sampleClip = {
        id: 'sample_clip_1',
        name: 'Sample Audio',
        start: 2, // Start at beat 2
        duration: 4, // 4 beats long
        trackId: tracks[0].id,
        gain: 1,
        fade: { in: 0, out: 0 }
      };
      
      // This would normally be done through updateTrack, but for demo purposes:
      if (!tracks[0].clips || tracks[0].clips.length === 0) {
        const clipY = y + 30;
        const clipHeight = 40;
        
        const clipStart = 120; // pixels  
        const clipWidth = 200; // pixels
        
        ctx.fillStyle = tracks[0].color + '40';
        ctx.fillRect(clipStart - scrollX, clipY, clipWidth, clipHeight);
        
        ctx.strokeStyle = tracks[0].color;
        ctx.lineWidth = 2;
        ctx.strokeRect(clipStart - scrollX, clipY, clipWidth, clipHeight);
        
        // Waveform simulation
        ctx.strokeStyle = tracks[0].color;
        ctx.lineWidth = 1;
        for (let x = 0; x < clipWidth; x += 4) {
          const amplitude = Math.sin(x * 0.1) * 15;
          ctx.beginPath();
          ctx.moveTo(clipStart - scrollX + x, clipY + clipHeight / 2);
          ctx.lineTo(clipStart - scrollX + x, clipY + clipHeight / 2 + amplitude);
          ctx.stroke();
        }
      }
    }
  }
  )

  const drawPlayhead = (ctx: CanvasRenderingContext2D, height: number) => {
    const x = (currentTime * beatsPerMinute / 60) * pixelsPerBeat - scrollX;
    
    // Playhead line
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
    
    // Playhead handle
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x - 6, 0, 12, 20);
    
    // Triangle pointer
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x - 6, 30);
    ctx.lineTo(x + 6, 30);
    ctx.closePath();
    ctx.fill();
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const y = e.clientY - rect.top;
    
    // Determine which track was clicked
    if (y > timelineHeight) {
      const trackIndex = Math.floor((y - timelineHeight) / trackHeight);
      if (trackIndex >= 0 && trackIndex < tracks.length) {
        onSelectTrack(tracks[trackIndex].id);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const delta = e.deltaY * -0.01;
      setZoom(prev => Math.max(0.1, Math.min(5, prev + delta)));
    } else {
      // Horizontal scroll
      setScrollX(prev => Math.max(0, prev + e.deltaX));
    }
  };

  return (
    <div ref={containerRef} className="relative h-full bg-gray-900 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        style={{ height: timelineHeight + tracks.length * trackHeight }}
      />
      
      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex items-center space-x-2 bg-gray-800 rounded-lg p-2">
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
    </div>
  );
};