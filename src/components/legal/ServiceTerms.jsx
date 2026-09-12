// src/components/legal/TermsConditions.jsx
import LegalLayout, { Section } from './LegalLayout'
import { SITE } from '../../config'

export default function TermsConditions() {
  return (
    <LegalLayout title="Terms & Conditions" lastUpdated="12 September 2026">
      <Section title="1. About us">
        <p>
          {SITE.name} is a technology company based in {SITE.city}, offering electronics sales,
          hardware repair, and IT support services. By browsing this site or placing an order with
          us, you agree to these Terms & Conditions.
        </p>
      </Section>

      <Section title="2. How ordering works">
        <p>
          This site currently displays our catalog for browsing purposes only — there is no online
          checkout, cart, or payment processing on the site itself. To place an order, you contact
          us directly via WhatsApp, where we confirm product availability, final price, and
          delivery or collection details before the order is processed.
        </p>
        <p>Prices displayed on the site are indicative and subject to confirmation at the time of order, as stock and supplier pricing can change.</p>
      </Section>

      <Section title="3. Payment">
        <p>
          Payment is arranged directly with our team via WhatsApp, using M-Pesa, bank transfer, or
          cash. An order is only confirmed once payment (or an agreed payment arrangement) has been
          received. All prices are in Kenya Shillings (KES) unless otherwise stated.
        </p>
      </Section>

      <Section title="4. Delivery">
        <p>
          We currently deliver within Nairobi and surrounding areas. Delivery timelines
          communicated to you are estimates, not guarantees, and may be affected by factors outside
          our control (traffic, courier availability, stock location).{' '}
          <span className="italic">[CONFIRM: any delivery fees, minimum order value, or areas you don't currently cover.]</span>
        </p>
      </Section>

      <Section title="5. Repairs and IT support">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>A diagnostic assessment is carried out before repair work begins, and you will be informed of the estimated cost before we proceed.</li>
          <li>We are not responsible for pre-existing faults, data loss, or issues unrelated to the specific repair requested, unless caused by our negligence.</li>
          <li>You are responsible for backing up any data on a device before handing it over for repair.</li>
        </ul>
        <p className="italic">[CONFIRM: whether you charge a diagnostic fee, and your typical repair turnaround time.]</p>
      </Section>

      <Section title="6. Product warranty">
        <p>
          Warranty coverage varies by product and is communicated at the time of sale. Warranty
          covers manufacturing defects and does not cover physical damage, liquid damage, or misuse.
        </p>
      </Section>

      <Section title="7. Returns and refunds">
        <p>
          Our return and refund terms are set out separately in our{' '}
          <a href="/returns-policy" style={{ color: 'var(--color-signal)' }}>Returns & Refunds Policy</a>.
        </p>
      </Section>

      <Section title="8. Product images and descriptions">
        <p>
          Product images on this site may be illustrative and not of the exact unit you receive
          (e.g. for used/refurbished stock). We aim to describe condition and specifications
          accurately, and confirm exact unit details with you via WhatsApp before you commit to a
          purchase.
        </p>
      </Section>

      <Section title="9. Limitation of liability">
        <p>
          To the fullest extent permitted by law, {SITE.name} is not liable for indirect or
          consequential loss arising from use of our products or services, beyond the value of the
          product or service purchased.
        </p>
      </Section>

      <Section title="10. Governing law">
        <p>These Terms are governed by the laws of Kenya.</p>
      </Section>

      <Section title="11. Changes to these terms">
        <p>We may update these Terms from time to time. Continued use of our services after changes are posted constitutes acceptance of the updated Terms.</p>
      </Section>

      <Section title="12. Contact us">
        <p>Questions about these Terms? Reach us at {SITE.email} or via WhatsApp on {SITE.phoneDisplay}.</p>
      </Section>
    </LegalLayout>
  )
}