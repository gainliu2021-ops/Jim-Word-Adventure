// Simple Audio Service for Game SFX

// Using reliable, kid-friendly sound assets from Pixabay
const SOUNDS = {
  click: "https://cdn.pixabay.com/audio/2024/09/16/audio_a925936563.mp3", // Soft Pop
  correct: "https://cdn.pixabay.com/audio/2022/03/24/audio_7243f63300.mp3", // Happy Bell
  wrong: "https://cdn.pixabay.com/audio/2021/08/09/audio_27bd676e52.mp3", // Cartoon Boing/Thud
  fanfare: "https://cdn.pixabay.com/audio/2022/10/28/audio_3545436a28.mp3", // Level Complete
  unlock: "https://cdn.pixabay.com/audio/2022/03/15/audio_7b11d0533f.mp3" // Badge Unlock
};

class AudioService {
  private audioCache: Record<string, HTMLAudioElement> = {};
  private enabled: boolean = true;

  constructor() {
    // Preload sounds
    Object.entries(SOUNDS).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.volume = 0.5; // Default volume
      this.audioCache[key] = audio;
    });
  }

  play(key: keyof typeof SOUNDS) {
    if (!this.enabled) return;
    
    const audio = this.audioCache[key];
    if (audio) {
      audio.currentTime = 0; // Reset to start for rapid playing
      audio.play().catch(e => console.warn("Audio play failed (user interaction required first):", e));
    }
  }

  toggleMute() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

export const audioService = new AudioService();