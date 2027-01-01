import { useState } from 'react';
import { CheckCircle2, KeyRound, X } from 'lucide-react';
import type { CopyDict } from '../i18n/copy';
import type { LicenseState } from '../types/studio';
import { FRAMESTAGE_STORE } from '../config/store';
import { activateLicenseKey, deactivateLicense } from '../engine/license';

interface LicenseModalProps {
  copy: CopyDict['license'];
  license: LicenseState;
  onUpdate: (next: LicenseState) => void;
  onClose: () => void;
}

export function LicenseModal({ copy, license, onUpdate, onClose }: LicenseModalProps) {
  const [inputKey, setInputKey] = useState(license.key ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await activateLicenseKey(inputKey);
    setLoading(false);
    if (res.ok) {
      onUpdate(res.state);
    } else {
      setError(copy.errors[res.error]);
    }
  }

  async function handleClear() {
    setError(null);
    setLoading(true);
    const next = await deactivateLicense(license);
    setLoading(false);
    if (!next) {
      setError(copy.errors.network);
      return;
    }
    onUpdate(next);
    setInputKey('');
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={copy.title}>
      <div className="modal-card">
        <div className="item-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <KeyRound size={18} color="#a78bfa" />
            <h2 style={{ margin: 0, fontSize: 18 }}>{copy.title}</h2>
          </div>
          <button type="button" className="btn icon-btn" onClick={onClose} aria-label={copy.closeBtn}>
            <X size={16} />
          </button>
        </div>

        <p className="hero-sub">{copy.subtitle}</p>

        {license.active ? (
          <>
            <div className="status-toast" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} />
              <div>
                <div>{copy.activeMsg}</div>
                <div className="mono" style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
                  {license.key} · {license.plan}
                </div>
              </div>
            </div>
            {error && <div className="error-toast">{error}</div>}
            <div className="item-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-sm" onClick={handleClear} disabled={loading}>
                {copy.deactivateBtn}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                {copy.closeBtn}
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="text"
              className="text-input mono"
              placeholder={copy.placeholder}
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              autoFocus
            />
            {license.key && !error && <div className="error-toast">{copy.endedMsg}</div>}
            {error && <div className="error-toast">{error}</div>}
            <a
              className="footer-link"
              href={`${FRAMESTAGE_STORE.seller.shopUrl}/recover/`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.recoverLink}
            </a>
            <div className="item-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-sm" onClick={onClose}>
                {copy.closeBtn}
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                {loading ? '...' : copy.activateBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
