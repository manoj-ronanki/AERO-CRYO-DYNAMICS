/**
 * Web Audio API synthesizer for Aero-Cryo Dynamics atmospheric simulations.
 * This synthesizes customized, high-fidelity sounds natively in the client browser,
 * avoiding external asset loading or CORS lockouts.
 */

class SimulationSynthesizer {
  private ctx: AudioContext | null = null;
  private activeGainNode: GainNode | null = null;
  private activeOscillators: OscillatorNode[] = [];
  private activeIntervals: (number | NodeJS.Timeout)[] = [];
  private activeSourceNodes: AudioNode[] = [];

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Safe linear ramp to avoid abrupt pops is implemented via native envelope gains.
   */
  public stopAll(fadeMs: number = 250) {
    // Clear any timers generating scheduled chime/bubble notes
    this.activeIntervals.forEach((interval) => clearInterval(interval as any));
    this.activeIntervals = [];

    const now = this.ctx?.currentTime || 0;

    // Fade out main master volume to avoid sudden popping sound
    if (this.activeGainNode && this.ctx) {
      try {
        const gain = this.activeGainNode.gain;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(gain.value, now);
        gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
      } catch (err) {
        console.warn('Could not fade audio smoothly:', err);
      }
    }

    // Schedule hard cutoff and cleanup after fade duration
    const currentGainNode = this.activeGainNode;
    const currentOscs = [...this.activeOscillators];
    const currentSources = [...this.activeSourceNodes];

    this.activeGainNode = null;
    this.activeOscillators = [];
    this.activeSourceNodes = [];

    setTimeout(() => {
      try {
        currentOscs.forEach((osc) => {
          try { osc.stop(); } catch (e) {}
          try { osc.disconnect(); } catch (e) {}
        });
        currentSources.forEach((src) => {
          try { (src as any).stop(); } catch (e) {}
          try { src.disconnect(); } catch (e) {}
        });
        if (currentGainNode) {
          currentGainNode.disconnect();
        }
      } catch (e) {
        // Safe catch-all for background cleanup transitions
      }
    }, fadeMs + 50);
  }

  /**
   * Synthesizes "Snowflakes" - soft white noise/pink noise gentle breeze
   * coupled with cold, sparkling, high-pitched crystal ice bell chimes dropping downwards.
   */
  public playSnowflakes() {
    this.stopAll(300); // Stop any previous sound cleanly

    const ctx = this.initCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Create central master output gain node for this run
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    // Smooth fade in over 400ms
    masterGain.gain.linearRampToValueAtTime(0.45, now + 0.4);
    masterGain.connect(ctx.destination);
    this.activeGainNode = masterGain;

    // 1. Synthesize background falling atmospheric breeze (filtered noise layer)
    const bufferSize = ctx.sampleRate * 2.5; // 2.5 seconds of loopable noise
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Fill buffer with custom pink-ish white noise
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Simple pink noise low-pass filtering rule to soften high-pass hiss
      output[i] = (lastOut * 0.95 + white * 0.05) * 0.4;
      lastOut = output[i];
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    // Soft visual atmosphere lowpass / highpass combo filter
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(900, now);
    bandpass.Q.setValueAtTime(0.8, now);

    // Gently modulate bandpass filter frequency back and forth for atmospheric wind sway
    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.18, now); // very slow 0.18Hz
    
