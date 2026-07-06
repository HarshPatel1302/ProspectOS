export const TARGET_LOCATIONS = [
  "Mumbai",
  "Navi Mumbai",
  "Kharghar",
  "Panvel",
  "Thane",
  "Pune",
  "Bhopal",
] as const;

export const COMPANY_INFO = {
  name: "NDM SK Technology Pvt. Ltd.",
  phone: "97701 22064",
  gstNote: "GST excluded 18%",
  placementNote: "100% placement guarantee as per company terms",
  contactWhatsApp: "9770122064",
} as const;

export const COURSE_CATALOG = [
  {
    name: "Data Science / Data Analyst",
    fee: 60000,
    duration: "4 months",
    description:
      "Job-oriented data analytics with Python, SQL, Excel, dashboards, and live projects. Placement support included.",
  },
  {
    name: "Full Stack Development",
    fee: 55000,
    duration: "4 to 6 months",
    description:
      "Frontend and backend web development with practical projects and placement support.",
  },
  {
    name: "Artificial Intelligence / AI",
    fee: 70000,
    duration: "6 months",
    description:
      "AI/ML foundations with Python, practical projects, and career support.",
  },
  {
    name: "Cloud Computing & AWS",
    fee: 70000,
    duration: "8 months",
    description:
      "Cloud infrastructure, AWS services, DevOps basics, and deployment projects.",
  },
  {
    name: "Windows",
    fee: 60000,
    duration: "2.5 months",
    description:
      "Windows administration and IT support fundamentals for beginners.",
  },
  {
    name: "Network Security",
    fee: 79000,
    duration: "5 months",
    description:
      "Networking, firewalls, security fundamentals with hands-on labs.",
  },
  {
    name: "Cyber Security",
    fee: 85000,
    duration: "8 to 10 months",
    description:
      "Ethical hacking, SOC basics, security operations, and advanced practical training.",
  },
] as const;

export const PIPELINE_STAGES = [
  "New",
  "Enriched",
  "Scored",
  "EmailDrafted",
  "Contacted",
  "FollowUp1",
  "FollowUp2",
  "Interested",
  "CallBooked",
  "Converted",
  "NotInterested",
  "NotFit",
  "DNC",
] as const;

export const SEARCH_EXAMPLES = [
  "Find 50 freshers in Kharghar looking for web developer internships",
  "Find 100 BCA/MCA students in Mumbai looking for IT jobs",
  "Find final-year engineering students in Navi Mumbai interested in AI or Data Science",
  "Find people in Mumbai posting about job search, internship, fresher jobs, resume, coding, Python, AWS, cyber security",
  "Find colleges, training groups, student communities, and LinkedIn profiles around Mumbai for full stack course leads",
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/search", label: "Search", icon: "Search" },
  { href: "/leads", label: "Leads", icon: "Users" },
  { href: "/lists", label: "Lists", icon: "List" },
  { href: "/campaigns", label: "Campaigns", icon: "Megaphone" },
  { href: "/follow-ups", label: "Follow-ups", icon: "CalendarClock" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;
