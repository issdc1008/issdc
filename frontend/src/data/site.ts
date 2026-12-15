/**
 * Shared public-site types and institutional constants.
 *
 * Mission, event, document, publication, announcement and learning-path
 * records are served by the backend from the content database.
 */

export type MissionCategory =
  | "Lunar"
  | "Planetary"
  | "Astronomy"
  | "Solar"
  | "Earth & Climate"
  | "Technology";

export interface Mission {
  slug: string;
  name: string;
  shortName: string;
  category: MissionCategory;
  status: "Archive active" | "Mission completed" | "Data available";
  launch: string;
  launchVehicle: string;
  summary: string;
  overview: string;
  objectives: string[];
  payloads: string[];
  facts: { label: string; value: string }[];
  image: string;
  imageAlt: string;
  dataUrl: string;
  dataLabel: string;
  officialUrl: string;
  featured?: boolean;
}

export const OFFICIAL = {
  issdc: "https://www.issdc.gov.in/",
  isro: "https://www.isro.gov.in/",
  istrac: "https://www.istrac.gov.in/",
  india: "https://www.india.gov.in/",
  about: "https://www.issdc.gov.in/about.html",
  contact: "https://www.issdc.gov.in/contactus.html",
  isda: "https://www.issdc.gov.in/isda.html",
  sitemap: "https://www.issdc.gov.in/sitemap.html",
  pradan: "https://pradan.issdc.gov.in/",
  pradanAl1: "https://pradan1.issdc.gov.in/al1",
  pradanCh2: "https://pradan.issdc.gov.in/ch2",
  pradanCh3: "https://pradan.issdc.gov.in/ch3",
  pradanAs1: "https://pradan.issdc.gov.in/as1",
  pradanXpo: "https://pradan1.issdc.gov.in/x01",
  chBrowse: "https://webapps.issdc.gov.in/CHBrowse/index.jsp",
  momBrowse: "https://mrbrowse.issdc.gov.in/MOMLTA/",
  apps: "https://apps.issdc.gov.in/apps/auth/login.jsp",
  astroViewer: "https://webapps.issdc.gov.in/astroviewer/jsp/UserInput.jsp",
  xpps: "https://xpps.issdc.gov.in",
  xpoviewer: "https://webapps.issdc.gov.in/XPoViewer",
};

export const MISSION_CATEGORIES: ("All" | MissionCategory)[] = [
  "All",
  "Lunar",
  "Planetary",
  "Astronomy",
  "Solar",
  "Earth & Climate",
  "Technology",
];

export const HERO_SLIDES = [
  {
    missionSlug: "aditya-l1",
    kicker: "Solar observatory · L1 halo orbit",
    title: "A continuous eye on the Sun",
    description:
      "Aditya-L1 observes the photosphere, chromosphere and the Sun's outer layers from the Sun–Earth L1 point.",
    image: "/issdc/images/Aditya/aditya_payload.jpg",
    imageAlt: "Aditya-L1 spacecraft",
  },
  {
    missionSlug: "astrosat",
    kicker: "Multi-wavelength astronomy",
    title: "One satellite, many windows on the universe",
    description:
      "AstroSat enables simultaneous X-ray and ultraviolet observations of celestial sources.",
    image: "/issdc/images/home/home_As1_slide.jpg",
    imageAlt: "AstroSat observatory",
  },
  {
    missionSlug: "chandrayaan-1",
    kicker: "India's first lunar mission",
    title: "Mapping the Moon, element by element",
    description:
      "Chandrayaan-1 carried out chemical, mineralogical and photo-geologic mapping of the lunar surface.",
    image: "/issdc/images/ch1/front_Ch1_slide2.jpg",
    imageAlt: "Chandrayaan-1 lunar imagery",
  },
  {
    missionSlug: "mars-orbiter-mission",
    kicker: "India's first interplanetary mission",
    title: "To Mars, in the very first attempt",
    description:
      "Mangalyaan entered Martian orbit on 24 September 2014 and studied the planet's surface and atmosphere.",
    image: "/issdc/images/home/home_mars_slide.jpg",
    imageAlt: "Mars and the Mars Orbiter Mission",
  },
];

