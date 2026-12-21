// Privacy Policy. All brand/contact values come from src/config/site.js (.env).

const getPrivacy = (c) => {
  const B = c.brandName;
  const C = c.companyName;
  const support = c.supportEmail || c.email;

  return {
    title: "Privacy Policy",
    intro: [
      `${C} ("${B}", "we", "us" or "our") respects your privacy and is committed to protecting your personal data. This Privacy Policy explains what personal data we collect when you visit ${c.url} (the "Website"), place an order for our fruits, vegetables, rice and pulses, or contact us; how and why we use it; with whom we share it; how long we keep it; and the choices and rights you have.`,
      `This Policy is published in accordance with the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, the Digital Personal Data Protection Act, 2023 ("DPDP Act") and other applicable laws of India.`,
      `By using the Website or submitting your information to us, you agree to the practices described in this Policy. If you do not agree, please do not use the Website.`,
    ],
    meta: `Effective date: ${c.legalEffectiveDate}`,
    sections: [
      {
        heading: "Who We Are",
        blocks: [
          `For the purposes of the DPDP Act, ${C} is the "Data Fiduciary" that determines the purpose and means of processing your personal data collected through the Website.`,
          {
            list: [
              `Company: ${C} (trading as ${B})`,
              ...(c.address.full ? [`Address: ${c.address.full}`] : []),
              `Email: ${c.email}`,
              ...(c.phone ? [`Phone: ${c.phone}`] : []),
            ],
          },
        ],
      },
      {
        heading: "Information We Collect",
        blocks: [
          `We collect only the information we need to run our business and serve you. This falls into the following categories.`,
          { sub: "Information you give us directly" },
          {
            list: [
              `Identity and contact details: your name, phone number, email address.`,
              `Delivery and billing details: shipping address, PIN code, landmark, billing address, and, where you provide it, your company name and GST number for business invoices.`,
              `Order information: the Products you view, add to cart or wishlist, purchase, quantities, order value and delivery instructions.`,
              `Communications: the content of messages and enquiries you send through the contact form, email, phone or WhatsApp, and any feedback or reviews you share.`,
              `Newsletter subscription: your email address if you sign up for harvest updates and offers.`,
            ],
          },
          { sub: "Information collected automatically" },
          {
            list: [
              `Device and usage data: IP address, browser type and version, operating system, device type, pages viewed, time and date of visits, referring page and approximate location derived from your IP address.`,
              `Cookies and local storage: small files stored on your device that remember your cart and wishlist, keep the Website working and help us understand how it is used (see "Cookies and Similar Technologies" below).`,
            ],
          },
          { sub: "Information from third parties" },
          {
            list: [
              `Payment partners: confirmation of whether your payment was successful, the transaction reference, the payment method type and the amount. We never receive your UPI PIN or bank credentials.`,
              `Delivery partners: delivery status, proof of delivery and attempts made.`,
            ],
          },
          `We do not knowingly collect sensitive personal data such as health records, biometric data, caste, religion or political views, and you should not send it to us.`,
        ],
      },
      {
        heading: "How and Why We Use Your Information",
        blocks: [
          "We use your personal data only for specific, lawful purposes, including:",
          {
            list: [
              `Processing and delivering orders: confirming your order, arranging dispatch and delivery, collecting payment, issuing invoices and handling cancellations, replacements and refunds.`,
              `Customer support: responding to your queries, complaints and claims, and keeping you updated about your order by SMS, WhatsApp, phone or email.`,
              `Operating and improving the Website: keeping it secure, fixing errors, understanding which products and pages are popular and improving product range, packaging and delivery.`,
              `Marketing communications: sending you harvest updates, new arrivals and offers by email or message, only where you have subscribed or given consent. You can opt out at any time.`,
              `Fraud prevention and security: detecting and preventing fraudulent orders, payment misuse and unauthorised access.`,
              `Legal and regulatory compliance: maintaining records required by tax, accounting, food-safety and consumer-protection laws and responding to lawful requests from authorities.`,
            ],
          },
          `We will not use your personal data for any purpose that is materially different from those above without informing you and, where required, obtaining your fresh consent.`,
        ],
      },
      {
        heading: "Consent and Lawful Basis",
        blocks: [
          `We process your personal data on the basis of your consent, which you give when you submit your details, place an order, tick the consent box on our forms or subscribe to our newsletter, and for certain legitimate uses permitted by the DPDP Act, such as fulfilling an order you have requested, complying with the law, responding to a medical or safety emergency, or preventing fraud.`,
          `Where we rely on consent, you may withdraw it at any time by contacting us as described below. Withdrawal does not affect the lawfulness of processing carried out before you withdrew it, but it may mean that we can no longer provide certain services, such as delivering a pending order.`,
        ],
      },
      {
        heading: "Cookies and Similar Technologies",
        blocks: [
          `Cookies are small text files that a website stores on your browser or device. We use the following types:`,
          {
            list: [
              `Essential cookies and local storage: needed for the Website to work, for example to remember the items in your cart and wishlist and to keep the checkout secure. These cannot be switched off.`,
              `Performance and analytics cookies: help us understand how visitors use the Website (for example, the most visited pages), using aggregated data.`,
              `Functionality cookies: remember your preferences so you do not need to re-enter them.`,
              `Third-party cookies: set by embedded services such as payment gateways or analytics tools, according to their own policies.`,
            ],
          },
          `Most browsers let you refuse or delete cookies through their settings. If you block essential cookies, parts of the Website, including the cart and checkout, may not work properly.`,
        ],
      },
      {
        heading: "How We Share Your Information",
        blocks: [
          `We do not sell, rent or trade your personal data. We share it only as described below, and only to the extent necessary:`,
          {
            list: [
              `Delivery and logistics partners: your name, phone number and delivery address, so that they can deliver your order.`,
              `Payment gateway and banking partners: the details needed to process your online payment, refund or reversal.`,
              `Technology and service providers: hosting, email and messaging, analytics, customer support and IT maintenance providers that process data on our behalf under confidentiality and data-protection obligations.`,
              `Partner farms and packing units: only the minimum order details (product, quantity and packing instructions), without your contact details, unless needed to resolve a quality claim.`,
              `Professional advisers: auditors, accountants and legal advisers, under duties of confidentiality.`,
              `Government and law enforcement: where required by law, court order or a lawful request, or to protect our rights, property or safety or those of our customers.`,
              `Business transfers: if we merge with, are acquired by, or sell assets to another business, your data may be transferred as part of that transaction, subject to this Policy or an equally protective one.`,
            ],
          },
        ],
      },
      {
        heading: "Payment Security",
        blocks: [
          `Online payments are handled by third-party payment gateways that are authorised by the Reserve Bank of India and follow the Payment Card Industry Data Security Standard (PCI-DSS). Your UPI payment is made in your own UPI app, are encrypted in transit and are not stored on our servers.`,
        ],
      },
      {
        heading: "Data Retention",
        blocks: [
          `We keep personal data only for as long as it is needed for the purposes for which it was collected or as required by law. In general:`,
          {
            list: [
              `Order, invoice and payment records are kept for up to 8 years, or as long as required by the Income-tax Act, GST laws and the Companies Act.`,
              `Customer support messages and claim records are kept for up to 3 years after the matter is closed.`,
              `Newsletter details are kept until you unsubscribe.`,
              `Website log and analytics data are kept for up to 24 months in identifiable form, after which they are deleted or anonymised.`,
            ],
          },
          `When data is no longer needed we delete it or anonymise it, unless we are legally required to retain it.`,
        ],
      },
      {
        heading: "How We Protect Your Information",
        blocks: [
          `We maintain reasonable security practices and procedures appropriate to the nature of the data we hold, including:`,
          {
            list: [
              `encryption of data in transit using HTTPS/TLS;`,
              `restricted access to personal data on a need-to-know basis, with confidentiality obligations for staff and service providers;`,
              `regular software updates and security monitoring of our systems;`,
              `secure storage of order and customer records and routine backups.`,
            ],
          },
          `No method of transmission over the internet or electronic storage is completely secure, so we cannot guarantee absolute security. Please keep your own devices and any communication from us safe, and tell us at once if you suspect misuse.`,
        ],
      },
      {
        heading: "Your Rights",
        blocks: [
          `Under the DPDP Act and other applicable laws you have the following rights regarding your personal data:`,
          {
            list: [
              `Right to access information: to receive a summary of the personal data we hold about you, the processing activities and the parties with whom it has been shared.`,
              `Right to correction and updating: to have inaccurate or incomplete data corrected or updated.`,
              `Right to erasure: to ask us to delete your personal data when it is no longer needed for the purpose it was collected, unless we are required to keep it by law.`,
              `Right to withdraw consent: to withdraw any consent you have given, including for marketing communications, at any time.`,
              `Right of grievance redressal: to have your complaint about our handling of your data heard and resolved by our Grievance Officer, and, if unresolved, to approach the Data Protection Board of India.`,
              `Right to nominate: to nominate another individual to exercise your rights in the event of your death or incapacity.`,
            ],
          },
          `To exercise any of these rights, email us at ${support}${c.phone ? ` or call ${c.phone}` : ""}. We may need to verify your identity before acting on your request, and we will respond within a reasonable period and in any event within the time prescribed by law.`,
        ],
      },
      {
        heading: "Marketing Communications and Opt-Out",
        blocks: [
          `We send promotional emails or messages only if you have subscribed or consented. Every marketing email contains an unsubscribe link, and you can also ask us to stop at any time by writing to ${support}. Service messages related to your order, such as confirmation, dispatch and delivery updates, will still be sent because they are necessary to fulfil your order.`,
        ],
      },
      {
        heading: "Children's Privacy",
        blocks: [
          `The Website is not directed at children under 18 years of age, and we do not knowingly collect their personal data without verifiable consent of a parent or lawful guardian. If you believe a child has given us personal data without such consent, please contact us and we will delete it.`,
        ],
      },
      {
        heading: "Transfer of Data Outside India",
        blocks: [
          `Some of our service providers, such as email, analytics or cloud hosting platforms, may store or process data on servers located outside India. Where this happens, we take reasonable steps to ensure that your data is handled with a level of protection consistent with this Policy and with applicable law, and we transfer data only to countries and parties permitted under the DPDP Act.`,
        ],
      },
      {
        heading: "Third-Party Websites",
        blocks: [
          `The Website may link to third-party sites, such as payment pages or social platforms. We are not responsible for their privacy practices or content. We encourage you to read the privacy policy of each site you visit.`,
        ],
      },
      {
        heading: "Personal Data Breach",
        blocks: [
          `If we become aware of a personal data breach that is likely to affect you, we will notify you and the Data Protection Board of India in the manner and within the time required by law, describing what happened, the data involved and the steps you can take to protect yourself.`,
        ],
      },
      {
        heading: "Grievance Officer",
        blocks: [
          `If you have any concern or complaint about how your personal data is handled, please contact our Grievance Officer:`,
          {
            list: [
              `Name: ${c.grievanceOfficer}, ${C}`,
              ...(c.address.full ? [`Address: ${c.address.full}`] : []),
              `Email: ${support}`,
              ...(c.phone ? [`Phone: ${c.phone}`] : []),
              `Hours: ${c.businessHours}`,
            ],
          },
          `We will acknowledge your complaint within 48 hours and aim to resolve it within 30 days.`,
        ],
      },
      {
        heading: "Changes to This Policy",
        blocks: [
          `We may update this Privacy Policy from time to time to reflect changes in our practices, technology or the law. The revised version will be posted on this page with an updated effective date. For significant changes we will take additional steps, such as a notice on the Website or an email, where appropriate. Please review this page regularly.`,
        ],
      },
      {
        heading: "Contact Us",
        blocks: [
          `For any question about this Privacy Policy or your personal data, contact:`,
          {
            list: [
              `${C} (${B})`,
              ...(c.address.full ? [c.address.full] : []),
              `Email: ${c.email}`,
              ...(c.phone ? [`Phone: ${c.phone}`] : []),
              `Website: ${c.url}`,
            ],
          },
        ],
      },
    ],
  };
};

export default getPrivacy;
