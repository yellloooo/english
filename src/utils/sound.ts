class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDoorbell(): void {
    this.playTone(784, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.24, 'triangle', 0.08, 0.12);
  }

  playPop(): void {
    this.playTone(500, 0.06, 'sine', 0.06, 0);
  }

  playSquish(): void {
    this.playTone(280, 0.05, 'triangle', 0.04, 0);
  }

  playShake(): void {
    this.playTone(840, 0.035, 'sine', 0.03, 0);
  }

  playWhoosh(): void {
    this.playTone(360, 0.08, 'sine', 0.05, 0);
    this.playTone(520, 0.09, 'sine', 0.04, 0.05);
  }

  playStamp(): void {
    this.playTone(180, 0.09, 'triangle', 0.09, 0);
    this.playTone(440, 0.12, 'triangle', 0.06, 0.06);
  }

  playTicketPrint(): void {
    this.playTone(587.33, 0.06, 'square', 0.04, 0);
    this.playTone(880, 0.08, 'square', 0.04, 0.06);
  }

  playCorrect(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.2, 'triangle', 0.09, 0.16);
  }

  playWrong(): void {
    this.playTone(230, 0.16, 'sawtooth', 0.06, 0);
    this.playTone(175, 0.24, 'sawtooth', 0.06, 0.12);
  }

  playOvenDing(): void {
    this.playTone(1174.66, 0.26, 'sine', 0.08, 0);
    this.playTone(1567.98, 0.2, 'sine', 0.05, 0.1);
  }

  playOvenWarning(): void {
    this.playTone(880, 0.09, 'square', 0.055, 0);
    this.playTone(880, 0.09, 'square', 0.055, 0.14);
  }

  playAngryAlarm(): void {
    this.playTone(620, 0.11, 'sawtooth', 0.065, 0);
    this.playTone(460, 0.11, 'sawtooth', 0.065, 0.12);
    this.playTone(620, 0.14, 'sawtooth', 0.075, 0.24);
  }

  playAngryWalkout(): void {
    this.playTone(261.63, 0.18, 'sawtooth', 0.06, 0);
    this.playTone(220, 0.18, 'sawtooth', 0.06, 0.16);
    this.playTone(174.61, 0.3, 'sawtooth', 0.07, 0.32);
  }

  playSlice(): void {
    this.playTone(960, 0.05, 'triangle', 0.06, 0);
    this.playTone(680, 0.07, 'triangle', 0.045, 0.04);
  }

  playCashRegister(): void {
    this.playTone(784, 0.09, 'sine', 0.07, 0);
    this.playTone(1046.5, 0.1, 'sine', 0.08, 0.07);
    this.playTone(1318.5, 0.22, 'triangle', 0.09, 0.15);
  }
}

export const sound = new SoundManager();