export const PILLARS = [
  {
    key: "ingest",
    title: "Ingest",
    description: "Acquire payload and ancillary data from Indian space science missions.",
  },
  {
    key: "process",
    title: "Process",
    description: "Convert raw instrument data into calibrated, analysis-ready products.",
  },
  {
    key: "archive",
    title: "Archive",
    description: "Preserve data, documentation and software using PDS/IPDA standards.",
  },
  {
    key: "disseminate",
    title: "Disseminate",
    description: "Serve the science community and public through PRADAN, ISDA and mission portals.",
  },
];

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  date: string;
  category: "Data release" | "Portal update" | "Mission" | "Preview";
  href: string;
  source: string;
}

export interface SiteEvent {
  id: string;
  title: string;
  summary: string;
  date: string;
  category: "Data release" | "Announcement";
  source: string;
  url: string;
}

/**
 * Verified official ISSDC announcements, reproduced with their posting dates
 * and source links from https://www.issdc.gov.in/ and its announcement archive.
 */
export interface ArchiveDocument {
  id: string;
  title: string;
  type: "Mission brochure" | "Payload handbook" | "Data guide" | "Proposal document" | "Research paper" | "Poster";
  mission: string;
  category: string;
  url: string;
  description: string;
}

export const DOCUMENT_TYPES = [
  "All types",
  "Mission brochure",
  "Payload handbook",
  "Data guide",
  "Proposal document",
  "Research paper",
  "Poster",
] as const;

export interface LearningPath {
  id: string;
  title: string;
  level: "Foundation" | "Intermediate" | "Advanced";
  duration: string;
  description: string;
  modules: string[];
  missionSlugs: string[];
  accent: "blue" | "teal" | "saffron";
}

export interface Publication {
  id: string;
  title: string;
  venue: string;
  year: string;
  mission: string;
  type: "Research paper" | "Conference paper" | "Technical note";
  summary: string;
  url?: string;
}

export interface ResearchArea {
  title: string;
  description: string;
  missions: string[];
  icon: "moon" | "telescope" | "sun" | "orbit" | "waves" | "satellite";
}

export const RESEARCH_AREAS: ResearchArea[] = [
  {
    title: "Lunar science",
    description:
      "Surface mineralogy, morphology, regolith processes and the lunar environment through India's Chandrayaan missions.",
    missions: ["Chandrayaan-1", "Chandrayaan-2", "Chandrayaan-3"],
    icon: "moon",
  },
  {
    title: "High-energy astrophysics",
    description:
      "X-ray binaries, transients, pulsars and accretion processes observed with AstroSat and XPoSat.",
    missions: ["AstroSat", "XPoSat"],
    icon: "telescope",
  },
  {
    title: "Solar and space weather",
    description:
      "Continuous solar observation from L1 and the chain of processes that connect the Sun to Earth's environment.",
    missions: ["Aditya-L1"],
    icon: "sun",
  },
  {
    title: "Planetary atmospheres",
    description:
      "Mars surface, atmosphere and exosphere studies using the Mars Orbiter Mission payload suite.",
    missions: ["Mars Orbiter Mission"],
    icon: "orbit",
  },
  {
    title: "Earth and climate",
    description:
      "Tropical water-cycle observations and ocean altimetry from Megha-Tropiques and SARAL.",
    missions: ["Megha-Tropiques", "SARAL"],
    icon: "waves",
  },
  {
    title: "Space data systems",
    description:
      "Archive engineering, PDS/IPDA standards, long-term preservation and scalable data services.",
    missions: ["ISDA", "PRADAN"],
    icon: "satellite",
  },
];

