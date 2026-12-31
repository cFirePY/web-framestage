import { useEffect, useState } from 'react';
import { KeyRound, Moon, Sun } from 'lucide-react';
import { COPY } from './i18n/copy';
import { FRAMESTAGE_STORE } from './config/store';
import type { AppView, Lang, LicenseState } from './types/studio';
import { loadStoredLicense } from './engine/license';
import { StudioWorkspace } from './components/StudioWorkspace';
import { PricingView } from './components/PricingView';
import { LegalPages } from './components/LegalPages';
import { LicenseModal } from './components/LicenseModal';

function detectInitialLang(): Lang {
  const nav = (navigator.language || 'en').toLowerCase();
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('pt')) return 'pt';
  return 'en';
}

export function App() {
  const [lang, setLang] = useState<Lang>(detectInitialLang);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [view, setView] = useState<AppView>('studio');
  const [license, setLicense] = useState<LicenseState>(() => loadStoredLicense());
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  const copy = COPY[lang];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // If returning from Dodo Payments with ?thanks=1 or ?license_key=..., open activation modal
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('thanks') === '1' || params.get('license_key')) {
      setShowLicenseModal(true);
    }
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand-btn" onClick={() => setView('studio')}>
          <img src="/favicon.svg" alt="FrameStage" width={34} height={34} />
          <div style={{ textAlign: 'left' }}>
            <span className="brand-title">FrameStage</span>
            <span className="brand-sub">by cFire Innovations</span>
          </div>
        </button>

        <nav className="nav-links" aria-label="Primary">
          <button
            type="button"
            className={`nav-pill ${view === 'studio' ? 'active' : ''}`}
            onClick={() => setView('studio')}
          >
            {copy.nav.studio}
          </button>
          <button
            type="button"
            className={`nav-pill ${view === 'pricing' ? 'active' : ''}`}
            onClick={() => setView('pricing')}
          >
            {copy.nav.pricing}
          </button>
        </nav>

        <div className="topbar-actions">
          <div className="lang-switch" role="group" aria-label="Language">
            {(['en', 'es', 'pt'] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn icon-btn"
            aria-label="Toggle theme"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            className={`btn btn-sm ${license.active ? 'btn-primary' : ''}`}
            onClick={() => setShowLicenseModal(true)}
          >
            <KeyRound size={14} />
            {license.active ? copy.nav.proActive : copy.nav.activate}
          </button>
        </div>
      </header>

      <main className="main-wrap">
        {view === 'studio' && (
          <StudioWorkspace
            copy={copy}
            isPro={license.active}
            onOpenPricing={() => setView('pricing')}
          />
        )}

        {view === 'pricing' && (
          <PricingView
            copy={copy.pricing}
            isPro={license.active}
            onOpenStudio={() => setView('studio')}
            onOpenLicenseModal={() => setShowLicenseModal(true)}
          />
        )}

        {(view === 'privacy' || view === 'terms' || view === 'refunds') && (
          <LegalPages view={view} onBack={() => setView('studio')} />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-row">
            <span className="footer-note">{copy.footer.morLine}</span>
            <div className="footer-links">
              <button type="button" className="footer-link" onClick={() => setView('privacy')}>
                {copy.footer.privacy}
              </button>
              <button type="button" className="footer-link" onClick={() => setView('terms')}>
                {copy.footer.terms}
              </button>
              <button type="button" className="footer-link" onClick={() => setView('refunds')}>
                {copy.footer.refunds}
              </button>
              <a
                href={FRAMESTAGE_STORE.seller.shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                {copy.footer.shop}
              </a>
            </div>
          </div>
          <p className="footer-note">{copy.footer.nonAffiliation}</p>
        </div>
      </footer>

      {showLicenseModal && (
        <LicenseModal
          copy={copy.license}
          license={license}
          onUpdate={setLicense}
          onClose={() => setShowLicenseModal(false)}
        />
      )}
    </div>
  );
}
