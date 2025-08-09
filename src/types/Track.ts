export interface Track {
  id: number;
  name: string;
  volume: number;
  pan: number;
  muted: boolean;
  solo: boolean;
  armed: boolean;
  color: string;
  effects?: Effect[];
  clips?: AudioClip[];
}

export interface Effect {
  id: string;
  name: string;
  type: 'reverb' | 'delay' | 'eq' | 'compressor' | 'distortion';
  enabled: boolean;
  parameters: Record<string, number>;
}

export interface AudioClip {
  id: string;
  name: string;
  start: number;
  duration: number;
  trackId: number;
  audioBuffer?: AudioBuffer;
  gain: number;
  fade: {
    in: number;
    out: number;
  };
}

export interface MidiClip {
  id: string;
  name: string;
  start: number;
  duration: number;
  trackId: number;
  notes: MidiNote[];
}

export interface MidiNote {
  id: string;
  note: number;
  velocity: number;
  start: number;
  duration: number;
}