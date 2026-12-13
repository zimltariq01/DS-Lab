import { useLang } from '../i18n/LangContext.jsx';
import { useProgress } from '../lib/progress.jsx';

// Two-way switch: EN | UR. The choice is saved in localStorage.
export default function LangToggle() {
  const { lang, setLang, t } = useLang();
  const { award } = useProgress();
  const other = lang === 'en' ? 'ur' : 'en';
  return (
    <div className="lang-toggle" role="group" aria-label={t('lang.label')}>
      {['en', 'ur'].map((l) => (
        <button
          key={l}
          className={lang === l ? 'on' : ''}
          aria-pressed={lang === l}
          title={t('lang.' + l)}
          aria-label={`${l.toUpperCase()}: ${lang === l ? t('lang.' + l) : t('lang.switch', { name: t('lang.' + other) })}`}
          onClick={() => {
            if (l !== lang) award('bilingual');
            setLang(l);
          }}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
