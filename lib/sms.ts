/**
 * SMS Service — Telnyx Integration
 *
 * To wire up Telnyx:
 * 1. Install: npm install @telnyx/node
 * 2. Add TELNYX_API_KEY to .env.local
 * 3. Replace each console.log below with:
 *
 *    import Telnyx from 'telnyx';
 *    const telnyx = new Telnyx(process.env.TELNYX_API_KEY);
 *    await telnyx.messages.create({
 *      from: '+1YOUR_TELNYX_NUMBER',
 *      to: `+1${phone}`,
 *      text: 'Your message here',
 *    });
 */

export function sendReviewRequest(phone: string, name: string): void {
  console.log(`[SMS STUB] Sending review request to ${name} at ${phone}`)
  console.log(
    `Message: "Hi ${name}, thank you for choosing us! We'd love your feedback. Please leave us a Google review: [link]"`
  )
}

export function sendInternalAlert(phone: string, name: string, rating: number): void {
  console.log(`[SMS STUB] Internal alert: ${name} rated ${rating}/5 stars`)
  console.log(`Notifying management at ${phone}`)
}

export function notifyCompanyOfHandoff(
  tenantId: string,
  lead: { name: string; phone: string; address: string }
): void {
  console.log(`[SMS STUB] Handoff notification for tenant ${tenantId}`)
  console.log(`Lead "${lead.name}" has been promoted to the company board`)
  console.log(`Address: ${lead.address}, Phone: ${lead.phone}`)
}
