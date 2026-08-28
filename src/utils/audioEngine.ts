// Web Audio API procedural synthesis engine for FL Studio Project Previews

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private currentPreset: string = 'trap_808';
  private bpm: number = 140;
  private timerId: number | null = null;
  private step: number = 0;
  private totalSteps: number = 16;
  private onStepCallback?: (step: number) => void;
  private activeStems: { kick: boolean; bass: boolean; drums: boolean; synth: boolean } = {
    kick: true,
    bass: true,
    drums: true,
    synth: true,
  };

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setStem(stem: 'kick' | 'bass' | 'drums' | 'synth', enabled: boolean) {
    this.activeStems[stem] = enabled;
  }

  public getStems() {
    return { ...this.activeStems };
  }

  public setOnStepCallback(cb?: (step: number) => void) {
    this.onStepCallback = cb;
  }

  private playKick(time: number) {
    if (!this.ctx || !this.activeStems.kick) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(36, time + 0.12);

    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playSnare(time: number) {
    if (!this.ctx || !this.activeStems.drums) return;
    // Noise buffer
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(time);
    whiteNoise.stop(time + 0.15);
  }

  private playHiHat(time: number, isOpen = false) {
    if (!this.ctx || !this.activeStems.drums) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(8000, time);

    const dur = isOpen ? 0.2 : 0.04;
    gain.gain.setValueAtTime(isOpen ? 0.2 : 0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + dur);
  }

  private playBass(time: number, freq: number, dur = 0.25) {
    if (!this.ctx || !this.activeStems.bass) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = this.currentPreset.includes('trap') || this.currentPreset.includes('drill') ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.6, time);
    gain.gain.linearRampToValueAtTime(0.4, time + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, time);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + dur);
  }

  private playSynthNote(time: number, freq: number, dur = 0.2) {
    if (!this.ctx || !this.activeStems.synth) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.005, time); // detune chorus

    gain.gain.setValueAtTime(0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur);
    osc2.stop(time + dur);
  }

  private scheduleStep() {
    if (!this.ctx || !this.isPlaying) return;

    const time = this.ctx.currentTime + 0.05;
    const s = this.step;

    if (this.onStepCallback) {
      this.onStepCallback(s);
    }

    // Musical patterns based on preset
    switch (this.currentPreset) {
      case 'trap_808': {
        // Kick on 0, 7, 10
        if (s === 0 || s === 7 || s === 10) this.playKick(time);
        // Snare/Clap on 4, 12
        if (s === 4 || s === 12) this.playSnare(time);
        // Trap rolling hats
        if (s % 2 === 0 || s === 14 || s === 15) this.playHiHat(time, s === 14);
        // 808 notes
        if (s === 0) this.playBass(time, 55, 0.6); // A1
        if (s === 6) this.playBass(time, 49, 0.4); // G1
        if (s === 10) this.playBass(time, 65.4, 0.5); // C2
        // Melodic bells
        if (s === 0) this.playSynthNote(time, 440, 0.3);
        if (s === 3) this.playSynthNote(time, 523.25, 0.25);
        if (s === 8) this.playSynthNote(time, 392, 0.35);
        if (s === 12) this.playSynthNote(time, 659.25, 0.2);
        break;
      }
      case 'house_groove': {
        // 4 on the floor kick
        if (s % 4 === 0) this.playKick(time);
        // Claps on 4, 12
        if (s === 4 || s === 12) this.playSnare(time);
        // Off-beat open hats on 2, 6, 10, 14
        if (s % 4 === 2) this.playHiHat(time, true);
        else if (s % 2 === 0) this.playHiHat(time, false);
        // House Bass
        if (s % 2 === 1) this.playBass(time, 110, 0.18);
        // Chords on 0, 6, 12
        if (s === 0 || s === 6 || s === 12) {
          this.playSynthNote(time, 261.63, 0.2);
          this.playSynthNote(time, 329.63, 0.2);
          this.playSynthNote(time, 392.00, 0.2);
        }
        break;
      }
      case 'lofi_chill': {
        if (s === 0 || s === 10) this.playKick(time);
        if (s === 4 || s === 12) this.playSnare(time);
        if (s % 2 === 0) this.playHiHat(time, false);
        // Lo-fi Rhodes jazz chords
        if (s === 0) {
          this.playSynthNote(time, 349.23, 0.6); // F4
          this.playSynthNote(time, 440, 0.6); // A4
          this.playSynthNote(time, 523.25, 0.6); // C5
          this.playBass(time, 87.31, 0.8);
        }
        if (s === 8) {
          this.playSynthNote(time, 329.63, 0.6); // E4
          this.playSynthNote(time, 392.0, 0.6); // G4
          this.playSynthNote(time, 493.88, 0.6); // B4
          this.playBass(time, 82.41, 0.8);
        }
        break;
      }
      case 'synthwave_retro': {
        if (s % 4 === 0) this.playKick(time);
        if (s === 4 || s === 12) this.playSnare(time);
        if (s % 2 === 0) this.playHiHat(time);
        // 16th note rolling synthwave bass
        const bassFreq = s < 8 ? 65.41 : 55.0;
        this.playBass(time, bassFreq, 0.12);
        // Arp
        const arpNotes = [261.63, 329.63, 392.0, 523.25];
        this.playSynthNote(time, arpNotes[s % 4], 0.1);
        break;
      }
      case 'reggaeton_beat': {
        // Dembow rhythm: kick on 0, 4, 8, 12; snare on 3, 6, 11, 14
        if (s % 4 === 0) this.playKick(time);
        if (s === 3 || s === 6 || s === 11 || s === 14) this.playSnare(time);
        if (s % 2 === 0) this.playHiHat(time);
        // Sub bass
        if (s === 0 || s === 8) this.playBass(time, 65.4, 0.4);
        if (s === 0) this.playSynthNote(time, 523.25, 0.3);
        if (s === 8) this.playSynthNote(time, 493.88, 0.3);
        break;
      }
      default: {
        if (s % 4 === 0) this.playKick(time);
        if (s === 4 || s === 12) this.playSnare(time);
        if (s % 2 === 0) this.playHiHat(time);
        if (s === 0) this.playBass(time, 65.4, 0.4);
        break;
      }
    }

    this.step = (this.step + 1) % this.totalSteps;
    const stepDurationMs = ((60 / this.bpm) / 4) * 1000;
    this.timerId = window.setTimeout(() => this.scheduleStep(), stepDurationMs);
  }

  public play(preset: string = 'trap_808', bpm: number = 140) {
    this.initContext();
    this.stop();
    this.currentPreset = preset;
    this.bpm = bpm || 140;
    this.isPlaying = true;
    this.step = 0;
    this.scheduleStep();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.step = 0;
    if (this.onStepCallback) {
      this.onStepCallback(-1);
    }
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  public setBpm(newBpm: number) {
    this.bpm = Math.max(40, Math.min(220, newBpm));
  }
}

export const audioEngine = new ProceduralAudioEngine();
