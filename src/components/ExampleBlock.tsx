import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { SpeakButton } from './SpeakButton';
import { RichText } from './RichText';

interface ExampleBlockProps {
  englishText: string;
  translationVi?: string | null;
  markClassName?: string;
}

export function looksLikeEnglishExample(text: string): boolean {
  const plain = text.replace(/\*\*/g, '').replace(/\*/g, '').trim();
  if (!plain) return false;
  const hasEnglishSentence = /[A-Z][a-z]+.*\s+[a-z]{2,}/.test(plain) || /\*\*[A-Za-z]/.test(text);
  const startsWithViHeading = /^(Cách|Dùng|Không|Nhóm|Thêm|Quên|Chọn|Ngoại lệ|Phân biệt|Ghi chú|Điểm|Cẩn thận|Mở rộng|Phủ định|Dấu hiệu)/i.test(
    plain
  );
  return hasEnglishSentence && !startsWithViHeading;
}

/**
 * Khối ví dụ sổ tay: vạch lề trái nhấn nhịp đọc, từ khóa <mark>, phát âm en-US và ẩn/hiện bản dịch.
 */
export function ExampleBlock({ englishText, translationVi, markClassName }: ExampleBlockProps) {
  const [showTranslation, setShowTranslation] = useState(true);

  const speechText = englishText
    .split(/\s*\([^)]*[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i)[0]
    .trim();

  return (
    <div className="rounded-r-lg border border-[var(--border-default)] border-l-[3px] border-l-[var(--border-strong)] bg-[var(--bg-surface-muted)]/65 px-3.5 py-3">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
        <p className="text-base sm:text-[17px] text-[var(--text-primary)] leading-relaxed flex-1 min-w-0">
          <RichText
            text={englishText}
            highlightBold={true}
            enableTooltips={false}
            markClassName={markClassName}
          />
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <SpeakButton text={speechText || englishText} />
          {translationVi && (
            <button
              type="button"
              onClick={() => setShowTranslation((prev) => !prev)}
              className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 sm:px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {showTranslation ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                  <span>Ẩn dịch</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                  <span>Hiện dịch</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {translationVi && showTranslation && (
        <p className="mt-2 text-sm sm:text-[15px] text-[var(--text-secondary)] border-t border-[var(--border-default)] pt-1.5">
          → {translationVi}
        </p>
      )}
    </div>
  );
}
