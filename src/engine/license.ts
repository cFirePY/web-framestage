import { FRAMESTAGE_STORE } from '../config/store';
import type { LicenseState } from '../types/studio';

const STORAGE_KEY = 'cfire_framestage_license_v1';

export function loadStoredLicense(): LicenseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { active: false, key: null, plan: null, checkedAt: null };
    const parsed = JSON.parse(raw) as LicenseState;
    return {
      active: Boolean(parsed.active && parsed.key),
      key: parsed.key ?? null,
      plan: parsed.plan ?? null,
      checkedAt: parsed.checkedAt ?? null,
    };
  } catch {
    return { active: false, key: null, plan: null, checkedAt: null };
  }
}

export function clearStoredLicense(): LicenseState {
  localStorage.removeItem(STORAGE_KEY);
  return { active: false, key: null, plan: null, checkedAt: null };
}

export async function activateLicenseKey(
  rawKey: string
): Promise<{ ok: boolean; state?: LicenseState; error?: string }> {
  const key = rawKey.trim().toUpperCase();
  if (!key || key.length < 8) {
    return { ok: false, error: 'Please paste a valid license key (e.g. FSTA-XXXX-XXXX-XXXX).' };
  }

  try {
    const res = await fetch(`${FRAMESTAGE_STORE.licenseApi}/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key,
        app: FRAMESTAGE_STORE.appId,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      valid?: boolean;
      active?: boolean;
      plan?: string;
      error?: string;
    };

    if (res.ok && (data.valid || data.active)) {
      const state: LicenseState = {
        active: true,
        key,
        plan: data.plan || 'Pro',
        checkedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return { ok: true, state };
    }

    return {
      ok: false,
      error: data.error || 'License key was not recognized or is inactive.',
    };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the license server. Please check your connection and try again.',
    };
  }
}
