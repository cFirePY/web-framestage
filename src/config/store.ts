/**
 * FrameStage — Store, Dodo Payments & cFire Licenses Configuration
 * Single source of truth for pricing, Dodo product IDs (pdt_...), and license validation.
 */

export type PlanId = 'monthly' | 'annual' | 'lifetime';

export interface PlanConfig {
  id: PlanId;
  price: string;
  interval: 'month' | 'year' | 'once';
  /** Replace with real Dodo Payments product ID (pdt_...) when created in Dodo dashboard */
  dodoProductId: string;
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

  dodo: {
    mode: 'live' as 'live' | 'test',
    /** Set to true once pdt_... IDs are filled in below */
    checkoutEnabled: false,
    checkoutBaseLive: 'https://checkout.dodopayments.com/buy',
    checkoutBaseTest: 'https://test.checkout.dodopayments.com/buy',
  },

  /** Existing cFire unified license engine (worker-licenses) */
  licenseApi: 'https://cfire-licenses.cfireinnovations.workers.dev',

  plans: {
    monthly: {
      id: 'monthly',
      price: '4.99',
      interval: 'month',
      dodoProductId: '',
      highlight: false,
    },
    annual: {
      id: 'annual',
      price: '29',
      interval: 'year',
      dodoProductId: '',
      highlight: true,
    },
    lifetime: {
      id: 'lifetime',
      price: '49',
      interval: 'once',
      dodoProductId: '',
      highlight: false,
    },
  } satisfies Record<PlanId, PlanConfig>,
};

export function getDodoCheckoutUrl(planId: PlanId): string | null {
  const plan = FRAMESTAGE_STORE.plans[planId];
  if (!FRAMESTAGE_STORE.dodo.checkoutEnabled || !plan.dodoProductId) {
    return null;
  }
  const base =
    FRAMESTAGE_STORE.dodo.mode === 'live'
      ? FRAMESTAGE_STORE.dodo.checkoutBaseLive
      : FRAMESTAGE_STORE.dodo.checkoutBaseTest;
  const redirect = encodeURIComponent(`${window.location.origin}/?thanks=1&plan=${planId}`);
  return `${base}/${plan.dodoProductId}?quantity=1&redirect_url=${redirect}`;
}
