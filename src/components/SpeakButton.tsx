import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakEnglish } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ICON_SIZE: Record<NonNullable<SpeakButtonProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-[18px] w-[18px]',
  lg: 'h-5 w-5',
};

const BUTTON_SIZE: Record<NonNullable<SpeakButtonProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function SpeakButton({ text, size = 'sm', className = '' }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  if (!isSpeechSupported()) return null;

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setSpeaking(true);
    speakEnglish(text, {
      onEnd: () => setSpeaking(false),
      onBlocked: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Nghe phát âm"
      aria-label={`Nghe phát âm: ${text}`}
      aria-busy={speaking}
      className={`icon-btn shrink-0 ${BUTTON_SIZE[size]} ${speaking ? 'is-speaking' : ''} ${className}`}
    >
      <Volume2
        className={`${ICON_SIZE[size]} ${speaking ? 'animate-pulse' : ''}`}
        strokeWidth={2}
        aria-hidden="true"
      />
    </button>
  );
}
