/**
 * Tiện ích phát âm tiếng Anh (en-US) dùng Web Speech API có sẵn của trình duyệt.
 */
export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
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

export function speakEnglish(text: string, onEnd?: () => void): void {
  if (!isSpeechSupported()) {
    onEnd?.();
    return;
  }

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = 'en-US';
  utterance.rate = 0.92; // Hơi chậm một chút cho người mất gốc dễ nghe

  // Ưu tiên giọng en-US nếu máy có cài sẵn
  const voices = window.speechSynthesis.getVoices();
  const usVoice = voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang.startsWith('en'));
  if (usVoice) {
    utterance.voice = usVoice;
  }

  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }

  window.speechSynthesis.speak(utterance);
}
