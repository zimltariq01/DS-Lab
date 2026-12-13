import { useState } from 'react';
import { useLang } from '../i18n/LangContext.jsx';
import { copyText } from '../lib/clipboard.js';

const LinkIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

// Copies the current URL: hash routes include chapter, lesson and step.
export default function ShareButton() {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  return (
    <button
      className={'btn sm share-btn' + (done ? ' done' : '')}
      title={done ? t('lesson.shared') : t('lesson.share')}
      aria-label={done ? t('lesson.shared') : t('lesson.share')}
      onClick={async () => {
        if (await copyText(window.location.href)) {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }
      }}
    >
      {done ? '✓' : <LinkIcon />}
    </button>
  );
}
