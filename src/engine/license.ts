import { FRAMESTAGE_STORE } from '../config/store';
import type { LicenseState } from '../types/studio';

/**
 * Pro license against the shared cfire-licenses Worker (cFirePY/worker-licenses):
 *   POST /license/activate    { key, instance, app }  takes one of the key's 3 browser slots
 *   POST /license/validate    { key, instance }       once a day: a refund or an ended subscription turns Pro off
 *   POST /license/deactivate  { key, instance }       frees this browser's slot
 * The Worker only answers origins listed in its ALLOWED_ORIGINS (wrangler.toml).
 */
const STORAGE_KEY = 'cfire_framestage_license_v1';
const INSTANCE_KEY = 'cfire_framestage_instance_v1';
const DAY_MS = 24 * 3600 * 1000;
/** Without reaching the server (offline), Pro keeps working this long since the last successful check. */
const OFFLINE_GRACE_MS = 14 * DAY_MS;

export type LicenseErrorCode = 'format' | 'not_found' | 'other_app' | 'limit' | 'inactive' | 'network';

const EMPTY: LicenseState = { active: false, key: null, plan: null, checkedAt: null };

function save(state: LicenseState): LicenseState {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked: Pro lasts for this visit only
  }
  return state;
}

/** Random code for this browser; it only serves to count the 3 browsers of a key. */
function getInstanceId(): string {
  try {
    const stored = localStorage.getItem(INSTANCE_KEY);
    if (stored) return stored;
    const id = crypto.randomUUID();
    localStorage.setItem(INSTANCE_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

async function post(path: string, body: Record<string, string>) {
  const res = await fetch(`${FRAMESTAGE_STORE.licenseApi}/license/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.status >= 500) throw new Error('server_error');
  return (await res.json()) as {
    ok?: boolean;
    valid?: boolean;
    key?: string;
    app?: string;
    plan?: string;
    reason?: string;
  };
}

export function loadStoredLicense(): LicenseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as LicenseState;
    const age = Date.now() - Date.parse(parsed.checkedAt ?? '');
    return {
      active: Boolean(parsed.active && parsed.key) && age < OFFLINE_GRACE_MS,
      key: parsed.key ?? null,
      plan: parsed.plan ?? null,
      checkedAt: parsed.checkedAt ?? null,
    };
  } catch {
    return EMPTY;
  }
}

export async function activateLicenseKey(
  rawKey: string
): Promise<{ ok: true; state: LicenseState } | { ok: false; error: LicenseErrorCode }> {
  const key = rawKey.trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z]{4}(-[2-9A-Z]{4}){4}$/.test(key)) return { ok: false, error: 'format' };
  try {
    const data = await post('activate', {
      key,
      instance: getInstanceId(),
      app: FRAMESTAGE_STORE.appId,
      version: FRAMESTAGE_STORE.version,
    });
    if (data.ok) {
      const state = save({
        active: true,
        key: data.key ?? key,
        plan: data.plan ?? null,
        checkedAt: new Date().toISOString(),
      });
      return { ok: true, state };
    }
    const known: LicenseErrorCode[] = ['not_found', 'other_app', 'limit'];
    return { ok: false, error: known.find((c) => c === data.reason) ?? 'inactive' };
  } catch {
    return { ok: false, error: 'network' };
  }
}

/** Daily check. Returns the new state, or null when nothing changed (checked today, or the server is unreachable). */
export async function revalidateLicense(state: LicenseState): Promise<LicenseState | null> {
  if (!state.key) return null;
  if (state.active && Date.now() - Date.parse(state.checkedAt ?? '') < DAY_MS) return null;
  try {
    const data = await post('validate', { key: state.key, instance: getInstanceId() });
    if (typeof data.valid !== 'boolean') return null;
    return save({
      active: data.valid && data.app === FRAMESTAGE_STORE.appId,
      key: state.key,
      plan: data.plan ?? state.plan,
      checkedAt: new Date().toISOString(),
    });
  } catch {
    return null;
  }
}

/** Frees this browser's slot. If the server can't be reached the key stays, so the slot isn't lost. */
export async function deactivateLicense(state: LicenseState): Promise<LicenseState | null> {
  try {
    if (state.key) await post('deactivate', { key: state.key, instance: getInstanceId() });
  } catch {
    return null;
  }
  return save(EMPTY);
}
