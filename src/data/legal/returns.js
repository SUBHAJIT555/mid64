// Returns, Refunds & Claims Policy. All brand/contact values come from src/config/site.js (.env).

const getReturns = (c) => {
  const B = c.brandName;
  const C = c.companyName;
  const support = c.supportEmail || c.email;

  return {
    title: "Returns, Refunds & Claims Policy",
    intro: [
      `At ${B} we grow and pack our fruits, vegetables, rice and pulses with care and we want every order to reach you fresh and exactly as described. Because our Products are natural and many of them are perishable, the usual "return anything within 30 days" rules do not suit fresh food. This policy explains clearly when you can raise a claim, how to do it, what evidence we need and how we will put things right through a replacement or a refund.`,
      `This policy is part of our Terms & Conditions and is written to comply with the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020. Nothing in it limits your statutory rights as a consumer.`,
    ],
    meta: `Effective date: ${c.legalEffectiveDate}`,
    sections: [
      {
        heading: "Our Quality Promise",
        blocks: [
          `Every Product is checked before it is packed. If something reaches you damaged, spoiled, wrong, short in quantity or clearly not as described, we will make it right with a free replacement or a refund, as set out below, without any argument, provided that you report it on time and share the required evidence.`,
        ],
      },
      {
        heading: "Quick Summary",
        blocks: [
          {
            list: [
              `Report any problem within 3 days (72 hours) of delivery. For fresh produce, we strongly recommend reporting on the same day.`,
              `Send us your order number and clear photos or a short video of the Products and the packaging.`,
              `We review every claim within 2 working days.`,
              `You get a replacement or a refund, whichever you prefer, subject to stock and the claim being approved.`,
              `Refunds for online payments go back to your original payment source in 5 to 7 working days after approval.`,
            ],
          },
        ],
      },
      {
        heading: "Check Your Order on Delivery",
        blocks: [
          `Please open and inspect your order as soon as it is delivered, preferably in front of the delivery executive:`,
          {
            list: [
              `Check that the outer box or bag is sealed and not torn, crushed, wet or tampered with.`,
              `Check that all items you ordered are present, in the right quantity and pack size.`,
              `Check the freshness of fruits and vegetables and that rice and pulses packs are sealed and free of moisture, insects or foul smell.`,
              `If the package is badly damaged or tampered with, you may refuse to accept it. Otherwise, take photos of the damaged package immediately, before opening it further, and contact us.`,
            ],
          },
        ],
      },
      {
        heading: "Situations in Which You Can Raise a Claim",
        blocks: [
          `You may raise a claim if, on delivery:`,
          {
            list: [
              `Damaged: fruits, vegetables or packs are crushed, broken, leaking or damaged in transit.`,
              `Spoiled or not fresh: produce is rotten, mouldy, overripe beyond what is normal for the variety, or has gone bad before the shelf life stated on the Product page.`,
              `Wrong item: you receive a Product, variety or pack size that you did not order.`,
              `Missing item: one or more items shown on your invoice or Order Confirmation are not in the package.`,
              `Short quantity or weight: the net weight is noticeably less than stated, beyond natural moisture loss of up to about 2 to 3 percent for fresh produce.`,
              `Quality problem with dry goods: rice or pulses are infested with insects, contain visible foreign matter beyond the usual, have a rancid or musty smell, or are past their best-before date.`,
              `Not as described: the Product is materially different from its description, such as a different variety or origin.`,
              `Lost or undelivered: your order was marked delivered but you did not receive it, or it has not arrived and has been lost in transit.`,
            ],
          },
        ],
      },
      {
        heading: "Situations That Are Not Eligible",
        blocks: [
          `Because we sell perishable food, we are unable to accept claims in the following cases:`,
          {
            list: [
              `Change of mind, or you simply no longer need the Product, or you ordered the wrong variety or quantity yourself.`,
              `Natural variation in size, shape, colour, surface marks, ripeness or taste that is normal for organic produce, such as small blemishes, uneven colouring, or tiny insect marks on organic leafy vegetables.`,
              `Differences in taste preference, for example, a mango being sweeter or tangier than you expected.`,
              `Damage or spoilage caused after delivery by improper storage, handling or delay in refrigeration or use.`,
              `Claims reported after the 3-day window, except for hidden defects that could not reasonably have been noticed earlier, such as an infestation inside a sealed rice or pulses pack, which will be considered case by case.`,
              `Products that have been mostly consumed, cooked, washed and stored for long periods, or tampered with by you.`,
              `Failed delivery because of an incorrect or incomplete address, an unreachable phone number, or your refusal to accept the order without a valid reason, where perishable goods have already deteriorated.`,
              `Claims without supporting photos or video where the problem is visible and can be evidenced.`,
            ],
          },
        ],
      },
      {
        heading: "How to Raise a Claim",
        blocks: [
          { sub: "Step 1: Contact us within 3 days" },
          `Reach us through any of the following within 3 days (72 hours) of delivery:`,
          {
            list: [
              `Email: ${support}`,
              ...(c.phone ? [`Phone / WhatsApp: ${c.phone} (${c.businessHours})`] : []),
              `Contact form: ${c.url}/contact (choose "Order & Delivery Support")`,
            ],
          },
          { sub: "Step 2: Share the details" },
          {
            list: [
              `Your name, phone number and order number (or the email address used for the order).`,
              `The name of each affected Product and the quantity affected.`,
              `A short description of the problem.`,
              `Clear photos, or a short video, showing the affected Products, the packaging, the pack label and the delivery slip or invoice. An unboxing video is helpful but not compulsory.`,
            ],
          },
          { sub: "Step 3: We review your claim" },
          `Our team will check your claim, usually within 2 working days. We may contact you for further information, or in some cases ask for the damaged items to be kept for collection by our Delivery Partner. Please do not discard the Products until we confirm.`,
          { sub: "Step 4: Resolution" },
          `Once the claim is approved, we will offer you a replacement, refund or store credit as explained below.`,
        ],
      },
      {
        heading: "Resolution Options",
        blocks: [
          `Depending on the nature of the problem, availability and your preference, we will resolve an approved claim in one of the following ways:`,
          {
            list: [
              `Free replacement: we send a replacement for the affected item(s) at no extra cost, including delivery. For fresh produce, replacements are subject to current harvest and stock.`,
              `Refund: we refund the price of the affected item(s) in full, or the entire Order value if the whole Order is affected. Delivery charges paid are also refunded where the Order was wrongly delivered or entirely unusable because of our error.`,
              `Partial refund: where only a part of an item is affected, for example, a few pieces in a box, we may refund a proportionate amount.`,
              `Store credit: if you prefer, we can issue credit equal to the claim amount for use on your next order.`,
            ],
          },
          `If a replacement is not possible because the Product is out of stock or out of season, we will offer a refund or store credit instead.`,
        ],
      },
      {
        heading: "Refund Method and Timelines",
        blocks: [
          {
            list: [
              `UPI orders: refunded to the original payment source. After approval, the refund is initiated within 2 working days and normally reflects in your account in 5 to 7 working days, depending on your bank or payment provider.`,
              `Store credit: added to your account or sent as a coupon code immediately after approval.`,
            ],
          },
          `We will email or message you when the refund is initiated. If you have not received it within the time stated, please share your order number with us and we will trace it with our payment partner.`,
        ],
      },
      {
        heading: "Replacement Process and Delivery",
        blocks: [
          `Approved replacements are normally dispatched within 1 to 3 working days, depending on the harvest and stock of the Product. They are delivered free of charge, and you will receive a new tracking update. In some cases, we may ask you to hand back the damaged Products to our Delivery Partner at the time of replacement delivery.`,
        ],
      },
      {
        heading: "Cancellation of Orders",
        blocks: [
          {
            list: [
              `By you before dispatch: you may cancel an Order at no charge before it is dispatched by emailing or calling us with your order number. A prepaid Order will be refunded in full within 5 to 7 working days.`,
              `By you after dispatch: an Order cannot be cancelled once it has been dispatched. You may, however, refuse delivery. Where a perishable Order is refused without a valid reason, we may be unable to refund the full value and may deduct the shipping charges.`,
              `By us: we may cancel an Order for reasons such as stock or quality issues, non-serviceable address, payment failure or suspected fraud. In that case we will inform you and refund any amount paid in full.`,
            ],
          },
        ],
      },
      {
        heading: "Failed Payments and Duplicate Charges",
        blocks: [
          `If your online payment fails but money is debited, it is usually reversed automatically to the source account within 5 to 7 working days. If you were charged twice for the same order, write to us with the transaction details and we will refund the duplicate amount after verification.`,
        ],
      },
      {
        heading: "Lost, Delayed or Undelivered Orders",
        blocks: [
          `If your order is marked delivered but you did not receive it, or it is significantly delayed, please contact us within 3 days of the status or expected date. We will investigate with our Delivery Partner. If it is confirmed that the order is lost or cannot be delivered, we will send a replacement or refund the amount paid in full. We are not responsible for delays caused by events beyond our control, such as extreme weather, strikes or restrictions, but we will always try to keep you informed.`,
        ],
      },
      {
        heading: "Bulk, Wholesale and Business Orders",
        blocks: [
          `Orders placed under a separate bulk, wholesale or contract-supply arrangement are governed by the written terms agreed with us. Where no such terms exist, this policy applies, and claims on bulk orders must be raised within 24 hours of delivery with photos, batch details and weight slips.`,
        ],
      },
      {
        heading: "Misuse of the Claims Process",
        blocks: [
          `We handle claims in good faith and trust our customers. However, we reserve the right to decline claims that are false, exaggerated or repeated without evidence, or that show a pattern of misuse. We may also refuse future orders from customers who misuse this policy, without affecting any rights available to them under law.`,
        ],
      },
      {
        heading: "Escalation and Grievance Redressal",
        blocks: [
          `If you are not satisfied with how your claim has been handled, you can escalate it to our Grievance Officer:`,
          {
            list: [
              `Grievance Officer: ${c.grievanceOfficer}, ${C}`,
              `Email: ${support}`,
              ...(c.phone ? [`Phone: ${c.phone}`] : []),
              ...(c.address.full ? [`Address: ${c.address.full}`] : []),
            ],
          },
          `We will acknowledge your complaint within 48 hours and aim to resolve it within one month. You also have the right to approach the National Consumer Helpline (toll-free 1915, or online at consumerhelpline.gov.in) or the Consumer Disputes Redressal Commission under the Consumer Protection Act, 2019.`,
        ],
      },
      {
        heading: "Changes to This Policy",
        blocks: [
          `We may update this policy from time to time. The version published on this page, with its effective date, applies to Orders placed after that date.`,
        ],
      },
      {
        heading: "Contact Us",
        blocks: [
          `For any help with an order, return or claim, we are here for you:`,
          {
            list: [
              `${C} (${B})`,
              ...(c.address.full ? [c.address.full] : []),
              `Email: ${c.email}`,
              ...(c.phone ? [`Phone: ${c.phone} (${c.businessHours})`] : []),
            ],
          },
        ],
      },
    ],
  };
};

export default getReturns;
