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

const VOICEVOX_FETCH_TIMEOUT_MS = 5000;

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function normalizeLoopbackVoicevoxUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return DEFAULT_SETTINGS.voicevoxUrl;
  }
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('VOICEVOX URL must use http or https');
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== '127.0.0.1' && host !== 'localhost' && host !== '::1' && host !== '[::1]') {
    throw new Error('VOICEVOX URL must point to a loopback host (127.0.0.1 or localhost)');
  }
  const port = parsed.port ? Number(parsed.port) : (parsed.protocol === 'https:' ? 443 : 80);
  if (port >= 8080 && port <= 8089) {
    throw new Error('VOICEVOX URL cannot target local LLM server ports (8080-8089)');
  }
  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  return `${parsed.origin}${cleanPath}`;
}

class JapaneseAudioPlayer {
  constructor() {
    this.voice = null;
    this.allVoices = [];
    this.currentAudio = null;
    this.currentAudioUrl = null;
    this.playbackSeq = 0;
    this.activeController = null;
    this.isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.settings = this.loadSettings();

    if (this.isSupported) {
      this.initVoice();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', () => this.initVoice());
      } else if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this.initVoice();
      }
    }
  }

  loadSettings() {
    try {
      const saved = localStorage.getItem('hirakanjee_voice_settings');
      if (saved) {
        const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        merged.rate = clampNumber(merged.rate, 0.4, 2.0, DEFAULT_SETTINGS.rate);
        merged.pitch = clampNumber(merged.pitch, 0.5, 2.0, DEFAULT_SETTINGS.pitch);
        return merged;
      }
    } catch (e) {
      console.warn('Could not read voice settings from localStorage:', e);
    }
    return { ...DEFAULT_SETTINGS };
  }

  saveSettings(newSettings) {
    const merged = { ...this.settings, ...newSettings };
    merged.rate = clampNumber(merged.rate, 0.4, 2.0, DEFAULT_SETTINGS.rate);
    merged.pitch = clampNumber(merged.pitch, 0.5, 2.0, DEFAULT_SETTINGS.pitch);
    this.settings = merged;
    if (newSettings.selectedWebVoice !== undefined) {
      this.initVoice();
    }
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
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 1200);
    try {
      const baseUrl = normalizeLoopbackVoicevoxUrl(url);
      const res = await fetch(`${baseUrl}/version`, {
        signal: controller.signal,
      });
      return res.ok;
    } catch (e) {
      return false;
    } finally {
      clearTimeout(id);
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

  resolveEffectiveSpeechParams(options = {}) {
    const personaMod = this.getPersonaModifiers(options.persona || this.settings.persona);
    const hasCustomRate =
      this.settings.rate !== undefined &&
      this.settings.rate !== null &&
      this.settings.rate !== DEFAULT_SETTINGS.rate;
    const hasCustomPitch =
      this.settings.pitch !== undefined &&
      this.settings.pitch !== null &&
      this.settings.pitch !== DEFAULT_SETTINGS.pitch;

    return {
      rate: clampNumber(options.rate ?? (hasCustomRate ? this.settings.rate : personaMod.rate), 0.4, 2.0, DEFAULT_SETTINGS.rate),
      pitch: clampNumber(options.pitch ?? (hasCustomPitch ? this.settings.pitch : personaMod.pitch), 0.5, 2.0, DEFAULT_SETTINGS.pitch),
    };
  }

  async speakVoicevox(text, options = {}) {
    if (!text) return false;

    this.stop();
    const seq = this.playbackSeq;
    const controller = new AbortController();
    this.activeController = controller;

    let audioUrl = null;
    try {
      const baseUrl = normalizeLoopbackVoicevoxUrl(
        options.voicevoxUrl ?? this.settings.voicevoxUrl ?? DEFAULT_SETTINGS.voicevoxUrl
      );
      const speakerNum = Number(options.speaker ?? this.settings.voicevoxSpeaker ?? DEFAULT_SETTINGS.voicevoxSpeaker);
      const speaker = Number.isInteger(speakerNum) && speakerNum >= 0 ? speakerNum : DEFAULT_SETTINGS.voicevoxSpeaker;

      // Step 1: Request audio query synthesis params
      const queryTimer = setTimeout(() => controller.abort(), VOICEVOX_FETCH_TIMEOUT_MS);
      let queryRes;
      try {
        queryRes = await fetch(
          `${baseUrl}/audio_query?text=${encodeURIComponent(text)}&speaker=${speaker}`,
          { method: 'POST', headers: { accept: 'application/json' }, signal: controller.signal }
        );
      } finally {
        clearTimeout(queryTimer);
      }

      if (seq !== this.playbackSeq) return false;
      if (!queryRes.ok) {
        throw new Error(`VOICEVOX audio_query failed with status ${queryRes.status}`);
      }

      const queryJson = await queryRes.json();
      if (seq !== this.playbackSeq) return false;

      // Apply effective speed / pitch modifiers honoring persona preset
      const effectiveParams = this.resolveEffectiveSpeechParams(options);
      queryJson.speedScale = effectiveParams.rate;
      queryJson.pitchScale = effectiveParams.pitch - 1.0;

      // Step 2: Request synthesized WAV audio binary
      const synthTimer = setTimeout(() => controller.abort(), VOICEVOX_FETCH_TIMEOUT_MS);
      let synthRes;
      try {
        synthRes = await fetch(`${baseUrl}/synthesis?speaker=${speaker}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            accept: 'audio/wav',
          },
          body: JSON.stringify(queryJson),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(synthTimer);
      }

      if (seq !== this.playbackSeq) return false;
      if (!synthRes.ok) {
        throw new Error(`VOICEVOX synthesis failed with status ${synthRes.status}`);
      }

      const audioBlob = await synthRes.blob();
      if (seq !== this.playbackSeq) return false;

      audioUrl = URL.createObjectURL(audioBlob);
      if (seq !== this.playbackSeq) {
        URL.revokeObjectURL(audioUrl);
        audioUrl = null;
        return false;
      }

      const audio = new Audio(audioUrl);
      this.currentAudio = audio;
      this.currentAudioUrl = audioUrl;

      const cleanupUrl = () => {
        if (this.currentAudioUrl === audioUrl) {
          this.currentAudioUrl = null;
        }
        try {
          URL.revokeObjectURL(audioUrl);
        } catch (e) {}
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
      };

      audio.onended = cleanupUrl;
      audio.onerror = cleanupUrl;
      await audio.play();
      return true;
    } catch (err) {
      if (audioUrl && this.currentAudioUrl !== audioUrl) {
        try {
          URL.revokeObjectURL(audioUrl);
        } catch (e) {}
      }
      if (seq !== this.playbackSeq) {
        return false;
      }
      console.warn('VOICEVOX audio failed or server offline. Falling back to Web Speech:', err.message);
      this.stop();
      // Seamless graceful fallback
      this.speakWebSpeech(text, options);
      return false;
    } finally {
      if (this.activeController === controller) {
        this.activeController = null;
      }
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

      const { rate, pitch } = this.resolveEffectiveSpeechParams(options);
      utterance.rate = rate;
      utterance.pitch = pitch;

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
    this.playbackSeq += 1;
    if (this.activeController) {
      try {
        this.activeController.abort();
      } catch (e) {}
      this.activeController = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {}
      this.currentAudio = null;
    }
    if (this.currentAudioUrl) {
      try {
        URL.revokeObjectURL(this.currentAudioUrl);
      } catch (e) {}
      this.currentAudioUrl = null;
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
