// src/components/legal/PrivacyPolicy.jsx
import LegalLayout, { Section } from './LegalLayout'
import { SITE } from '../../config'

export default function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="12 September 2026">
      <Section title="1. Introduction">
        <p>
          This Privacy Policy explains how {SITE.name} ("we", "us", "our") collects, uses, and
          protects information when you interact with our website or place an order through
          WhatsApp. We are committed to handling your information responsibly, in line with
          Kenya's Data Protection Act, 2019.
        </p>
      </Section>

      <Section title="2. Information we collect">
        <p>Since orders are currently placed directly through WhatsApp rather than an online checkout, the information we hold about you is limited to what you choose to share when contacting us, which may include:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Your name and WhatsApp/phone number</li>
          <li>Delivery address (for orders requiring delivery)</li>
          <li>Details of the product, repair, or IT support service you're enquiring about</li>
          <li>Device information you share with us for repair or support purposes</li>
        </ul>
        <p>We do not currently collect or store payment card details, as payments are arranged and confirmed directly through WhatsApp (M-Pesa, bank transfer, or cash).</p>
      </Section>

      <Section title="3. How we use your information">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To confirm, process, and deliver your order or service request</li>
          <li>To communicate with you about your order, repair, or support ticket</li>
          <li>To improve our products and services</li>
          <li>To meet legal or regulatory obligations</li>
        </ul>
      </Section>

      <Section title="4. Sharing your information">
        <p>We do not sell your personal information. We may share limited information with:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>WhatsApp/Meta, as the messaging platform used to communicate and take orders</li>
          <li>Delivery personnel, solely to complete delivery of your order</li>
          <li>Service providers who help us run the site (e.g. Cloudinary, used only to host and display product images — not personal data)</li>
        </ul>
      </Section>

      <Section title="5. Data storage and security">
        <p>
          We take reasonable steps to protect the information you share with us. However, no
          method of electronic communication (including WhatsApp) is completely secure, and we
          cannot guarantee absolute security of information shared with us.
        </p>
      </Section>

      <Section title="6. Your rights">
        <p>Under the Data Protection Act, 2019, you have the right to:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Request access to the personal data we hold about you</li>
          <li>Request correction of inaccurate data</li>
          <li>Request deletion of your data, where applicable</li>
          <li>Object to certain uses of your data</li>
        </ul>
        <p>To exercise any of these rights, contact us using the details below.</p>
      </Section>

      <Section title="7. Children's privacy">
        <p>Our products and services are intended for adults. We do not knowingly collect information from children.</p>
      </Section>

      <Section title="8. Changes to this policy">
        <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated "last updated" date.</p>
      </Section>

      <Section title="9. Contact us">
        <p>
          If you have questions about this Privacy Policy or how your data is handled, reach us at{' '}
          {SITE.email} or via WhatsApp on {SITE.phoneDisplay}.
        </p>
      </Section>
    </LegalLayout>
  )
}