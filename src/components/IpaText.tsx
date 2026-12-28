interface IpaTextProps {
  ipa?: string;
  className?: string;
}

/** Hiển thị phiên âm IPA nếu có, ví dụ /ˈhaʊ.zɪŋ/. */
export function IpaText({ ipa, className = '' }: IpaTextProps) {
  if (!ipa) return null;
  return (
    <span className={`ipa ${className}`.trim()} lang="en" title="Phiên âm IPA">
      {ipa}
    </span>
  );
}
