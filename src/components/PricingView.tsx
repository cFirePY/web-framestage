import { Check, KeyRound, Sparkles } from 'lucide-react';
import { FRAMESTAGE_STORE, getDodoCheckoutUrl, type PlanId } from '../config/store';
import type { CopyDict } from '../i18n/copy';

interface PricingViewProps {
  copy: CopyDict['pricing'];
  isPro: boolean;
  onOpenStudio: () => void;
  onOpenLicenseModal: () => void;
}

export function PricingView({
  copy,
  isPro,
  onOpenStudio,
  onOpenLicenseModal,
}: PricingViewProps) {
  const paidPlans: Array<{ id: PlanId; label: string; unit: string }> = [
    { id: 'monthly', label: copy.monthlyLabel, unit: copy.perMonth },
    { id: 'annual', label: copy.annualLabel, unit: copy.perYear },
    { id: 'lifetime', label: copy.lifetimeLabel, unit: copy.oneTime },
  ];

  return (
    <section className="pricing-section">
      <div className="pricing-header">
        <span className="badge-pill">
          <Sparkles size={13} />
          {copy.eyebrow}
        </span>
        <h1>{copy.title}</h1>
        <p className="hero-sub">{copy.subtitle}</p>
      </div>

      <div className="pricing-grid">
        {/* Free Card */}
        <article className="plan-card">
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{copy.freeTitle}</h3>
            <div className="plan-price mono">
              {copy.freePrice} <span>{copy.freeSub}</span>
            </div>
          </div>
          <ul className="plan-list">
            {copy.freeFeatures.map((feat) => (
              <li key={feat}>
                <Check size={15} color="#a78bfa" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn" onClick={onOpenStudio}>
            {copy.freeCta}
          </button>
        </article>

        {/* Paid Pro Cards */}
        {paidPlans.map((p) => {
          const cfg = FRAMESTAGE_STORE.plans[p.id];
          const checkoutUrl = getDodoCheckoutUrl(p.id);
          return (
            <article key={p.id} className={`plan-card ${cfg.highlight ? 'highlight' : ''}`}>
              {cfg.highlight && <span className="plan-badge">{copy.bestValue}</span>}
              <div>
                <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{p.label}</h3>
                <div className="plan-price mono">
                  US$ {cfg.price} <span>{p.unit}</span>
                </div>
              </div>
              <ul className="plan-list">
                {copy.proFeatures.map((feat) => (
                  <li key={feat}>
                    <Check size={15} color="#db2777" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              {checkoutUrl ? (
                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn ${cfg.highlight ? 'btn-primary' : ''}`}
                >
                  {copy.buyBtn}
                </a>
              ) : (
                <button
                  type="button"
                  className={`btn ${cfg.highlight ? 'btn-primary' : ''}`}
                  disabled
                  title="Configure Dodo product IDs in src/config/store.ts"
                >
                  {copy.comingSoonBtn}
                </button>
              )}
            </article>
          );
        })}
      </div>

      <div style={{ textAlign: 'center', marginTop: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <button type="button" className="btn" onClick={onOpenLicenseModal}>
          <KeyRound size={15} />
          {isPro ? 'Manage active Pro key' : copy.haveKeyBtn}
        </button>
        <p className="footer-note" style={{ maxWidth: 640 }}>
          {copy.morNote}
        </p>
      </div>
    </section>
  );
}