export const FAQS = [
  {
    question: "What is ISSDC?",
    answer:
      "The Indian Space Science Data Center (ISSDC) is located at the IDSN Byalalu campus of ISTRAC/ISRO. It provides data ingestion, processing, archival and dissemination services for ISRO's space science missions.",
  },
  {
    question: "How do I access scientific data?",
    answer:
      "Most mission data is served through PRADAN, ISSDC's data retrieval and dissemination portal, and through the ISRO Science Data Archive (ISDA). Mission pages link to dedicated tools such as CHBrowse for Chandrayaan-1 and MOM data browsers. Access conditions depend on the mission, data product and any lock-in period.",
  },
  {
    question: "What is PRADAN?",
    answer:
      "PRADAN is ISSDC's web application for serving archived mission data. It supports search and browse before download, single sign-on across hosted datasets, and features such as bulk download for selected missions.",
  },
  {
    question: "What is ISDA?",
    answer:
      "ISDA (ISRO Science Data Archive) is the repository of science data from Indian space missions starting with Chandrayaan-1. It follows Planetary Data System (PDS) standards and IPDA guidelines for long-term preservation and usability.",
  },
  {
    question: "Do I need an account?",
    answer:
      "Some data and services require a PRADAN sign-in or a proposal-based account. Public mission information and documentation can be browsed without signing in. Check the specific mission page and PRADAN for current access requirements.",
  },
  {
    question: "Where is ISSDC located?",
    answer:
      "ISSDC is at the Indian Deep Space Network (IDSN) Byalalu campus of ISTRAC/ISRO, near Chandrappa Circle, Byalalu Village, Bengaluru, Karnataka 562130.",
  },
];

export const CONTACT = {
  address: [
    "Indian Space Science Data Center (ISSDC)",
    "ISRO Telemetry, Tracking and Command Network (ISTRAC)",
    "Department of Space, Government of India",
    "Near Chandrappa Circle, Byalalu Village",
    "Chunchanakuppe Post, Tavarekere Hobli",
    "Bengaluru, Karnataka, India — PIN 562130",
  ],
  phones: ["+91 80 28094551", "+91 80 22029173", "+91 80 22029567"],
  directory: [
    {
      name: "P Guna Sekhar",
      role: "Group Head, ISSDC",
      phone: "+91 80 28094551 / 22029173 / 22029567",
    },
    {
      name: "Sangamesh K R",
      role: "Deputy Director, Computer Software & Systems Area (CSSA), ISTRAC",
      phone: "080-22029566 / 080-28094583",
    },
    {
      name: "Himanshu Pandey",
      role: "Web Information Manager (WIM), ISTRAC and Division Head, ISSDC",
      phone: "+91 80 28094518 / 22029566",
    },
  ],
  source: "https://www.issdc.gov.in/contactus.html",
  note:
    "Contact details are reproduced from the official ISSDC contact page. Email addresses on the official site are protected as an image; please use the official contact page to reach the team.",
};

export type NavItem =
  | { label: string; to: string; children?: never }
  | { label: string; children: { label: string; to: string }[]; to?: never };

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  {
    label: "Missions",
    children: [
      { label: "Aditya-L1", to: "/missions/aditya-l1" },
      { label: "AstroSat", to: "/missions/astrosat" },
      { label: "Chandrayaan-1", to: "/missions/chandrayaan-1" },
      { label: "Chandrayaan-2", to: "/missions/chandrayaan-2" },
      { label: "Chandrayaan-3", to: "/missions/chandrayaan-3" },
      { label: "Mars Orbiter Mission (MOM)", to: "/missions/mars-orbiter-mission" },
      { label: "Megha-Tropiques", to: "/missions/megha-tropiques" },
      { label: "XPoSat", to: "/missions/xposat" },
      { label: "YouthSat", to: "/missions/youthsat" },
      { label: "Other Missions", to: "/missions" },
    ],
  },
  { label: "ISDA", to: "/data" },
  { label: "About", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "Feedback", to: "/contact" },
  {
    label: "Explore",
    children: [
      { label: "GYAAN", to: "/gyaan" },
      { label: "VIGYAAN", to: "/login?role=author" },
      { label: "Research & Collaboration", to: "/login?role=scientist" },
    ],
  },
];

export const PORTAL_LINKS = [
  { label: "Student dashboard", to: "/portal/student", role: "Student" },
  { label: "Author dashboard", to: "/portal/author", role: "Author" },
  { label: "Scientist dashboard", to: "/portal/scientist", role: "Scientist" },
  { label: "Administration", to: "/portal/admin", role: "Administrator" },
];
