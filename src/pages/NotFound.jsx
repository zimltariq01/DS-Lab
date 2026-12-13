import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LangContext.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function NotFound() {
  const { t } = useLang();
  usePageTitle(t('404.title'));
  return (
    <div className="container">
      <div className="card error-card">
        <span className="eyebrow">404</span>
        <h1>{t('404.title')}</h1>
        <p className="muted">{t('404.text')}</p>
        <div className="btn-row">
          <Link className="btn primary" to="/">
            {t('404.back')}
          </Link>
        </div>
      </div>
    </div>
  );
}
