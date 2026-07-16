import { COURSE_CATALOG, TARGET_LOCATIONS } from "@/lib/constants";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
] as const;

export const CITIES_BY_STATE: Record<string, string[]> = {
  Maharashtra: [
    "Mumbai",
    "Navi Mumbai",
    "Kharghar",
    "Panvel",
    "Thane",
    "Pune",
    "Nashik",
    "Nagpur",
    "Aurangabad",
    "Kolhapur",
  ],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"],
  Delhi: ["New Delhi", "Delhi"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubli"],
  Telangana: ["Hyderabad", "Warangal", "Karimnagar"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Ghaziabad", "Kanpur", "Varanasi", "Agra"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Ernakulam"],
  Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Rohtak"],
  Bihar: ["Patna", "Gaya", "Muzaffarpur"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad"],
  Assam: ["Guwahati", "Dibrugarh"],
  Chhattisgarh: ["Raipur", "Bhilai"],
  Goa: ["Panaji", "Margao"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur"],
};

export const STUDENT_TYPES = [
  "Fresher",
  "College Student",
  "Working Professional",
  "Job Seeker",
  "Career Switcher",
  "Intern / Trainee",
] as const;

export const QUALIFICATIONS = [
  "12th Pass",
  "Diploma",
  "BCA",
  "MCA",
  "B.Tech",
  "M.Tech",
  "Graduate",
  "Post Graduate",
  "Other",
] as const;

export const COURSE_OPTIONS = COURSE_CATALOG.map((c) => c.name);

export function getCitiesForState(state: string): string[] {
  if (!state) return [...TARGET_LOCATIONS];
  return CITIES_BY_STATE[state] || [...TARGET_LOCATIONS];
}

export const TALLY_FIELD_SETUP = [
  { field: "Full Name", type: "Short text", required: true },
  { field: "WhatsApp / Phone", type: "Phone", required: true },
  { field: "Email", type: "Email", required: false },
  { field: "State", type: "Dropdown", options: [...INDIAN_STATES] },
  { field: "City", type: "Dropdown", options: "Use cities from form-options or allow text" },
  { field: "Qualification", type: "Dropdown", options: [...QUALIFICATIONS] },
  { field: "Student Type", type: "Dropdown", options: [...STUDENT_TYPES] },
  { field: "Course Interest", type: "Dropdown", options: COURSE_OPTIONS },
] as const;
