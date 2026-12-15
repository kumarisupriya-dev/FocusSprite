class DeskAudio {
    constructor() {
        this.ctx = null;
        this.isMuted = localStorage.getItem('focussprite_muted') === 'true';
        this.rainActive = false;
        this.rainSource = null;
        this.rainGain = null;
    }
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
    toggleMute() {
        this.init();
        this.isMuted = !this.isMuted;
        localStorage.setItem('focussprite_muted', String(this.isMuted));
        return this.isMuted;
    }
    playBowlChime() {
        if (this.isMuted) return;
        this.init();
        try {
            const now = this.ctx.currentTime;
            const freqs = [528, 792, 1056];
            freqs.forEach((freq, i)  => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                const peak = i === 0 ? 0.14 : 0.05;
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(peak, now + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 2.25);
            });
        } catch (e) {}
    }
    playTap() {
        if (this.isMuted) return;
        this.init();
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.002, now + 0.045);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.05);
        } catch (e) {}
    }
    toggleRain() {
        this.init();
        if (this.rainActive) {
            this.stopRain();
            return false;
        }
        this.startRain();
        return true;
    }
    startRain() {
        try {
            const now = this.ctx.currentTime;
            const bufferSize = this.ctx.sampleRate * 3;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                data[i] = (lastOut + 0.04 * white) / 1.04;
                lastOut = data[i];
                data[i] *= 1.8;
            }
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(750, now);
            filter.Q.setValueAtTime(0.65, now);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.8);
            source.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            source.start(now);
            this.rainSource = source;
            this.rainGain = gain;
            this.rainActive = true;
        } catch (e) {}
    }
    stopRain() {
        try {
            if (this.rainGain && this.ctx) {
                const now = this.ctx.currentTime;
                this.rainGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
                const oldSource = this.rainSource;
                setTimeout(()=> {
                    try {oldSource?.stop(); } catch (e) {}
                }, 300);
            }
        } catch (e) {}
        this.rainSource = null;
        this.rainGain = null;
        this.rainActive = false;
    }
}
export const audio = new DeskAudio();