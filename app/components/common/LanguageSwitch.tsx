const labels = {
  ja: { visible: "日本語", spoken: "日本語" },
  en: { visible: "EN", spoken: "English" },
};

type Language = keyof typeof labels;

function LanguageOption({ language, href }: { language: Language; href?: string }) {
  const { visible, spoken } = labels[language];

  if (href) {
    return (
      <a className="site-language-option" href={href} hrefLang={language} lang={language} aria-label={spoken}>
        {visible}
      </a>
    );
  }

  return (
    <span className="site-language-option" lang={language} aria-current="true">
      <span aria-hidden="true">{visible}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}

export default function LanguageSwitch({ current, alternateHref }: { current: Language; alternateHref: string }) {
  return (
    <nav className="site-language-switch shrink-0" aria-label={current === "ja" ? "言語" : "Language"}>
      <LanguageOption language="ja" href={current === "en" ? alternateHref : undefined} />
      <span aria-hidden="true" className="text-ink-2">/</span>
      <LanguageOption language="en" href={current === "ja" ? alternateHref : undefined} />
    </nav>
  );
}
