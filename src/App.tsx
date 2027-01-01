import { useEffect, useState } from 'react';
import { KeyRound, Moon, Sun } from 'lucide-react';
import { COPY } from './i18n/copy';
import { FRAMESTAGE_STORE } from './config/store';
import type { AppView, Lang, LicenseState } from './types/studio';
import { loadStoredLicense, revalidateLicense } from './engine/license';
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

/** Each page has its own address, so Pricing and the policies can be linked (Dodo Payments reviews them). */
const PATHS: Record<AppView, string> = {
  studio: '/',
  pricing: '/pricing',
  privacy: '/privacy',
  terms: '/terms',
  refunds: '/refunds',
};

function viewFromPath(): AppView {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return (Object.keys(PATHS) as AppView[]).find((v) => PATHS[v] === path) ?? 'studio';
}

export function App() {
  const [lang, setLang] = useState<Lang>(detectInitialLang);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [view, setView] = useState<AppView>(viewFromPath);
  const [license, setLicense] = useState<LicenseState>(() => loadStoredLicense());
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  const copy = COPY[lang];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function goTo(next: AppView) {
    if (next !== view) window.history.pushState(null, '', PATHS[next]);
    setView(next);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    const onPop = () => setView(viewFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    // The shop's thank-you page and the license email link here with ?activate=1
    if (new URLSearchParams(window.location.search).get('activate') === '1') {
      setShowLicenseModal(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
    void revalidateLicense(license).then((next) => next && setLicense(next));
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand-btn" onClick={() => goTo('studio')}>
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
            onClick={() => goTo('studio')}
          >
            {copy.nav.studio}
          </button>
          <button
            type="button"
            className={`nav-pill ${view === 'pricing' ? 'active' : ''}`}
            onClick={() => goTo('pricing')}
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
            onOpenPricing={() => goTo('pricing')}
          />
        )}

        {view === 'pricing' && (
          <PricingView
            copy={copy.pricing}
            lang={lang}
            isPro={license.active}
            onOpenStudio={() => goTo('studio')}
            onOpenLicenseModal={() => setShowLicenseModal(true)}
          />
        )}

        {(view === 'privacy' || view === 'terms' || view === 'refunds') && (
          <LegalPages view={view} onBack={() => goTo('studio')} />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-row">
            <span className="footer-note">{copy.footer.morLine}</span>
            <div className="footer-links">
              <button type="button" className="footer-link" onClick={() => goTo('privacy')}>
                {copy.footer.privacy}
              </button>
              <button type="button" className="footer-link" onClick={() => goTo('terms')}>
                {copy.footer.terms}
              </button>
              <button type="button" className="footer-link" onClick={() => goTo('refunds')}>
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
