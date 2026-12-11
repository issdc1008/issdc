/**
 * Mock / editorial content for the ISSDC frontend concept.
 *
 * Everything that is not taken verbatim from the official ISSDC website is
 * marked as sample content.  The frontend is intentionally standalone: there
 * is no API, database or authentication behind these records.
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

export const MISSIONS: Mission[] = [
  {
    slug: "aditya-l1",
    name: "Aditya-L1",
    shortName: "Aditya-L1",
    category: "Solar",
    status: "Data available",
    launch: "2 September 2023",
    launchVehicle: "PSLV-C57",
    summary:
      "India's first space-based observatory-class solar mission, studying the Sun from a halo orbit around the Sun–Earth L1 point.",
    overview:
      "Aditya-L1 is the first space-based observatory-class Indian solar mission to study the Sun. The spacecraft is placed in a halo orbit around the Lagrangian point 1 (L1) of the Sun–Earth system, about 1.5 million km from Earth. A satellite in a halo orbit around L1 can view the Sun continuously without occultation or eclipse, which is a major advantage for observing solar activity.",
    objectives: [
      "Observe the photosphere, chromosphere and the outermost layers of the Sun",
      "Study solar electromagnetic and particle activity continuously from L1",
      "Understand the drivers of space weather near Earth",
    ],
    payloads: ["VELC", "SUIT", "SoLEXS", "HEL1OS", "MAG", "PAPA", "SWIS-ASPEX"],
    facts: [
      { label: "Orbit", value: "Halo orbit around Sun–Earth L1" },
      { label: "Distance from Earth", value: "≈1.5 million km" },
      { label: "Payloads", value: "7" },
      { label: "Archive", value: "PRADAN Aditya-L1" },
    ],
    image: "/issdc/images/Aditya/aditya_payload.jpg",
    imageAlt: "Aditya-L1 spacecraft and payload configuration",
    dataUrl: OFFICIAL.pradanAl1,
    dataLabel: "Aditya-L1 data on PRADAN",
    officialUrl: "https://www.issdc.gov.in/adityal1.html",
    featured: true,
  },
  {
    slug: "astrosat",
    name: "AstroSat",
    shortName: "AstroSat",
    category: "Astronomy",
    status: "Data available",
    launch: "28 September 2015",
    launchVehicle: "PSLV-C30",
    summary:
      "India's first dedicated multi-wavelength space observatory, enabling simultaneous observations of celestial sources in X-ray and UV bands.",
    overview:
      "AstroSat is India's first dedicated multi-wavelength space observatory. One of its unique features is the ability to observe astronomical objects simultaneously in multiple wavebands with a single satellite. The mission studies high-energy processes in binary systems, star birth regions, transient X-ray sources and the ultraviolet universe.",
    objectives: [
      "Understand high-energy processes in interacting binary systems",
      "Study star birth regions and high-energy processes beyond our galaxy",
      "Detect new transient X-ray sources",
      "Perform a limited deep-field survey of the Universe in ultraviolet",
    ],
    payloads: [
      "Ultra Violet Imaging Telescope (UVIT)",
      "Soft X-ray Telescope (SXT)",
      "Large Area X-ray Proportional Counter (LAXPC)",
      "Cadmium-Zinc-Telluride Imager (CZTI)",
      "Scanning Sky Monitor (SSM)",
    ],
    facts: [
      { label: "Wavebands", value: "X-ray, UV and visible" },
      { label: "Payloads", value: "5" },
      { label: "Proposal system", value: "AstroSat Proposal Processing System" },
      { label: "Archive", value: "PRADAN AstroSat" },
    ],
    image: "/issdc/images/home/home_As1_slide.jpg",
    imageAlt: "AstroSat spacecraft illustration",
    dataUrl: OFFICIAL.pradanAs1,
    dataLabel: "AstroSat data on PRADAN",
    officialUrl: "https://www.issdc.gov.in/astro.html",
    featured: true,
  },
  {
    slug: "chandrayaan-1",
    name: "Chandrayaan-1",
    shortName: "Chandrayaan-1",
    category: "Lunar",
    status: "Mission completed",
    launch: "22 October 2008",
    launchVehicle: "PSLV-C11",
    summary:
      "India's first mission to the Moon, which carried out chemical, mineralogical and photo-geologic mapping of the lunar surface.",
    overview:
      "Chandrayaan-1, India's first mission to the Moon, was launched on 22 October 2008 from Satish Dhawan Space Centre, Sriharikota. The spacecraft orbited the Moon at an altitude of 100 km (200 km from May to August 2009) and carried out chemical, mineralogical and photo-geologic mapping. It carried 11 scientific instruments built in India, the USA, the UK, Germany, Sweden and Bulgaria. The mission concluded when communication with the spacecraft was lost on 29 August 2009.",
    objectives: [
      "Perform chemical, mineralogical and photo-geologic mapping of the Moon",
      "Expand India's capability for lunar exploration",
      "Provide a platform for international scientific payloads",
    ],
    payloads: [
      "Terrain Mapping Camera (TMC)",
      "Hyper Spectral Imager (HySI)",
      "Lunar Laser Ranging Instrument (LLRI)",
      "High Energy X-ray Spectrometer (HEX)",
      "Moon Impact Probe (MIP)",
      "Moon Mineralogy Mapper (M3)",
      "SARA",
      "MiniSAR",
    ],
    facts: [
      { label: "Instruments", value: "11" },
      { label: "Orbit", value: "100 km lunar orbit" },
      { label: "Standards", value: "Planetary Data System (PDS)" },
      { label: "Archive", value: "ISDA / CHBrowse" },
    ],
    image: "/issdc/images/ch1/front_Ch1_slide2.jpg",
    imageAlt: "Chandrayaan-1 lunar mission imagery",
    dataUrl: OFFICIAL.chBrowse,
    dataLabel: "Browse Chandrayaan-1 data",
    officialUrl: "https://www.issdc.gov.in/chandrayaan1.html",
    featured: true,
  },
  {
    slug: "chandrayaan-2",
    name: "Chandrayaan-2",
    shortName: "Chandrayaan-2",
    category: "Lunar",
    status: "Data available",
    launch: "22 July 2019",
    launchVehicle: "GSLV MkIII-M1",
    summary:
      "India's second lunar expedition, designed to study the Moon's topography, mineralogy, surface chemistry and tenuous atmosphere.",
    overview:
      "Chandrayaan-2 was launched on 22 July 2019 by GSLV MkIII-M1 from Satish Dhawan Space Centre, Sriharikota. After a series of Earth-bound manoeuvres, the spacecraft entered the Lunar Transfer Trajectory on 14 August and was inserted into lunar orbit on 20 August 2019. The mission expanded lunar scientific knowledge through detailed study of topography, mineralogy, surface composition and the tenuous lunar atmosphere.",
    objectives: [
      "Develop and demonstrate end-to-end lunar mission capability",
      "Study lunar topography, mineralogy and surface chemical composition",
      "Investigate thermo-physical characteristics and the lunar exosphere",
    ],
    payloads: [
      "Terrain Mapping Camera 2 (TMC-2)",
      "Imaging Infrared Spectrometer (IIRS)",
      "Dual-Frequency Synthetic Aperture Radar (DFSAR)",
      "CHACE-2",
      "CLASS",
      "Solar X-ray Monitor (XSM)",
      "Orbiter High Resolution Camera (OHRC)",
    ],
    facts: [
      { label: "Orbiter payloads", value: "8" },
      { label: "Lander", value: "Vikram" },
      { label: "Rover", value: "Pragyan" },
      { label: "Archive", value: "PRADAN Chandrayaan-2" },
    ],
    image: "/issdc/images/ch2/front_ch2_slide1.jpg",
    imageAlt: "Chandrayaan-2 mission sequence imagery",
    dataUrl: OFFICIAL.pradanCh2,
    dataLabel: "Chandrayaan-2 data on PRADAN",
    officialUrl: "https://www.issdc.gov.in/chandrayaan2.html",
    featured: true,
  },
  {
    slug: "chandrayaan-3",
    name: "Chandrayaan-3",
    shortName: "Chandrayaan-3",
    category: "Lunar",
    status: "Data available",
    launch: "14 July 2023",
    launchVehicle: "LVM3-M4",
    summary:
      "A follow-on to Chandrayaan-2 to demonstrate end-to-end capability in safe landing and roving on the lunar surface.",
    overview:
      "Chandrayaan-3 is a follow-on mission to Chandrayaan-2 to demonstrate end-to-end capability in safe landing and roving on the lunar surface. It consists of a lander and rover configuration launched by LVM3 from SDSC SHAR, Sriharikota. The propulsion module carried the lander and rover configuration until lunar orbit and includes the SHAPE payload to study Earth's spectral and polarimetric characteristics from lunar orbit.",
    objectives: [
      "Demonstrate safe and soft landing on the lunar surface",
      "Demonstrate rover roving on the Moon",
      "Conduct in-situ scientific experiments",
    ],
    payloads: [
      "RAMBHA-LP",
      "ChaSTE",
      "ILSA",
      "APXS",
      "LIBS",
      "SHAPE (propulsion module)",
    ],
    facts: [
      { label: "Configuration", value: "Lander + rover" },
      { label: "Launcher", value: "LVM3" },
      { label: "Landing site", value: "Lunar south polar region" },
      { label: "Archive", value: "PRADAN Chandrayaan-3" },
    ],
    image: "/issdc/images/ch3/ch3_payload.jpg",
    imageAlt: "Chandrayaan-3 mission configuration",
    dataUrl: OFFICIAL.pradanCh3,
    dataLabel: "Chandrayaan-3 data on PRADAN",
    officialUrl: "https://www.issdc.gov.in/chandrayaan3.html",
    featured: true,
  },
  {
    slug: "mars-orbiter-mission",
    name: "Mars Orbiter Mission",
    shortName: "Mangalyaan",
    category: "Planetary",
    status: "Data available",
    launch: "5 November 2013",
    launchVehicle: "PSLV-C25",
    summary:
      "ISRO's maiden interplanetary mission, inserted into Martian orbit on 24 September 2014 in its first attempt.",
    overview:
      "Mars Orbiter Mission (MOM), the maiden interplanetary mission of ISRO, was launched on 5 November 2013 by PSLV-C25 and inserted into Martian orbit on 24 September 2014 in its first attempt. The mission explored Mars surface features, morphology, mineralogy and the Martian atmosphere using indigenous scientific instruments.",
    objectives: [
      "Design and realise a Mars orbiter capable of surviving the cruise and Mars orbit insertion",
      "Demonstrate deep-space communication, navigation and mission management",
      "Explore Mars surface features, morphology, mineralogy and atmosphere",
    ],
    payloads: [
      "Mars Colour Camera (MCC)",
      "Thermal Infrared Imaging Spectrometer (TIS)",
      "Methane Sensor for Mars (MSM)",
      "Mars Exospheric Neutral Composition Analyser (MENCA)",
      "Lyman Alpha Photometer (LAP)",
    ],
    facts: [
      { label: "Mars orbit insertion", value: "24 September 2014" },
      { label: "Payloads", value: "5" },
      { label: "Archive", value: "MOM data browser" },
      { label: "Standards", value: "PDS-compatible products" },
    ],
    image: "/issdc/images/home/home_mars_slide.jpg",
    imageAlt: "Mars Orbiter Mission spacecraft and Mars",
    dataUrl: OFFICIAL.momBrowse,
    dataLabel: "Browse MOM data",
    officialUrl: "https://www.issdc.gov.in/marsmission.html",
    featured: true,
  },
  {
    slug: "megha-tropiques",
    name: "Megha-Tropiques",
    shortName: "Megha-Tropiques",
    category: "Earth & Climate",
    status: "Data available",
    launch: "October 2011",
    launchVehicle: "PSLV-C18",
    summary:
      "An Indo-French satellite mission studying the water cycle in the tropical atmosphere in the context of climate change.",
    overview:
      "Megha-Tropiques is a satellite mission to study the water cycle in the tropical atmosphere in the context of climate change, realised as a collaborative effort between ISRO and France's Centre National d'Etudes Spatiales (CNES). It was deployed into orbit by PSLV-C18 in October 2011 and provides information on condensed water in clouds, water vapour, precipitation and evaporation.",
    objectives: [
      "Study the contribution of the water cycle to the tropical atmosphere",
      "Observe cloud water, water vapour, precipitation and evaporation",
      "Support climate and weather research in the tropical belt",
    ],
    payloads: [
      "MADRAS",
      "SAPHIR",
      "ScaRaB",
      "ROSA",
    ],
    facts: [
      { label: "Partners", value: "ISRO and CNES" },
      { label: "Launch", value: "PSLV-C18, 2011" },
      { label: "Focus", value: "Tropical water cycle" },
      { label: "Archive", value: "ISSDC mission page" },
    ],
    image: "/issdc/images/home/home_Mt1_slide.jpg",
    imageAlt: "Megha-Tropiques spacecraft",
    dataUrl: "https://www.issdc.gov.in/megha.html",
    dataLabel: "Megha-Tropiques data information",
    officialUrl: "https://www.issdc.gov.in/megha.html",
    featured: true,
  },
  {
    slug: "xposat",
    name: "XPoSat",
    shortName: "XPoSat",
    category: "Astronomy",
    status: "Data available",
    launch: "1 January 2024",
    launchVehicle: "PSLV-C58",
    summary:
      "India's first dedicated X-ray polarimetry mission, studying bright astronomical X-ray sources in extreme conditions.",
    overview:
      "XPoSat (X-ray Polarimeter Satellite) is India's first dedicated polarimetry mission to study the dynamics of bright astronomical X-ray sources in extreme conditions. The spacecraft carries two scientific payloads in low Earth orbit: POLIX, which measures polarimetry parameters in the 8–30 keV range, and XSPECT, which provides spectroscopic and timing information in the 0.8–15 keV range.",
    objectives: [
      "Measure X-ray polarisation from bright astronomical sources",
      "Study emission mechanisms in pulsars, black-hole binaries and active galactic nuclei",
      "Provide spectroscopic and timing observations in soft X-rays",
    ],
    payloads: ["POLIX", "XSPECT"],
    facts: [
      { label: "Orbit", value: "Low Earth orbit" },
      { label: "Energy range", value: "0.8–30 keV (two payloads)" },
      { label: "Proposal system", value: "XPPS" },
      { label: "Archive", value: "PRADAN XPoSat" },
    ],
    image: "/issdc/images/XPoSat/xp1_payload.jpg",
    imageAlt: "XPoSat spacecraft and payloads",
    dataUrl: OFFICIAL.pradanXpo,
    dataLabel: "XPoSat data on PRADAN",
    officialUrl: "https://www.issdc.gov.in/xposat.html",
  },
  {
    slug: "youthsat",
    name: "YouthSat",
    shortName: "YouthSat",
    category: "Technology",
    status: "Data available",
    launch: "2011",
    launchVehicle: "PSLV",
    summary:
      "A joint Indo-Russian mini-satellite built with student participation to study solar variability and the upper atmosphere.",
    overview:
      "YouthSat is a joint Indo-Russian satellite mission with participation by university students at graduate, postgraduate and research levels. With a lift-off mass of 92 kg, it is a mini satellite. The mission was intended to investigate the relationship between solar variability and thermosphere–ionosphere changes, using a combined package of Indian and Russian experiments.",
    objectives: [
      "Investigate the relationship between solar variability and thermosphere–ionosphere changes",
      "Provide hands-on space science experience to university students",
      "Study the composition, energetics and dynamics of the upper atmosphere",
    ],
    payloads: ["RaBIT", "LiVHySI", "SOLRAD"],
    facts: [
      { label: "Mass", value: "92 kg" },
      { label: "Partners", value: "India and Russia" },
      { label: "Payloads", value: "3" },
      { label: "Archive", value: "ISSDC mission page" },
    ],
    image: "/issdc/images/home/youthsat_main.jpg",
    imageAlt: "YouthSat mini satellite",
    dataUrl: "https://www.issdc.gov.in/youthsat.html",
    dataLabel: "YouthSat data information",
    officialUrl: "https://www.issdc.gov.in/youthsat.html",
  },
  {
    slug: "saral",
    name: "SARAL",
    shortName: "SARAL",
    category: "Earth & Climate",
    status: "Data available",
    launch: "2013",
    launchVehicle: "PSLV",
    summary:
      "A joint Indo-French satellite mission for oceanographic studies, performing altimetric measurements of ocean circulation and sea surface elevation.",
    overview:
      "SARAL (Satellite with ARGOS and ALTIKA) is a joint Indo-French satellite mission for oceanographic studies. It performs altimetric measurements designed to study ocean circulation and sea surface elevation. ISSDC is responsible for state-vector generation and ISTRAC–CNES exchanges of mission operation messages.",
    objectives: [
      "Perform high-accuracy ocean altimetry",
      "Study ocean circulation and sea surface elevation",
      "Support operational oceanography and climate studies",
    ],
    payloads: ["ALTIKA", "ARGOS"],
    facts: [
      { label: "Partners", value: "ISRO and CNES" },
      { label: "Focus", value: "Ocean altimetry" },
      { label: "Archive", value: "ISSDC Others" },
      { label: "Role", value: "State-vector generation" },
    ],
    image: "/issdc/images/home/others1_1.5.png",
    imageAlt: "ISSDC other missions illustration",
    dataUrl: "https://www.issdc.gov.in/others.html",
    dataLabel: "SARAL data information",
    officialUrl: "https://www.issdc.gov.in/others.html",
  },
  {
    slug: "ais-sb",
    name: "AIS-SB",
    shortName: "AIS-SB",
    category: "Technology",
    status: "Data available",
    launch: "20 April 2011",
    launchVehicle: "PSLV-C16",
    summary:
      "Space-based Automatic Identification System data hosted by ISSDC, supporting maritime domain awareness from the ResourceSat-2 spacecraft.",
    overview:
      "The Space-based Automatic Identification System (AIS-SB) provides timely information about seafaring vessels from space, supporting efficient monitoring of ship movements. The programme focuses on tracking Indian ships across the globe and foreign ships in Indian territorial waters, and provides data in a standard format to Indian users, especially for maritime domain awareness. AIS-SB was developed by ComDev and flies on board ResourceSat-2, launched on 20 April 2011 by PSLV-C16.",
    objectives: [
      "Provide space-based AIS data for maritime domain awareness",
      "Track vessel movements across Indian and global waters",
      "Deliver standard-format data to authorised Indian users",
    ],
    payloads: ["AIS-SB on ResourceSat-2"],
    facts: [
      { label: "Host spacecraft", value: "ResourceSat-2" },
      { label: "Launch", value: "20 April 2011" },
      { label: "Developed by", value: "ComDev" },
      { label: "Archive", value: "ISSDC Others" },
    ],
    image: "/issdc/images/home/gallery_all_in_1.5.png",
    imageAlt: "ISSDC mission gallery",
    dataUrl: "https://www.issdc.gov.in/others.html",
    dataLabel: "AIS-SB data information",
    officialUrl: "https://www.issdc.gov.in/others.html",
  },
];

export const MISSION_CATEGORIES: ("All" | MissionCategory)[] = [
  "All",
  "Lunar",
  "Planetary",
  "Astronomy",
  "Solar",
  "Earth & Climate",
  "Technology",
];

export function getMission(slug?: string): Mission | undefined {
  return MISSIONS.find((mission) => mission.slug === slug);
}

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
  sample?: boolean;
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "as1-pradan-bulk",
    title: "AstroSat payload data released through PRADAN with bulk download",
    summary:
      "Data from selected AstroSat payloads is available through ISSDC's PRADAN portal, including additional features such as bulk download.",
    date: "2025-09-16",
    category: "Data release",
    href: OFFICIAL.pradanAs1,
    source: "Official ISSDC announcement",
  },
  {
    id: "al1-data-release",
    title: "Aditya-L1 data released during the National Meet",
    summary:
      "Aditya-L1 data was released by Dr S. Somanath, Secretary DOS and Chairman ISRO, at the National Meet on 6 January 2025 in Bengaluru.",
    date: "2025-01-06",
    category: "Data release",
    href: OFFICIAL.pradanAl1,
    source: "Official ISSDC announcement",
  },
  {
    id: "ch3-data-release",
    title: "Chandrayaan-3 data released on National Space Day 2024",
    summary:
      "Chandrayaan-3 data was released by Hon'ble Minister of State (Space) Dr Jitendra Singh at National Space Day 2024, Bharat Mandapam, New Delhi.",
    date: "2024-08-23",
    category: "Data release",
    href: OFFICIAL.pradanCh3,
    source: "Official ISSDC announcement",
  },
  {
    id: "ch2-no-lock-in",
    title: "Chandrayaan-2 data to be released without a specific lock-in period",
    summary:
      "ISRO planned to release Chandrayaan-2 data continuously without a specific lock-in period. Chandrayaan-2 data is available through PRADAN.",
    date: "2022-09-11",
    category: "Data release",
    href: OFFICIAL.pradanCh2,
    source: "Official ISSDC announcement",
  },
  {
    id: "ch2-documents",
    title: "Chandrayaan-2 science and data product documents released",
    summary:
      "Three documents on Chandrayaan-2 science results and data products were released during the Lunar Science Workshop on 6 September 2021.",
    date: "2021-09-06",
    category: "Mission",
    href: "https://www.issdc.gov.in/ch2_documents_posters.html",
    source: "Official ISSDC announcement",
  },
  {
    id: "as1-grs-1915",
    title: "AstroSat SSM observes renewed activity from GRS 1915+105",
    summary:
      "The black-hole X-ray binary GRS 1915+105 showed renewed activity after about 100 days of weak activity, as observed by AstroSat's Scanning Sky Monitor.",
    date: "2021-07-27",
    category: "Mission",
    href: "https://www.issdc.gov.in/docs/as1/ATel_GRS1915_plots_v2.pdf",
    source: "Official ISSDC update",
  },
];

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
export const EVENTS: SiteEvent[] = [
  {
    id: "as1-pradan-bulk-release",
    title: "AstroSat data released through PRADAN with bulk download",
    summary:
      "AstroSat data from a few payloads was released through the ISSDC portal PRADAN with additional features such as bulk download.",
    date: "2025-09-16",
    category: "Data release",
    source: "Official ISSDC announcement",
    url: "https://pradan.issdc.gov.in/as1",
  },
  {
    id: "al1-data-release",
    title: "Aditya-L1 data release at the National Meet",
    summary:
      "Aditya-L1 data was released by Dr Somanath S, Secretary DOS / Chairman ISRO, during the National Meet on 06 January 2025 at ISRO Headquarters, Bengaluru.",
    date: "2025-01-06",
    category: "Data release",
    source: "Official ISSDC announcement",
    url: "https://pradan1.issdc.gov.in/al1",
  },
  {
    id: "ch3-data-release",
    title: "Chandrayaan-3 data release on National Space Day",
    summary:
      "Chandrayaan-3 data was released by the Hon'ble MoS (Space), Dr Jitendra Singh, during National Space Day 2024 at Bharat Mandapam, New Delhi.",
    date: "2024-08-23",
    category: "Data release",
    source: "Official ISSDC announcement",
    url: "https://pradan.issdc.gov.in/ch3",
  },
  {
    id: "ch2-continuous-release",
    title: "Chandrayaan-2 data to be released continuously",
    summary:
      "ISRO announced that Chandrayaan-2 data would be released continuously without any specific lock-in period.",
    date: "2022-09-11",
    category: "Announcement",
    source: "Official ISSDC announcement",
    url: "https://pradan.issdc.gov.in/ch2",
  },
  {
    id: "ch2-science-documents",
    title: "Chandrayaan-2 science and data product documents released",
    summary:
      "During the inaugural session of the Lunar Science Workshop, the Chairman of ISRO released three documents on Chandrayaan-2 science results and data products on 06 September 2021.",
    date: "2021-09-06",
    category: "Announcement",
    source: "Official ISSDC announcement",
    url: "https://www.issdc.gov.in/ch2_documents_posters.html",
  },
];

export interface ArchiveDocument {
  id: string;
  title: string;
  type: "Mission brochure" | "Payload handbook" | "Data guide" | "Proposal document" | "Research paper" | "Poster";
  mission: string;
  category: string;
  url: string;
  description: string;
}

export const DOCUMENTS: ArchiveDocument[] = [
  {
    id: "ch1-brochure",
    title: "Chandrayaan-1 mission brochure",
    type: "Mission brochure",
    mission: "Chandrayaan-1",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch1/Chandrayaan-1.pdf",
    description: "Official Chandrayaan-1 mission brochure hosted on the ISSDC document archive.",
  },
  {
    id: "ch1-payloads",
    title: "Chandrayaan-1 payloads",
    type: "Payload handbook",
    mission: "Chandrayaan-1",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch1/chandrayaan1_payload.pdf",
    description: "Payload descriptions for the Chandrayaan-1 mission.",
  },
  {
    id: "ch1-poster",
    title: "Chandrayaan-1 poster",
    type: "Poster",
    mission: "Chandrayaan-1",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch1/ch1_poster.pdf",
    description: "Official Chandrayaan-1 mission poster.",
  },
  {
    id: "ch2-brochure",
    title: "Chandrayaan-2 mission overview",
    type: "Mission brochure",
    mission: "Chandrayaan-2",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch2/Ch-2-webpage-ISSDC.pdf",
    description: "Mission overview document for Chandrayaan-2 hosted by ISSDC.",
  },
  {
    id: "ch2-payloads",
    title: "Chandrayaan-2 payloads",
    type: "Payload handbook",
    mission: "Chandrayaan-2",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch2/chandrayaan2_payload.pdf",
    description: "Payload and instrument documentation for Chandrayaan-2.",
  },
  {
    id: "ch2-handbook",
    title: "Payloads, data and science handbook",
    type: "Data guide",
    mission: "Chandrayaan-2",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch2/hand_book_-_payloads_data_and_science.pdf",
    description: "A handbook covering payloads, data products and science for Chandrayaan-2.",
  },
  {
    id: "ch3-payloads",
    title: "Chandrayaan-3 payloads",
    type: "Payload handbook",
    mission: "Chandrayaan-3",
    category: "Lunar",
    url: "https://www.issdc.gov.in/docs/ch3/chandrayaan3_payload.pdf",
    description: "Payload documentation for the Chandrayaan-3 lander, rover and propulsion module.",
  },
  {
    id: "as1-handbook",
    title: "AstroSat handbook",
    type: "Payload handbook",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/AstroSat-Handbook-v1.10.pdf",
    description: "AstroSat mission and instrument handbook, version 1.10.",
  },
  {
    id: "as1-payloads",
    title: "AstroSat payloads",
    type: "Payload handbook",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/AstroSat_Payloads.pdf",
    description: "Descriptions of the five AstroSat science payloads.",
  },
  {
    id: "as1-proposers",
    title: "AstroSat proposer's guide",
    type: "Proposal document",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/AstroSat_proposers_guide_16jan2018.pdf",
    description: "Guide for preparing and submitting AstroSat observing proposals.",
  },
  {
    id: "as1-data-guidelines",
    title: "AstroSat data usage guidelines",
    type: "Data guide",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/astrosat-data-guidelines.pdf",
    description: "Guidelines for using and acknowledging AstroSat data.",
  },
  {
    id: "as1-redbook",
    title: "AstroSat red book",
    type: "Data guide",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/As1_Redbook-till-Sep17.pdf",
    description: "AstroSat red book document, updated through September 2017.",
  },
  {
    id: "al1-brochure",
    title: "Aditya-L1 mission brochure",
    type: "Mission brochure",
    mission: "Aditya-L1",
    category: "Solar",
    url: "https://www.issdc.gov.in/docs/Aditya/AdityaL1_Mission_Brochure.pdf",
    description: "Official Aditya-L1 mission brochure.",
  },
  {
    id: "al1-payloads",
    title: "Aditya-L1 payloads",
    type: "Payload handbook",
    mission: "Aditya-L1",
    category: "Solar",
    url: "https://www.issdc.gov.in/docs/Aditya/Aditaya_Payload.pdf",
    description: "Payload documentation for the seven Aditya-L1 instruments.",
  },
  {
    id: "al1-ao",
    title: "Aditya-L1 first cycle announcement of opportunity",
    type: "Proposal document",
    mission: "Aditya-L1",
    category: "Solar",
    url: "https://www.issdc.gov.in/docs/Aditya/AdityaL1_first_Cycle_AO.pdf",
    description: "Announcement of opportunity for the first Aditya-L1 observing cycle.",
  },
  {
    id: "mom-payloads",
    title: "Mars Orbiter Mission payloads",
    type: "Payload handbook",
    mission: "Mars Orbiter Mission",
    category: "Planetary",
    url: "https://www.issdc.gov.in/docs/mr1/mom-payloads.pdf",
    description: "Payload descriptions for India's Mars Orbiter Mission.",
  },
  {
    id: "mom-brochure",
    title: "Mars Orbiter Mission brochure",
    type: "Mission brochure",
    mission: "Mars Orbiter Mission",
    category: "Planetary",
    url: "https://www.issdc.gov.in/docs/mr1/MOM-Brochure.pdf",
    description: "Official Mars Orbiter Mission brochure.",
  },
  {
    id: "xp-brochure",
    title: "XPoSat mission brochure",
    type: "Mission brochure",
    mission: "XPoSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/XPoSat/PSLV_C58_Brochure.pdf",
    description: "XPoSat mission brochure released for the PSLV-C58 launch.",
  },
  {
    id: "youthsat-handbook",
    title: "YouthSat handout",
    type: "Payload handbook",
    mission: "YouthSat",
    category: "Technology",
    url: "https://www.issdc.gov.in/docs/youthsat/YouthsatHandout.pdf",
    description: "YouthSat mission and payload handout.",
  },
  {
    id: "youthsat-payloads",
    title: "YouthSat payloads",
    type: "Payload handbook",
    mission: "YouthSat",
    category: "Technology",
    url: "https://www.issdc.gov.in/docs/youthsat/Youthsat_payloads.pdf",
    description: "Payload documentation for the Indo-Russian YouthSat mission.",
  },
  {
    id: "resourcesat-ais",
    title: "ResourceSat-2 / AIS-SB",
    type: "Mission brochure",
    mission: "AIS-SB",
    category: "Technology",
    url: "https://www.issdc.gov.in/docs/others/ResourceSat.pdf",
    description: "ResourceSat-2 and space-based AIS documentation.",
  },
  {
    id: "gcr-mars",
    title: "HZE particle fluxes as a space radiation hazard for future Mars missions",
    type: "Research paper",
    mission: "Mars Orbiter Mission",
    category: "Planetary",
    url: "https://www.issdc.gov.in/docs/mr1/2019_Heliyon_GCR%20on%20Mars.pdf",
    description: "Research paper hosted in the ISSDC document archive (Heliyon, 2019).",
  },
  {
    id: "mars-exosphere",
    title: "Exospheric neutral composition of Mars from MOM",
    type: "Research paper",
    mission: "Mars Orbiter Mission",
    category: "Planetary",
    url: "https://www.issdc.gov.in/docs/mr1/2020_New%20Astronomy_Neutral%20composition.pdf",
    description: "Research paper hosted in the ISSDC document archive (New Astronomy, 2020).",
  },
  {
    id: "as1-atel-grs",
    title: "AstroSat SSM: renewed activity from GRS 1915+105",
    type: "Research paper",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/ATel_GRS1915_plots_v2.pdf",
    description: "Astronomer's Telegram contribution with AstroSat SSM light curves.",
  },
  {
    id: "as1-atel-4u",
    title: "AstroSat SSM: light curve of 4U 1543-47",
    type: "Research paper",
    mission: "AstroSat",
    category: "Astronomy",
    url: "https://www.issdc.gov.in/docs/as1/ATel_4U_1543-47_SSM.pdf",
    description: "Astronomer's Telegram contribution with AstroSat SSM observations.",
  },
];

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
  sample?: boolean;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "lunar-exploration",
    title: "Lunar exploration",
    level: "Foundation",
    duration: "4 modules · 3 hours",
    description:
      "Start with the Moon, then follow India's lunar missions from Chandrayaan-1 mapping to Chandrayaan-3 in-situ science.",
    modules: [
      "Why the Moon? Science questions and mission design",
      "Chandrayaan-1: mineralogy and the Moon Impact Probe",
      "Chandrayaan-2: orbiters, landers and instruments",
      "Chandrayaan-3: landing, roving and surface experiments",
    ],
    missionSlugs: ["chandrayaan-1", "chandrayaan-2", "chandrayaan-3"],
    accent: "teal",
    sample: true,
  },
  {
    id: "astronomy",
    title: "Astronomy with AstroSat",
    level: "Intermediate",
    duration: "5 modules · 4 hours",
    description:
      "Learn how multi-wavelength observations reveal the high-energy universe, and how AstroSat data is organised.",
    modules: [
      "The multi-wavelength sky",
      "X-ray telescopes and detectors",
      "AstroSat's five payloads",
      "Reading data products and documentation",
      "Turning observations into a research question",
    ],
    missionSlugs: ["astrosat", "xposat"],
    accent: "blue",
    sample: true,
  },
  {
    id: "solar-physics",
    title: "Solar physics with Aditya-L1",
    level: "Intermediate",
    duration: "4 modules · 3 hours",
    description:
      "Understand the Sun's layers, space weather and why the L1 vantage point matters for continuous observation.",
    modules: [
      "The structure of the Sun",
      "Solar activity and space weather",
      "The L1 halo orbit advantage",
      "Aditya-L1's seven payloads",
    ],
    missionSlugs: ["aditya-l1"],
    accent: "saffron",
    sample: true,
  },
  {
    id: "planetary-science",
    title: "Planetary science with MOM",
    level: "Advanced",
    duration: "3 modules · 2.5 hours",
    description:
      "Explore Mars through the instruments and data products of India's first interplanetary mission.",
    modules: [
      "Why Mars? Past, present and future habitability",
      "MOM's five payloads",
      "Reading Mars data products",
    ],
    missionSlugs: ["mars-orbiter-mission"],
    accent: "blue",
    sample: true,
  },
  {
    id: "earth-climate",
    title: "Earth and climate from space",
    level: "Foundation",
    duration: "3 modules · 2 hours",
    description:
      "See how Megha-Tropiques and SARAL observe the tropical water cycle, oceans and climate.",
    modules: [
      "The tropical water cycle",
      "Megha-Tropiques instruments",
      "Ocean altimetry with SARAL",
    ],
    missionSlugs: ["megha-tropiques", "saral"],
    accent: "teal",
    sample: true,
  },
];

export interface Publication {
  id: string;
  title: string;
  venue: string;
  year: string;
  mission: string;
  type: "Research paper" | "Conference paper" | "Technical note" | "Sample record";
  summary: string;
  url?: string;
  sample?: boolean;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: "pub-gcr-mars",
    title: "Investigation of HZE particle fluxes as a space radiation hazard for future Mars missions",
    venue: "Heliyon",
    year: "2019",
    mission: "Mars Orbiter Mission",
    type: "Research paper",
    summary:
      "An official ISSDC-hosted paper on galactic cosmic ray and HZE particle exposure relevant to future Mars missions.",
    url: "https://www.issdc.gov.in/docs/mr1/2019_Heliyon_GCR%20on%20Mars.pdf",
  },
  {
    id: "pub-mars-exosphere",
    title: "Study of exospheric neutral composition of Mars observed from the Indian Mars Orbiter Mission",
    venue: "New Astronomy",
    year: "2020",
    mission: "Mars Orbiter Mission",
    type: "Research paper",
    summary:
      "An official ISSDC-hosted paper using MOM observations to study the neutral composition of the Martian exosphere.",
    url: "https://www.issdc.gov.in/docs/mr1/2020_New%20Astronomy_Neutral%20composition.pdf",
  },
  {
    id: "pub-atel-grs",
    title: "Renewed activity from GRS 1915+105 observed by AstroSat SSM",
    venue: "Astronomer's Telegram",
    year: "2021",
    mission: "AstroSat",
    type: "Technical note",
    summary:
      "AstroSat Scanning Sky Monitor light curves showing renewed activity from the black-hole X-ray binary GRS 1915+105.",
    url: "https://www.issdc.gov.in/docs/as1/ATel_GRS1915_plots_v2.pdf",
  },
  {
    id: "pub-atel-4u",
    title: "Light curve of 4U 1543-47 after outburst, from AstroSat SSM",
    venue: "Astronomer's Telegram",
    year: "2021",
    mission: "AstroSat",
    type: "Technical note",
    summary:
      "AstroSat SSM observations of the black-hole X-ray transient 4U 1543-47 following its outburst.",
    url: "https://www.issdc.gov.in/docs/as1/ATel_4U_1543-47_SSM.pdf",
  },
  {
    id: "pub-ch2-science-results",
    title: "Science Results from Chandrayaan-2 Mission (Version 1.0)",
    venue: "Indian Space Research Organisation / ISSDC",
    year: "2021",
    mission: "Chandrayaan-2",
    type: "Technical note",
    summary:
      "Official compiled science results from Chandrayaan-2 payloads, hosted on the ISSDC document archive.",
    url: "https://www.issdc.gov.in/docs/ch2/science_results_from_ch-2.pdf",
  },
  {
    id: "pub-astrosat-review",
    title: "AstroSat — Indian Multiwavelength Astronomy Satellite to View the Invisible Universe",
    venue: "Physics News, July–December 2016 issue",
    year: "2016",
    mission: "AstroSat",
    type: "Research paper",
    summary:
      "Review article by Prof. P. C. Agrawal, linked from the official ISSDC announcements archive.",
    url: "https://www.issdc.gov.in/docs/as1/ASTROSAT%20Article%20by%20P.C.Agrawal%20in%20PHYSICS%20NEWS%20July-December%202016%20Issue.pdf",
  },
];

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
      { label: "GYAAN", to: "/login?role=student" },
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
