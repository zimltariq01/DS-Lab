import { Component } from 'react';
import { useLang } from '../i18n/LangContext.jsx';

function DefaultFallback({ onRetry }) {
  const { t } = useLang();
  return (
    <div className="container">
      <div className="card error-card" role="alert">
        <h1>{t('err.title')}</h1>
        <p className="muted">{t('err.text')}</p>
        <div className="btn-row">
          <button className="btn primary" onClick={onRetry}>
            {t('err.retry')}
          </button>
          <a className="btn" href="#/">
            {t('err.home')}
          </a>
        </div>
      </div>
    </div>
  );
}

// Catches render errors so one broken diagram never blanks the whole site.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('DS Lab error:', error, info?.componentStack);
  }
  componentDidUpdate(prev) {
    // Navigating somewhere else clears the error.
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const { fallback } = this.props;
    if (fallback) return fallback(this.state.error, () => this.setState({ error: null }));
    return <DefaultFallback onRetry={() => this.setState({ error: null })} />;
  }
}
