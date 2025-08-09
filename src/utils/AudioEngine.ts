export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private recordingStream: MediaStream | null = null;
  private isRecording: boolean = false;
  private isInitialized = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      // Create audio context with optimal settings for low latency
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        latencyHint: 'interactive',
        sampleRate: 44100
      });

      // Create master gain node
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = 0.8;

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio engine:', error);
    }
  }

  async play() {
    if (!this.isInitialized || !this.audioContext) return;

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Implement playback logic here
    console.log('Playing audio...');
  }

  pause() {
    if (!this.isInitialized) return;
    
    // Implement pause logic here
    console.log('Pausing audio...');
  }

  stop() {
    if (!this.isInitialized) return;
    
    // Implement stop logic here
    console.log('Stopping audio...');
  }

  async startRecording() {
    if (!this.isInitialized) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 44100,
          channelCount: 2
        }
      });

      this.recordingStream = stream;
      this.recordedChunks = [];
      
      // Create MediaRecorder with optimal settings
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      // Handle data available event
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      // Start recording
      this.mediaRecorder.start(100); // Collect data every 100ms
      this.isRecording = true;

      console.log('Recording started...');
      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return false;
    }
  }

  async stopRecording(): Promise<AudioBuffer | null> {
    if (!this.isRecording || !this.mediaRecorder || !this.audioContext) {
      return null;
    }

    return new Promise((resolve) => {
      this.mediaRecorder!.onstop = async () => {
        try {
          // Create blob from recorded chunks
          const recordedBlob = new Blob(this.recordedChunks, {
            type: 'audio/webm;codecs=opus'
          });

          // Convert blob to array buffer
          const arrayBuffer = await recordedBlob.arrayBuffer();
          
          // Decode audio data
          const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);
          
          // Clean up recording resources
          this.cleanupRecording();
          
          console.log('Recording stopped and processed');
          resolve(audioBuffer);
        } catch (error) {
          console.error('Failed to process recorded audio:', error);
          this.cleanupRecording();
          resolve(null);
        }
      };

      // Stop the recording
      this.mediaRecorder!.stop();
      this.isRecording = false;
    });
  }

  private cleanupRecording() {
    if (this.recordingStream) {
      this.recordingStream.getTracks().forEach(track => track.stop());
      this.recordingStream = null;
    }
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecording = false;
  }

  // Play an audio buffer at a specific time with track settings
  playAudioBuffer(
    audioBuffer: AudioBuffer, 
    startTime: number = 0, 
    trackVolume: number = 1, 
    trackPan: number = 0
  ): AudioBufferSourceNode | null {
    if (!this.audioContext || !this.masterGain) return null;

    try {
      // Create buffer source
      const source = this.audioContext.createBufferSource();
      source.buffer = audioBuffer;

      // Create gain node for track volume
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = trackVolume;

      // Create stereo panner for track panning
      const pannerNode = this.audioContext.createStereoPanner();
      pannerNode.pan.value = trackPan;

      // Connect the audio chain
      source.connect(gainNode);
      gainNode.connect(pannerNode);
      pannerNode.connect(this.masterGain);

      // Start playback
      const when = this.audioContext.currentTime + startTime;
      source.start(when);

      return source;
    } catch (error) {
      console.error('Failed to play audio buffer:', error);
      return null;
    }
  }

  // Get recording status
  get recordingStatus() {
    return this.isRecording;
  }

  // Stop all currently playing audio sources
  stopAllSources() {
    // This would be expanded to track and stop all active sources
    console.log('Recording stopped...');
  }

  // Audio effects processing
  createReverb(roomSize: number = 0.3, decay: number = 0.5): ConvolverNode | null {
    if (!this.audioContext) return null;

    const convolver = this.audioContext.createConvolver();
    
    // Create impulse response for reverb
    const length = this.audioContext.sampleRate * decay;
    const impulse = this.audioContext.createBuffer(2, length, this.audioContext.sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const n = length - i;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(n / length, roomSize);
      }
    }
    
    convolver.buffer = impulse;
    return convolver;
  }

  createDelay(delayTime: number = 0.3, feedback: number = 0.4): DelayNode | null {
    if (!this.audioContext) return null;

    const delay = this.audioContext.createDelay(1.0);
    const feedbackGain = this.audioContext.createGain();
    const wetGain = this.audioContext.createGain();

    delay.delayTime.value = delayTime;
    feedbackGain.gain.value = feedback;
    wetGain.gain.value = 0.3;

    // Connect delay chain
    delay.connect(feedbackGain);
    feedbackGain.connect(delay);
    delay.connect(wetGain);

    return delay;
  }

  createEQ(): BiquadFilterNode[] | null {
    if (!this.audioContext) return null;

    // Create 3-band EQ
    const lowFilter = this.audioContext.createBiquadFilter();
    const midFilter = this.audioContext.createBiquadFilter();
    const highFilter = this.audioContext.createBiquadFilter();

    lowFilter.type = 'lowshelf';
    lowFilter.frequency.value = 320;
    lowFilter.gain.value = 0;

    midFilter.type = 'peaking';
    midFilter.frequency.value = 1000;
    midFilter.Q.value = 1;
    midFilter.gain.value = 0;

    highFilter.type = 'highshelf';
    highFilter.frequency.value = 3200;
    highFilter.gain.value = 0;

    // Chain the filters
    lowFilter.connect(midFilter);
    midFilter.connect(highFilter);

    return [lowFilter, midFilter, highFilter];
  }

  // Clean up resources
  cleanup() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.masterGain = null;
    this.isInitialized = false;
  }

  // Getters
  get context() {
    return this.audioContext;
  }

  get masterVolume() {
    return this.masterGain;
  }

  get sampleRate() {
    return this.audioContext?.sampleRate || 44100;
  }

  get currentTime() {
    return this.audioContext?.currentTime || 0;
  }
}