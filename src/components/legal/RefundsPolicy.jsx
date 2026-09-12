// src/components/legal/ReturnsPolicy.jsx
import LegalLayout, { Section } from './LegalLayout'
import { SITE } from '../../config'

export default function ReturnsPolicy() {
  return (
    <LegalLayout title="Returns & Refunds Policy" lastUpdated="12 September 2026">
      <Section title="1. Reporting an issue">
        <p>
          If a product arrives faulty, damaged, or different from what was agreed, contact us on
          WhatsApp within{' '}
          <span className="italic">[CONFIRM: e.g. 48 hours / 3 days / 7 days]</span> of receiving
          it, with a description and photos of the issue.
        </p>
      </Section>

      <Section title="2. Eligible returns">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>The item received is faulty or defective on arrival</li>
          <li>The item received does not match what was confirmed in your order</li>
          <li>The item was damaged in transit</li>
        </ul>
        <p className="italic">[CONFIRM: do you also accept change-of-mind returns, and if so, under what conditions — e.g. unopened, unused, within X days?]</p>
      </Section>

      <Section title="3. Items that can't be returned">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Items damaged due to misuse after delivery</li>
          <li>Completed repair or IT support services, once carried out and approved by the customer</li>
          <li className="italic">[CONFIRM: any other exclusions specific to your stock — e.g. earphones/hygiene items, custom or special-order units]</li>
        </ul>
      </Section>

      <Section title="4. How the process works">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Message us on WhatsApp with your order details, photos, and description of the issue.</li>
          <li>We assess the issue and confirm whether it qualifies for a return, repair, or replacement.</li>
          <li>If approved, we arrange collection or ask you to return the item, depending on the situation.</li>
          <li>Once the item is received and inspected, we process a repair, replacement, or refund as agreed.</li>
        </ol>
      </Section>

      <Section title="5. Refunds">
        <p>
          Approved refunds are made using the same payment method used for the original order
          (M-Pesa or bank transfer), and are processed within{' '}
          <span className="italic">[CONFIRM: e.g. 3–5 business days]</span> of approval.
        </p>
      </Section>

      <Section title="6. Repair guarantees">
        <p className="italic">
          [CONFIRM: do you offer a guarantee period after a repair — e.g. "if the same fault
          recurs within 30 days, we'll fix it again at no extra charge"? If so, state it here.]
        </p>
      </Section>

      <Section title="7. Contact us">
        <p>For any return, refund, or repair concern, reach us at {SITE.email} or via WhatsApp on {SITE.phoneDisplay}.</p>
      </Section>
    </LegalLayout>
  )
}