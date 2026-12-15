import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakEnglish } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
}

export function SpeakButton({ text, label = 'Nghe phát âm', size = 'sm' }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  if (!isSpeechSupported()) {
    return null;
  }

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSpeaking(true);
    speakEnglish(text, {
      onEnd: () => setSpeaking(false),
      onBlocked: () => setSpeaking(false),
    });
  };

  const sizeClass =
    size === 'sm'
      ? 'min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-0 px-3 sm:px-2.5 text-xs gap-1'
      : 'min-h-[44px] px-3.5 text-sm gap-1.5';

  return (
    <button
      type="button"
      onClick={handleSpeak}
      title={label}
      aria-label={`${label}: ${text}`}
      aria-busy={speaking}
      className={`inline-flex items-center justify-center rounded-lg border font-semibold transition-colors cursor-pointer ${sizeClass} ${
        speaking
          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
      }`}
    >
      <Volume2
        className={`h-4 w-4 shrink-0 ${speaking ? 'animate-pulse' : ''}`}
        strokeWidth={1.85}
        aria-hidden="true"
      />
      <span>{speaking ? 'Đang đọc...' : 'Nghe'}</span>
    </button>
  );
}
