/**
 * FrameStage — Store, Dodo Payments & cFire Licenses Configuration
 * Checkout runs on the cFire shop (cfireinnovations.shop/checkout/), whose domain Dodo already approved and whose
 * thank-you page shows the license key. The Dodo product IDs (pdt_...) live there, not here:
 * web-cfireinnovations-official/docs/DODO-FRAMESTAGE.md has the launch steps.
 * Prices must match that repo's public/assets/store-config.js.
 */

export type PlanId = 'monthly' | 'annual' | 'lifetime';

export interface PlanConfig {
  id: PlanId;
  price: string;
  interval: 'month' | 'year' | 'once';
  /** Plan id in the shop and in worker-licenses */
  shopPlan: 'monthly' | 'annual' | 'founder';
  highlight?: boolean;
}

export const FRAMESTAGE_STORE = {
  appId: 'framestage',
  appName: 'FrameStage',
  keyPrefix: 'FSTA-',
  version: '1.0.0',

  seller: {
    legalName: 'Cristian Carreño',
    tradingName: 'cFire Innovations',
    city: 'Asunción, Paraguay',
    email: 'contact@cfireinnovations.shop',
    shopUrl: 'https://cfireinnovations.shop',
    brandUrl: 'https://cfireinnovations.com',
  },

  checkout: {
    /** Turn on last, once the 3 products are live in the shop and in worker-licenses */
    enabled: false,
    url: 'https://cfireinnovations.shop/checkout/',
  },

  /** Existing cFire unified license engine (worker-licenses) */
  licenseApi: 'https://cfire-licenses.cfireinnovations.workers.dev',

  plans: {
    monthly: {
      id: 'monthly',
      price: '4.99',
      interval: 'month',
      shopPlan: 'monthly',
      highlight: false,
    },
    annual: {
      id: 'annual',
      price: '29',
      interval: 'year',
      shopPlan: 'annual',
      highlight: true,
    },
    lifetime: {
      id: 'lifetime',
      price: '49',
      interval: 'once',
      shopPlan: 'founder',
      highlight: false,
    },
  } satisfies Record<PlanId, PlanConfig>,
};

export function getCheckoutUrl(planId: PlanId, lang: string): string | null {
  const { enabled, url } = FRAMESTAGE_STORE.checkout;
  if (!enabled) return null;
  const params = new URLSearchParams({
    app: FRAMESTAGE_STORE.appId,
    plan: FRAMESTAGE_STORE.plans[planId].shopPlan,
    lang,
    src: 'framestage',
  });
  return `${url}?${params}`;
}
