import { FRAMESTAGE_STORE } from '../config/store';
import type { AppView } from '../types/studio';

interface LegalPagesProps {
  view: Extract<AppView, 'privacy' | 'terms' | 'refunds'>;
  onBack: () => void;
}

export function LegalPages({ view, onBack }: LegalPagesProps) {
  const { legalName, tradingName, city, email } = FRAMESTAGE_STORE.seller;

  return (
    <section className="legal-card">
      <button type="button" className="btn btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
        ← Back to Studio
      </button>

      {view === 'privacy' && (
        <>
          <h1>Privacy Policy</h1>
          <p>
            <strong>Last updated:</strong> December 2026 · <strong>Operator:</strong> {legalName} ({tradingName}, {city})
          </p>
          <h2>1. Local-first video processing</h2>
          <p>
            FrameStage runs entirely inside your web browser. Screen recordings, imported video clips,
            project files (.fstage), zoom keyframes, captions, and exported videos or PNG frames stay
            on your own computer. We never upload, inspect, store, or transmit your media files to
            any remote server.
          </p>
          <h2>2. License validation</h2>
          <p>
            When you activate a Pro license key, and about once a day after that, FrameStage sends your
            license key, a random code for this browser, the app name and its version to our license server (<code>cfire-licenses.cfireinnovations.workers.dev</code>)
            to check that the key is active and count the browsers it is used in. The server also
            records the IP address, country and browser of each activation; that history is deleted
            after 2 years. Your license state is cached locally in your browser’s
            <code>localStorage</code>.
          </p>
          <h2>3. Payments</h2>
          <p>
            All purchases and subscriptions are processed by <strong>Dodo Payments</strong>, acting as
            our Merchant of Record. Payment card details and billing addresses are handled directly by
            Dodo Payments under their own privacy policy; {tradingName} does not receive or store your
            card numbers.
          </p>
          <h2>4. Cookies and trackers</h2>
          <p>
            FrameStage does not use third-party advertising cookies, cross-site trackers, or external
            font CDNs. Fonts are self-hosted with the application.
          </p>
          <h2>5. Contact</h2>
          <p>
            For privacy questions, write to <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </>
      )}

      {view === 'terms' && (
        <>
          <h1>Terms of Service</h1>
          <p>
            <strong>Last updated:</strong> December 2026 · <strong>Seller:</strong> {legalName} ({tradingName}, {city})
          </p>
          <h2>1. Software license</h2>
          <p>
            FrameStage is a browser-based screen recording and video composition studio. You may use
            the Free tier without an account. Purchasing a Pro plan grants a personal, non-transferable
            license to unlock Pro export features on up to 3 browsers per license key.
          </p>
          <h2>2. Ownership of your content</h2>
          <p>
            You retain 100% ownership and copyright of all recordings, clips, project files, and
            exported videos or images you create with FrameStage, including for commercial use.
          </p>
          <h2>3. Payments & Merchant of Record</h2>
          <p>
            Order processing, invoicing, and applicable sales taxes or VAT are managed by{' '}
            <strong>Dodo Payments</strong> as our Merchant of Record. Subscriptions can be canceled
            anytime from the Dodo Payments customer portal.
          </p>
          <h2>4. Independent software</h2>
          <p>
            FrameStage is an independent product by {tradingName} and is not affiliated with, endorsed
            by, or sponsored by Apple, Google, Chrome, YouTube, LinkedIn, or Meta.
          </p>
          <h2>5. Support</h2>
          <p>
            Need help with your license or exports? Contact <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </>
      )}

      {view === 'refunds' && (
        <>
          <h1>14-Day Refund Policy</h1>
          <p>
            <strong>Last updated:</strong> December 2026 · <strong>Merchant of Record:</strong> Dodo Payments
          </p>
          <h2>14-day no-questions-asked guarantee</h2>
          <p>
            If FrameStage Pro does not meet your expectations for any reason, you can request a full
            refund within <strong>14 calendar days</strong> of your purchase date.
          </p>
          <h2>How to request a refund</h2>
          <ul>
            <li>
              Write to <a href={`mailto:${email}`}>{email}</a> with the email address or order ID from
              your Dodo Payments receipt.
            </li>
            <li>
              Approved refunds are issued back to your original payment method through Dodo Payments,
              typically within 5–10 business days depending on your bank.
            </li>
            <li>
              Once refunded, the associated Pro license key is deactivated; all videos you already
              exported remain yours to keep.
            </li>
          </ul>
        </>
      )}
    </section>
  );
}
