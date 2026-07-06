import { COMPANY_INFO } from "@/lib/constants";

export const TALLY_FORM_URL = "https://tally.so/r/kdxW1e";

export const QUICK_REPLY_TEMPLATES = [
  {
    id: "status_cta",
    label: "WhatsApp status / bio CTA",
    text: `Interested in IT career counselling? Fill this 60-second form and we will contact you on WhatsApp within 24 hours: ${TALLY_FORM_URL}\n\nNDM SK Technology Pvt. Ltd. | ${COMPANY_INFO.contactWhatsApp}`,
  },
  {
    id: "fee_gst",
    label: "Fees + GST reply",
    text: `Course fees start from ₹55,000 + 18% GST (GST charged separately). Placement support as per company terms. Free counselling call available — shall I share batch details?`,
  },
  {
    id: "placement",
    label: "Placement guarantee",
    text: `The program includes placement support/guarantee as per company terms. I can connect you with our counsellor for exact eligibility and process. Would you like a call today or tomorrow?`,
  },
  {
    id: "counselling",
    label: "Book counselling call",
    text: `We offer a free career counselling call to help you choose the right IT course. What time works for you today or tomorrow? Morning or evening?`,
  },
  {
    id: "online_class",
    label: "Online / virtual classes",
    text: `All our training is live online with practical projects and mentor support. You can join from anywhere in India. Would you like the syllabus for your preferred course?`,
  },
  {
    id: "need_time",
    label: "Need time to decide",
    text: `No problem — take your time. I can share course details and fees on WhatsApp so you can discuss with family. Which course are you considering?`,
  },
] as const;

export const INSTAGRAM_BIO_CTA =
  `Free IT career counselling | NDM SK Technology | Fill form: ${TALLY_FORM_URL}`;
