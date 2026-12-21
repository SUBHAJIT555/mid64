// Terms & Conditions. All brand/contact values come from src/config/site.js (.env).
// Block types: string = paragraph, { list: [...] } = bullet list,
// { sub: "text" } = small sub-heading, { note: "text" } = highlighted note.

const getTerms = (c) => {
  const B = c.brandName;
  const C = c.companyName;
  const support = c.supportEmail || c.email;

  return {
    title: "Terms & Conditions",
    intro: [
      `Welcome to ${B}. These Terms & Conditions ("Terms") form a legally binding agreement between you and ${C} ("${B}", "we", "us" or "our") and govern your access to and use of ${c.url} and any related pages, features and services (together, the "Website"), as well as every order you place with us for fruits, vegetables, rice, pulses and other agricultural products (the "Products").`,
      `Please read these Terms carefully together with our Privacy Policy and our Returns & Claims Policy, which are incorporated into these Terms by reference. By browsing the Website, creating an enquiry or placing an order, you confirm that you have read, understood and agreed to be bound by these Terms. If you do not agree, please do not use the Website.`,
      `This document is an electronic record in terms of the Information Technology Act, 2000 and the rules made under it, and does not require any physical or digital signature.`,
    ],
    meta: `Effective date: ${c.legalEffectiveDate}`,
    sections: [
      {
        heading: "Definitions",
        blocks: [
          "In these Terms, unless the context requires otherwise:",
          {
            list: [
              `"Website" means ${c.url} and all of its sub-pages, together with any mobile-friendly version of it.`,
              `"Products" means the organic fruits, vegetables, rice, pulses and any other goods listed for sale on the Website.`,
              `"Customer", "you" or "your" means any person who visits the Website, sends us an enquiry or places an order.`,
              `"Order" means a request made by you through the Website to purchase one or more Products, and "Order Confirmation" means our acknowledgement of that request by email, SMS, WhatsApp or phone.`,
              `"Delivery Partner" means the courier, logistics or local delivery service that we engage to deliver Products to you.`,
              `"Applicable Law" means all laws, rules and regulations in force in India from time to time, including the Consumer Protection Act, 2019, the Consumer Protection (E-Commerce) Rules, 2020, the Food Safety and Standards Act, 2006, the Legal Metrology Act, 2009, the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.`,
            ],
          },
        ],
      },
      {
        heading: "About the Seller",
        blocks: [
          `The Website is owned and operated by ${C}, an organic farming and agri-produce business engaged in growing, sourcing from partner farms, packing and selling fruits, vegetables, rice and pulses across India.`,
          {
            list: [
              `Trade / brand name: ${B}`,
              `Legal / company name: ${C}`,
              ...(c.address.full ? [`Registered and farm office address: ${c.address.full}`] : []),
              `Email: ${c.email}`,
              ...(c.phone ? [`Phone: ${c.phone} (${c.businessHours})`] : []),
              ...(c.gstNumber ? [`GST Identification Number (GSTIN): ${c.gstNumber}`] : []),
              ...(c.fssaiLicense ? [`FSSAI License / Registration No.: ${c.fssaiLicense}`] : []),
            ],
          },
        ],
      },
      {
        heading: "Eligibility and Use of the Website",
        blocks: [
          `You may use the Website and place Orders only if you are at least 18 years of age and are competent to enter into a binding contract under the Indian Contract Act, 1872. If you are under 18, you may use the Website only under the supervision of a parent or legal guardian, who will be responsible for any Order placed.`,
          `You agree to provide accurate, current and complete information when placing an Order or contacting us, including your name, delivery address, PIN code, phone number and email address. We are not responsible for failed or delayed deliveries caused by incorrect or incomplete details supplied by you.`,
          `The Website is intended for personal, non-commercial use unless you have separately agreed with us in writing to a bulk or wholesale arrangement.`,
        ],
      },
      {
        heading: "Products, Descriptions and Natural Variation",
        blocks: [
          `We take care to describe our Products, pack sizes, origin and certifications as accurately as possible. However, because our Products are natural, farm-grown agricultural produce, you should understand and accept the following:`,
          {
            list: [
              `Natural variation: size, shape, colour, ripeness, taste, aroma and texture of fruits and vegetables vary from harvest to harvest and even from piece to piece. Such variation is a normal characteristic of organic produce and is not a defect.`,
              `Images: Product photographs are for illustration only. The Product delivered may look slightly different from the image shown.`,
              `Seasonality and availability: many fruits and vegetables are seasonal. Availability, variety and pack contents may change without notice, and we may offer a comparable alternative or cancel the affected item and refund you.`,
              `Weights and quantities: stated weights (for example "5 kg") are net weights at the time of packing. Fresh produce may lose a small amount of moisture in transit, which is natural and is not treated as short weight.`,
              `Organic claims: our Products are grown following organic farming practices without synthetic pesticides or chemical fertilisers. Where a Product carries a certification mark, it is shown on the Product page or packaging. We do not claim that any Product is free from naturally occurring substances, soil particles or insects that are inherent to farm produce; please wash all produce thoroughly before use.`,
              `Best-before and shelf life: shelf life indicated on the Product page is an estimate under recommended storage conditions.`,
            ],
          },
        ],
      },
      {
        heading: "Pricing and Taxes",
        blocks: [
          `All prices on the Website are shown in Indian Rupees (INR, ₹) and are the maximum retail price or a price lower than it, unless stated otherwise. Where a Product shows a struck-through price, the lower amount is the price you pay.`,
          `Prices are inclusive of applicable taxes. Most unprocessed and unbranded agricultural produce attracts nil GST; where GST or any other tax applies to a Product by law, it is included in the displayed price or shown separately at checkout. Delivery charges, if any, are shown separately before you place your Order.`,
          `We may change prices, run discounts or withdraw offers at any time without prior notice. A change in price will not affect Orders that we have already confirmed.`,
          `Despite our efforts, an item may occasionally be listed at an incorrect price because of a typographical or technical error. If we discover such an error after you place an Order, we may, at our option, contact you to confirm the correct price or cancel the Order and refund any amount paid in full.`,
        ],
      },
      {
        heading: "Placing and Accepting Orders",
        blocks: [
          `When you place an Order you make an offer to buy the selected Products. Your Order is not accepted, and no contract is formed, until we send you an Order Confirmation. We may decline or cancel any Order, in whole or in part, for reasons including but not limited to:`,
          {
            list: [
              `the Product is out of stock, not in season or has failed our quality check;`,
              `your delivery PIN code is not serviceable or the Product cannot be safely delivered there within its shelf life;`,
              `we are unable to verify your details or suspect fraud, abuse or a payment irregularity;`,
              `the Order quantity appears to be for resale without prior agreement;`,
              `there is a pricing or description error as described above.`,
            ],
          },
          `We may contact you by phone, SMS, WhatsApp or email to confirm your Order, address or delivery slot. Please keep your phone reachable after placing an Order.`,
        ],
      },
      {
        heading: "Payments",
        blocks: [
          `All Orders are paid in advance online by UPI (such as Google Pay, PhonePe, Paytm and BHIM), processed through our third-party payment gateway partner. We do not offer Cash on Delivery.`,
          `Online payments are processed by RBI-authorised payment aggregators. We do not store your UPI PIN or any bank credentials on our servers. Your use of a payment gateway is also subject to that provider's own terms and privacy policy.`,
          `If money is debited from your account but your Order is not confirmed because of a technical failure, the amount is normally reversed automatically to the original payment source within 5 to 7 working days. If you do not receive it within that time, write to us at ${support} with your transaction reference and we will help you trace it.`,
          `You agree to use only payment instruments that you are lawfully entitled to use. We reserve the right to cancel any Order where a payment is declined, charged back or reported as unauthorised.`,
        ],
      },
      {
        heading: "Delivery and Shipping",
        blocks: [
          `We deliver across India to serviceable PIN codes. Whether we can deliver to your location is confirmed during checkout or by our team after you place your Order.`,
          {
            list: [
              `Delivery charges: delivery is free on Orders with a value of ₹999 and above. A flat delivery charge of ₹50 applies to Orders below ₹999. The applicable charge is shown in your cart and at checkout before you pay.`,
              `Dispatch time: fresh produce is generally harvested and packed to order and dispatched within 24 hours of Order Confirmation. Dry goods such as rice and pulses are dispatched from stock, usually within 1 to 2 working days.`,
              `Delivery time: delivery usually takes 2 to 5 days depending on your city and the Delivery Partner. These are estimates, not guarantees, and may be longer for remote locations, during peak seasons, festivals, strikes, adverse weather or other events beyond our control.`,
              `Delivery attempts: our Delivery Partner will normally make up to two attempts. If delivery fails because you are unavailable, your phone is unreachable or the address is wrong, we may cancel the Order. For perishable items we may not be able to refund the full value if the Product has already become unfit; please see our Returns & Claims Policy.`,
              `Risk and ownership: risk of loss or damage passes to you on delivery. Ownership of the Products passes to you when we receive full payment.`,
            ],
          },
          `Please check the package in the presence of the delivery executive where possible. If the outer packaging is visibly damaged, tampered with or wet, you may refuse the delivery or accept it and photograph it immediately and report it to us within the time allowed in our Returns & Claims Policy.`,
        ],
      },
      {
        heading: "Perishable Goods, Storage and Safe Consumption",
        blocks: [
          `Fresh fruits and vegetables are perishable. To get the best quality and for your own safety, please:`,
          {
            list: [
              `unpack and inspect your order as soon as it is delivered;`,
              `store each item as recommended on the Product page or label (for example, refrigerate leafy vegetables and ripen mangoes at room temperature);`,
              `wash all fruits, vegetables, rice and pulses thoroughly before cooking or eating;`,
              `consume fresh produce within its stated shelf life and discard anything that shows signs of spoilage.`,
            ],
          },
          `Once a Product has been delivered, responsibility for its storage and handling rests with you.`,
        ],
      },
      {
        heading: "Allergies and Health Information",
        blocks: [
          `Our Products are agricultural produce handled and packed in facilities that may also handle other crops, including nuts, cereals and legumes. Although we follow hygienic handling practices, we cannot guarantee that any Product is free from traces of allergens. If you have a food allergy or a medical condition, please read the Product information and consult a medical professional before consumption.`,
          `Information on the Website about nutrition, taste or health benefits is general in nature and is not medical advice or a substitute for it.`,
        ],
      },
      {
        heading: "Cancellations, Returns and Refunds",
        blocks: [
          `You may request cancellation of an Order before it has been dispatched by contacting us at ${support}${c.phone ? ` or ${c.phone}` : ""}. Once an Order has been dispatched it cannot be cancelled, but you may be entitled to a replacement or refund under our Returns & Claims Policy if the Products are damaged, spoiled, incorrect or short in quantity.`,
          `Because our Products are perishable, we do not accept returns on the ground of change of mind. Our full policy, including the 3-day reporting window, evidence required and refund timelines, is set out in the Returns & Claims Policy, which forms part of these Terms.`,
        ],
      },
      {
        heading: "Intellectual Property",
        blocks: [
          `All content on the Website, including the ${B} name and logo, text, graphics, photographs, product descriptions, designs, layout and software, is owned by or licensed to ${C} and is protected under the Copyright Act, 1957, the Trade Marks Act, 1999 and other applicable laws.`,
          `You may view and print pages of the Website for your personal, non-commercial use only. You must not copy, reproduce, modify, distribute, scrape, republish or commercially exploit any part of the Website without our prior written permission.`,
        ],
      },
      {
        heading: "Acceptable Use",
        blocks: [
          "You agree not to:",
          {
            list: [
              `use the Website for any unlawful, fraudulent or harmful purpose;`,
              `place false, speculative or abusive Orders, or misuse offers, discounts or the refund process;`,
              `attempt to gain unauthorised access to the Website, our servers or other users' data, or introduce viruses or malicious code;`,
              `use bots, crawlers or automated tools to extract data or overload the Website;`,
              `impersonate any person or misrepresent your affiliation with any person or entity;`,
              `post or transmit content that is defamatory, obscene, discriminatory, infringing or otherwise objectionable.`,
            ],
          },
          `We may suspend or block access to the Website, and cancel Orders, if we believe you have breached these Terms.`,
        ],
      },
      {
        heading: "Reviews, Feedback and Messages You Send Us",
        blocks: [
          `If you submit a review, testimonial, comment or message to us, you confirm that it is truthful, is based on your own experience and does not infringe anyone's rights. You grant ${C} a non-exclusive, royalty-free, worldwide licence to use, display and reproduce that content on the Website and in our marketing, with or without your name, unless you ask us in writing not to. We may remove any content at our discretion.`,
        ],
      },
      {
        heading: "Third-Party Links and Services",
        blocks: [
          `The Website may contain links to third-party websites, payment gateways, delivery tracking pages or social platforms. These are provided for convenience only. We do not control and are not responsible for the content, policies or practices of those third parties, and your use of them is at your own risk and subject to their own terms.`,
        ],
      },
      {
        heading: "Disclaimer of Warranties",
        blocks: [
          `The Website and its content are provided on an "as is" and "as available" basis. To the fullest extent permitted by Applicable Law, we make no warranty that the Website will be uninterrupted, timely, secure or error-free, or that any information on it is complete or current.`,
          `Nothing in these Terms excludes or limits any right you have as a consumer under the Consumer Protection Act, 2019 or any other law that cannot lawfully be excluded.`,
        ],
      },
      {
        heading: "Limitation of Liability",
        blocks: [
          `To the maximum extent permitted by Applicable Law, ${C}, its directors, employees, partner farmers and service providers will not be liable for any indirect, incidental, special, consequential or punitive loss, or for loss of profit, goodwill or data, arising out of your use of the Website or the Products.`,
          `Our total liability to you for any claim arising out of or in connection with an Order will not exceed the amount you actually paid to us for the Products that are the subject of that claim.`,
          `We are not liable for any delay or failure in performance caused by events outside our reasonable control as described under "Force Majeure" below.`,
        ],
      },
      {
        heading: "Indemnity",
        blocks: [
          `You agree to indemnify and hold harmless ${C}, its directors, employees, farmers, agents and partners from any claim, loss, damage, liability or expense (including reasonable legal fees) arising from your breach of these Terms, your misuse of the Website or your violation of any law or the rights of any third party.`,
        ],
      },
      {
        heading: "Force Majeure",
        blocks: [
          `We will not be liable for any failure or delay in performing our obligations where it results from an event beyond our reasonable control, including natural disasters, floods, drought, unseasonal rain, crop failure, pest outbreaks, epidemics, government orders or restrictions, strikes, transport disruptions, power or internet failures, fire, war, or civil unrest. In such cases we may extend delivery times, substitute Products or cancel the affected Order and refund any amount paid.`,
        ],
      },
      {
        heading: "Privacy and Data Protection",
        blocks: [
          `Your personal information is collected, used and protected in accordance with our Privacy Policy. By using the Website you consent to the collection and use of your information as described there.`,
        ],
      },
      {
        heading: "Governing Law and Dispute Resolution",
        blocks: [
          `These Terms and any dispute arising from them or from your use of the Website or purchase of Products are governed by the laws of India.`,
          `We encourage you to first contact us so that we can resolve any concern amicably. If a dispute is not resolved through our grievance process, it will be subject to the exclusive jurisdiction of the competent courts at ${c.jurisdiction}, without prejudice to your right as a consumer to approach the Consumer Disputes Redressal Commission having jurisdiction under the Consumer Protection Act, 2019, or to seek assistance from the National Consumer Helpline (toll-free 1915) or through the e-Daakhil portal.`,
        ],
      },
      {
        heading: "Grievance Redressal",
        blocks: [
          `In accordance with the Information Technology Act, 2000 and the Consumer Protection (E-Commerce) Rules, 2020, the name and contact details of our Grievance Officer are given below:`,
          {
            list: [
              `Grievance Officer: ${c.grievanceOfficer}, ${C}`,
              ...(c.address.full ? [`Address: ${c.address.full}`] : []),
              `Email: ${support}`,
              ...(c.phone ? [`Phone: ${c.phone}`] : []),
              `Working hours: ${c.businessHours}`,
            ],
          },
          `We will acknowledge your complaint within 48 hours of receiving it and aim to resolve it within one month of the date of receipt.`,
        ],
      },
      {
        heading: "Changes to These Terms",
        blocks: [
          `We may revise these Terms from time to time to reflect changes in our business, the law or our practices. The updated version will be posted on this page with a revised effective date. Changes apply to Orders placed after the effective date. Your continued use of the Website after the update means you accept the revised Terms, so please review this page periodically.`,
        ],
      },
      {
        heading: "General Provisions",
        blocks: [
          {
            list: [
              `Severability: if any provision of these Terms is held to be invalid or unenforceable, the remaining provisions continue in full force.`,
              `No waiver: our failure to enforce any right or provision is not a waiver of that right or provision.`,
              `Entire agreement: these Terms, together with the Privacy Policy and the Returns & Claims Policy, are the entire agreement between you and ${C} regarding the Website and Orders.`,
              `Assignment: you may not transfer your rights or obligations under these Terms without our written consent. We may assign ours to a successor or group company.`,
              `Language: these Terms are drafted in English. Any translation is for convenience, and the English version prevails.`,
            ],
          },
        ],
      },
      {
        heading: "Contact Us",
        blocks: [
          `If you have any question about these Terms, please contact us:`,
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

export default getTerms;
