/**
 * Tiện ích phát âm tiếng Anh (en-US) dùng Web Speech API có sẵn của trình duyệt.
 * Xử lý nạp giọng bất đồng bộ (`voiceschanged`) và cơ chế fallback an toàn cho iOS Safari.
 */

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
    }
    return cachedVoices;
  } catch {
    return [];
  }
}

export function ensureVoicesLoaded(): void {
  if (!isSpeechSupported()) return;
  refreshVoices();
  if (!voicesListenerAttached && typeof window.speechSynthesis.addEventListener === 'function') {
    voicesListenerAttached = true;
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  }
}

function getPreferredEnglishVoice(): SpeechSynthesisVoice | undefined {
  const voices = refreshVoices();
  return (
    voices.find((v) => v.lang === 'en-US' && v.localService) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en'))
  );
}

/**
 * Loại bỏ dấu markdown **...** hoặc chỗ trống ______ trước khi đọc thành tiếng
 */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/______/g, 'blank')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onBlocked?: () => void;
}

export function speakEnglish(
  text: string,
  callbacksOrOnEnd?: (() => void) | SpeakCallbacks
): void {
  const callbacks: SpeakCallbacks =
    typeof callbacksOrOnEnd === 'function' ? { onEnd: callbacksOrOnEnd } : callbacksOrOnEnd ?? {};

  if (!isSpeechSupported()) {
    callbacks.onBlocked?.();
    callbacks.onEnd?.();
    return;
  }

  ensureVoicesLoaded();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    callbacks.onEnd?.();
    return;
  }

  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-US';
    utterance.rate = 0.92; // Hơi chậm một chút cho người mất gốc dễ nghe

    const usVoice = getPreferredEnglishVoice();
    if (usVoice) {
      utterance.voice = usVoice;
    }

    let started = false;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guardTimer);
      callbacks.onEnd?.();
    };

    // Nếu iOS Safari chặn phát tự động (không phải từ chạm trực tiếp), phát hiện sớm và gọi onBlocked thay vì treo
    const guardTimer = window.setTimeout(() => {
      if (!started && !window.speechSynthesis.speaking) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // bỏ qua
        }
        callbacks.onBlocked?.();
        finish();
      }
    }, 450);

    utterance.onstart = () => {
      started = true;
      window.clearTimeout(guardTimer);
      callbacks.onStart?.();
    };

    utterance.onend = () => finish();

    utterance.onerror = (event) => {
      if (!started || event.error === 'not-allowed') {
        callbacks.onBlocked?.();
      }
      finish();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks.onBlocked?.();
    callbacks.onEnd?.();
  }
}
