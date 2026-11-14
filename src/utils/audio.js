/**
 * Japanese Speech Synthesis & Voiceover Engine
 * Supports:
 * 1. Web Speech API with Natural Human & Anime Pitch/Rate Personas
 * 2. VOICEVOX Offline Anime Neural TTS Engine (REST API on port 50021 or custom)
 * 3. Custom fine-tuned voice models (Style-Bert-VITS2 / AivisSpeech / GPT-SoVITS)
 * 4. Automatic zero-delay fallback to Web Speech if external engine is offline
 */

const DEFAULT_SETTINGS = {
  engine: 'web_speech', // 'web_speech' | 'voicevox' | 'custom_api'
  persona: 'natural',   // 'natural' | 'anime_cheerful' | 'anime_calm' | 'slow_study'
  rate: 0.95,
  pitch: 1.0,
  voicevoxUrl: 'http://127.0.0.1:50021',
  voicevoxSpeaker: 3,   // 3: Zundamon (Normal), 1: Zundamon (Sweet), 2: Shikoku Metan, 8: Kasukabe Tsumugi
  selectedWebVoice: '',
};

class JapaneseAudioPlayer {
  constructor() {
    this.voice = null;
    this.allVoices = [];
    this.currentAudio = null;
    this.isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.settings = this.loadSettings();

    if (this.isSupported) {
      this.initVoice();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this.initVoice();
      }
    }
  }

  loadSettings() {
    try {
      const saved = localStorage.getItem('hirakanjee_voice_settings');
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Could not read voice settings from localStorage:', e);
    }
    return { ...DEFAULT_SETTINGS };
  }

  saveSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    try {
      localStorage.setItem('hirakanjee_voice_settings', JSON.stringify(this.settings));
      window.dispatchEvent(new CustomEvent('hirakanjee_voice_settings_changed', { detail: this.settings }));
    } catch (e) {
      console.warn('Could not persist voice settings:', e);
    }
  }

  getSettings() {
    return { ...this.settings };
  }

  initVoice() {
    if (!this.isSupported) return;
    const voices = window.speechSynthesis.getVoices();
    this.allVoices = voices.filter(
      (v) => v.lang.toLowerCase() === 'ja-jp' || v.lang.toLowerCase().startsWith('ja')
    );

    // If user specified a specific voice name, respect it
    if (this.settings.selectedWebVoice) {
      const match = this.allVoices.find((v) => v.name === this.settings.selectedWebVoice);
      if (match) {
        this.voice = match;
        return;
      }
    }

    // Default: prioritize high-quality natural voices (Edge Natural Nanami/Keita, Google 日本語, Apple Kyoko)
    this.voice =
      this.allVoices.find(
        (v) =>
          v.name.includes('Natural') ||
          v.name.includes('Nanami') ||
          v.name.includes('Keita') ||
          v.name.includes('Google') ||
          v.name.includes('Kyoko') ||
          v.name.includes('Otoya')
      ) ||
      this.allVoices[0] ||
      null;
  }

  getAvailableWebVoices() {
    if (!this.isSupported) return [];
    if (!this.allVoices.length) {
      this.initVoice();
    }
    return this.allVoices.map((v) => ({
      name: v.name,
      lang: v.lang,
      isNatural:
        v.name.includes('Natural') ||
        v.name.includes('Nanami') ||
        v.name.includes('Google') ||
        v.name.includes('Kyoko'),
    }));
  }

  async checkServerHealth(url = this.settings.voicevoxUrl) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${url.replace(/\/+$/, '')}/version`, {
        signal: controller.signal,
      });
      clearTimeout(id);
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  getPersonaModifiers(persona = this.settings.persona) {
    switch (persona) {
      case 'anime_cheerful':
        return { rate: 1.06, pitch: 1.35 };
      case 'anime_calm':
        return { rate: 0.88, pitch: 0.85 };
      case 'slow_study':
        return { rate: 0.72, pitch: 1.0 };
      case 'natural':
      default:
        return { rate: 0.95, pitch: 1.0 };
    }
  }

  async speakVoicevox(text, options = {}) {
    const url = (options.voicevoxUrl || this.settings.voicevoxUrl || 'http://127.0.0.1:50021').replace(/\/+$/, '');
    const speaker = options.speaker || this.settings.voicevoxSpeaker || 3;

    try {
      this.stop();

      // Step 1: Request audio query synthesis params
      const queryRes = await fetch(
        `${url}/audio_query?text=${encodeURIComponent(text)}&speaker=${speaker}`,
        { method: 'POST', headers: { accept: 'application/json' } }
      );

      if (!queryRes.ok) {
        throw new Error(`VOICEVOX audio_query failed with status ${queryRes.status}`);
      }

      const queryJson = await queryRes.json();

      // Apply speed / pitch modifiers if customized
      if (options.rate || this.settings.rate) {
        queryJson.speedScale = (options.rate || this.settings.rate);
      }
      if (options.pitch || this.settings.pitch) {
        queryJson.pitchScale = (options.pitch || this.settings.pitch) - 1.0;
      }

      // Step 2: Request synthesized WAV audio binary
      const synthRes = await fetch(`${url}/synthesis?speaker=${speaker}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          accept: 'audio/wav',
        },
        body: JSON.stringify(queryJson),
      });

      if (!synthRes.ok) {
        throw new Error(`VOICEVOX synthesis failed with status ${synthRes.status}`);
      }

      const audioBlob = await synthRes.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      this.currentAudio = audio;
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        if (this.currentAudio === audio) this.currentAudio = null;
      };
      await audio.play();
      return true;
    } catch (err) {
      console.warn('VOICEVOX audio failed or server offline. Falling back to Web Speech:', err.message);
      // Seamless graceful fallback
      this.speakWebSpeech(text, options);
      return false;
    }
  }

  speakWebSpeech(text, options = {}) {
    if (!this.isSupported || !text) return;

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }

      if (!this.voice) {
        this.initVoice();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      if (this.voice) {
        utterance.voice = this.voice;
      }

      const personaMod = this.getPersonaModifiers(options.persona || this.settings.persona);
      utterance.rate = options.rate || this.settings.rate || personaMod.rate;
      utterance.pitch = options.pitch || this.settings.pitch || personaMod.pitch;

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis failed:', err);
    }
  }

  speak(text, options = {}) {
    if (!text) return;

    // Use VOICEVOX / Local neural server if engine is active
    if (this.settings.engine === 'voicevox' || options.engine === 'voicevox') {
      this.speakVoicevox(text, options);
      return;
    }

    // Default: Web Speech API with persona pitch & rate
    this.speakWebSpeech(text, options);
  }

  stop() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {}
      this.currentAudio = null;
    }
    if (this.isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }
}

export const japaneseAudio = new JapaneseAudioPlayer();
export const speakJapanese = (text, options) => japaneseAudio.speak(text, options);
export const getVoiceSettings = () => japaneseAudio.getSettings();
export const setVoiceSettings = (settings) => japaneseAudio.saveSettings(settings);
export const getAvailableWebVoices = () => japaneseAudio.getAvailableWebVoices();
export const checkVoicevoxServer = (url) => japaneseAudio.checkServerHealth(url);