    const filterLfoGain = ctx.createGain();
    filterLfoGain.gain.setValueAtTime(320, now);

    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(bandpass.frequency);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.12, now); // keep noise layer subtle and soft

    noiseSource.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(masterGain);

    try {
      filterLfo.start();
      noiseSource.start();
      this.activeOscillators.push(filterLfo);
      this.activeSourceNodes.push(noiseSource);
    } catch (e) {
      console.warn('LFO or Noise failed to start:', e);
    }

    // 2. Play cascading high-pitched delicate ice crystal bell chimes falling in pitch
    const triggerIceChime = () => {
      if (!this.ctx || this.activeGainNode !== masterGain) return;
      const chimeNow = this.ctx.currentTime;

      // Select randomized crystal scale frequency (between 1200Hz and 2400Hz)
      const baseFreq = 1100 + Math.random() * 1300;

      // FM Carrier & Modulator for high-end digital crystal texture
      const carrier = this.ctx.createOscillator();
      const modulator = this.ctx.createOscillator();
      
      const modulationGain = this.ctx.createGain();
      const envelope = this.ctx.createGain();

      carrier.type = 'sine';
      modulator.type = 'triangle';

      // Drop pitch slightly during falling glide animation duration
      carrier.frequency.setValueAtTime(baseFreq, chimeNow);
      carrier.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, chimeNow + 1.2);

      modulator.frequency.setValueAtTime(baseFreq * 1.51, chimeNow); // non-harmonic ratio gives cold bell metallic undertone

      modulationGain.gain.setValueAtTime(baseFreq * 0.8, chimeNow);
      modulationGain.gain.exponentialRampToValueAtTime(10, chimeNow + 0.9);

      // Chime volume envelope config
      envelope.gain.setValueAtTime(0, chimeNow);
      envelope.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.08, chimeNow + 0.03); // rapid pluck attack
      envelope.gain.exponentialRampToValueAtTime(0.0001, chimeNow + 1.2); // long graceful icy bell decay

      // Connect FM synthesis nodes
      modulator.connect(modulationGain);
      modulationGain.connect(carrier.frequency);
      carrier.connect(envelope);
      envelope.connect(masterGain);

      try {
        carrier.start(chimeNow);
        modulator.start(chimeNow);
        
        carrier.stop(chimeNow + 1.3);
        modulator.stop(chimeNow + 1.3);
      } catch (e) {}
    };

    // Trigger initial chimes right away
    triggerIceChime();
    setTimeout(triggerIceChime, 250);
    setTimeout(triggerIceChime, 550);

    // Continue repeating gentle random icy chimes every 400ms - 800ms
    const intervalId = setInterval(() => {
      triggerIceChime();
    }, 450);
    this.activeIntervals.push(intervalId);
  }

  /**
   * Synthesizes "Balloons" - a warm, floating, soaring low-to-mid range sweep (buoyant rise)
   * accompanied by soft bubble "plops", rubber stretch squeaks, or light soaring chirps.
   */
  public playBalloons() {
    this.stopAll(300); // Stop past runs cleanly

    const ctx = this.initCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Main gain nodes for balloons
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.5, now + 0.35); // smooth lift-off in volume
    masterGain.connect(ctx.destination);
    this.activeGainNode = masterGain;

    // 1. Synthesize a core rising buoyant chord (using smooth twin sine-wave glide)
    const playRisingSwell = (baseFreq: number, delaySecs: number, panOffset: number) => {
      if (!this.ctx || !this.activeGainNode) return;
      const swellNow = this.ctx.currentTime + delaySecs;

      const osc = this.ctx.createOscillator();
      const oscVolume = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner();

      osc.type = 'triangle'; // triangle gives a warm flute-like buoyant air texture

      // Gentle pitch sweep upwards to physically fit the balloon floating ascending aesthetic
      osc.frequency.setValueAtTime(baseFreq, swellNow);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.55, swellNow + 3.5);

      // Volume envelope for the swell
      oscVolume.gain.setValueAtTime(0, swellNow);
      oscVolume.gain.linearRampToValueAtTime(0.14, swellNow + 1.2); // gradual lift-off rise
      oscVolume.gain.exponentialRampToValueAtTime(0.0001, swellNow + 4.2); // float off into the sky

      panner.pan.setValueAtTime(panOffset, swellNow);
      panner.pan.linearRampToValueAtTime(-panOffset * 0.5, swellNow + 3.5);

      osc.connect(oscVolume);
      oscVolume.connect(panner);
      panner.connect(masterGain);

      try {
        osc.start(swellNow);
        osc.stop(swellNow + 4.3);
        this.activeOscillators.push(osc);
      } catch (e) {}
    };

    // Play consecutive warm rising sweeps for nice layered helium chord feel
    playRisingSwell(220, 0, -0.4);       // low A
    playRisingSwell(277.18, 0.4, 0.4);  // C# (warm major third)
    playRisingSwell(329.63, 0.8, -0.2); // E (fifths)
    playRisingSwell(440, 1.4, 0.3);     // High A octaves

    // 2. Play cute, bubbly buoyant plops/squeaks at random intervals mapping to emerging balloons
    const triggerBalloonSqueakPlop = () => {
      if (!this.ctx || this.activeGainNode !== masterGain) return;
      const plopNow = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      // Balloon string rubber squeak or round bubble pop/plop structure
      osc.type = 'sine';
      
      const startFreq = 300 + Math.random() * 200;
      const endFreq = startFreq * (1.6 + Math.random() * 0.6); // quick slide upwards

      osc.frequency.setValueAtTime(startFreq, plopNow);
      osc.frequency.exponentialRampToValueAtTime(endFreq, plopNow + 0.15); // extremely quick slide up

      gainNode.gain.setValueAtTime(0, plopNow);
      gainNode.gain.linearRampToValueAtTime(0.12, plopNow + 0.02); // fast attack
      gainNode.gain.exponentialRampToValueAtTime(0.0001, plopNow + 0.18); // short bubble decay

      osc.connect(gainNode);
      gainNode.connect(masterGain);

      try {
        osc.start(plopNow);
        osc.stop(plopNow + 0.22);
      } catch (e) {}
    };

    // Initial buoyant launch plops
    triggerBalloonSqueakPlop();
    setTimeout(triggerBalloonSqueakPlop, 300);
    setTimeout(triggerBalloonSqueakPlop, 700);

    // Keep generating intermittent bubble-plops as balloons float up
    const plopIntervalId = setInterval(() => {
      triggerBalloonSqueakPlop();
    }, 600);
    this.activeIntervals.push(plopIntervalId);
  }
}

export const audioSynth = new SimulationSynthesizer();
