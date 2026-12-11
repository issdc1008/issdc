/**
 * Content adapted from the official ISSDC home page
 * (https://www.issdc.gov.in/) so the portal mirrors the institutional site
 * while keeping the modern extensions (assistant, accessibility tools,
 * search and portals) around it. The Chandrayaan-3 tile uses current wording
 * from https://www.issdc.gov.in/isda.html rather than the older "ready to
 * take off" text still present on the official home page.
 */

export type HomeSlide = {
  image: string;
  caption: string;
  to: string;
};

export const HOME_SLIDES: HomeSlide[] = [
  {
    image: "/issdc/images/home/issdc_slide1.jpg",
    caption: "Indian Space Science Data Center",
    to: "/about",
  },
  {
    image: "/issdc/images/home/home_As1_slide.jpg",
    caption: "AstroSat",
    to: "/missions/astrosat",
  },
  {
    image: "/issdc/images/ch1/front_Ch1_slide2.jpg",
    caption: "Chandrayaan1",
    to: "/missions/chandrayaan-1",
  },
  {
    image: "/issdc/images/ch2/front_ch2_slide1.jpg",
    caption: "Chandrayaan2",
    to: "/missions/chandrayaan-2",
  },
  {
    image: "/issdc/images/home/home_mars_slide.jpg",
    caption: "Mars Orbiter Mission",
    to: "/missions/mars-orbiter-mission",
  },
  {
    image: "/issdc/images/home/home_Mt1_slide.jpg",
    caption: "Megha-Tropiques",
    to: "/missions/megha-tropiques",
  },
];

export type HomeTile = {
  name: string;
  image: string;
  description: string;
  to: string;
  external?: boolean;
  centeredDescription?: boolean;
};

export const HOME_TILES: HomeTile[] = [
  {
    name: "Aditya-L1",
    image: "/issdc/images/Aditya/aditya_payload.jpg",
    description:
      "Aditya-L1 is the first space-based observatory-class Indian solar mission to study the Sun.",
    to: "/missions/aditya-l1",
  },
  {
    name: "AstroSat",
    image: "/issdc/images/home/as1_front_1.5.jpg",
    description:
      "AstroSat is the first dedicated Indian astronomy mission aimed at studying celestial sources in X-ray and UV spectral bands simultaneously.",
    to: "/missions/astrosat",
  },
  {
    name: "Chandrayaan-1",
    image: "/issdc/images/home/ch1_home_1.5.jpg",
    description:
      "Chandrayaan-1, India's first mission to Moon, performed the chemical, mineralogical and photo-geologic mapping of the Moon.",
    to: "/missions/chandrayaan-1",
  },
  {
    name: "Chandrayaan-2",
    image: "/issdc/images/ch2/ch2_payload_1.5.jpg",
    description:
      "Chandrayaan-2, India's second lunar expedition will shed light on a completely unexplored section of Moon- its South Polar region.",
    to: "/missions/chandrayaan-2",
  },
  {
    name: "Chandrayaan-3",
    image: "/issdc/images/ch3/ch3_payload.jpg",
    description:
      "Chandrayaan-3 is a follow-on mission to Chandrayaan-2 to demonstrate end-to-end capability in safe landing and roving on the lunar surface. It consists of a lander and rover configuration launched by LVM3 from SDSC SHAR, Sriharikota. The propulsion module carried the lander and rover configuration until lunar orbit and includes the SHAPE payload to study Earth's spectral and polarimetric characteristics from lunar orbit.",
    to: "/missions/chandrayaan-3",
  },
  {
    name: "Mars Orbiter Mission",
    image: "/issdc/images/home/mom_1.5.png",
    description:
      "Mars Orbiter Mission(MOM) is India's first interplanetary mission to planet Mars for the exploration of surface features, morphology, mineralogy and atmosphere at Mars.",
    to: "/missions/mars-orbiter-mission",
  },
  {
    name: "Megha-Tropiques",
    image: "/issdc/images/home/mt1_home_1.5.jpg",
    description:
      "Megha-Tropiques is a satellite mission to study the water cycle in the tropical atmosphere in the context of climate change, a collaborative effort between ISRO and France's CNES.",
    to: "/missions/megha-tropiques",
  },
  {
    name: "XPoSat",
    image: "/issdc/images/XPoSat/xp1_payload.jpg",
    description:
      "XPoSat (X-ray Polarimeter Satellite) is India's first dedicated polarimetry mission to study various dynamics of bright astronomical X-ray sources in extreme conditions.",
    to: "/missions/xposat",
  },
  {
    name: "YouthSat",
    image: "/issdc/images/home/youthsat_main.jpg",
    description:
      "YouthSat is a mini satellite that intended to investigate the relationship between solar variability and thermosphere-Ionosphere changes.",
    to: "/missions/youthsat",
  },
  {
    name: "Upcoming Missions",
    image: "/issdc/images/home/upcoming_mission_1.5.jpg",
    description:
      "ISSDC is gearing up to support the upcoming Missions by augmenting the computing infrastructure, storage system, networks, security devices and software elements.",
    to: "/missions",
  },
  {
    name: "Others",
    image: "/issdc/images/home/others1_1.5.png",
    description:
      "Among the other activities supported by ISSDC are: hosting of Space based Automatic Identification System (AIS-SB) data, SARAL, Akatsuki.",
    to: "/missions",
  },
  {
    name: "ISDA",
    image: "/issdc/images/home/idsn_1.5.jpg",
    description:
      "ISRO Science Data Archive is the repository of all the science data from the Indian science missions, starting from Chandrayaan-1.",
    to: "/data",
  },
  {
    name: "Gallery",
    image: "/issdc/images/home/gallery_all_in_1.5.png",
    description: "AS1, CH1, CH2, MOM and MT1 Gallery",
    to: "https://www.issdc.gov.in/all_in_one_gallery.html",
    external: true,
    centeredDescription: true,
  },
];

export type HomeAnnouncement = {
  before: string;
  linkText: string;
  after: string;
  href: string;
  date: string;
};

export const HOME_ANNOUNCEMENTS: HomeAnnouncement[] = [
  {
    before:
      "AstroSat Data from few payloads is also released through ISSDC's portal PRADAN by providing additional features like Bulk Download etc.",
    linkText: "Click here",
    after: "to download the data.",
    href: "https://pradan.issdc.gov.in/as1",
    date: "16-09-2025",
  },
  {
    before:
      "Aditya-L1 Data Released by Dr Somanath S, Secretary DOS/ Chairman ISRO during National Meet on 06th Jan 2025 at ISRO Headquarters, Bengaluru.",
    linkText: "Click here",
    after: "to download the data.",
    href: "https://pradan1.issdc.gov.in/al1",
    date: "06-01-2025",
  },
  {
    before:
      "Chandrayaan-3 Data Released by Hon'ble MoS (Space), Dr Jitendra Singh during National Space Day 2024 at Bharat Mandapam, New Delhi.",
    linkText: "Click here",
    after: "to download the data.",
    href: "https://pradan.issdc.gov.in/ch3",
    date: "23-08-2024",
  },
  {
    before:
      "ISRO planned to release the Chandrayaan-2 data continuously without any specific Lock-in period.",
    linkText: "Click here",
    after: "to download the data.",
    href: "https://pradan.issdc.gov.in/ch2",
    date: "11-09-2022",
  },
  {
    before:
      "Chandrayaan-2 Science and Data Product documents: During the inaugural session of Lunar Science Workshop, Chairman, ISRO released three documents on Chandrayaan-2 related to the science results and data products on 06th September 2021.",
    linkText: "Click here",
    after: "to download.",
    href: "https://www.issdc.gov.in/ch2_documents_posters.html",
    date: "06-09-2021",
  },
  {
    before: "Chandrayaan-2: Imaging Infrared Spectrometer (IIRS) Second set of Data Released.",
    linkText: "Click here",
    after: "to download.",
    href: "https://pradan.issdc.gov.in/ch2",
    date: "02-09-2021",
  },
  {
    before: "Chandrayaan-2: Dual-Frequency SAR Third set of data release.",
    linkText: "Click here",
    after: "to download.",
    href: "https://pradan.issdc.gov.in",
    date: "31-08-2021",
  },
  {
    before: "Chandrayaan-2: Imaging Infrared Spectrometer (IIRS) Initial data release.",
    linkText: "Click here",
    after: "to download.",
    href: "https://pradan.issdc.gov.in",
    date: "19-08-2021",
  },
  {
    before: "Chandrayaan-2: CHACE-2 Third data release.",
    linkText: "Click here",
    after: "to download.",
    href: "https://pradan.issdc.gov.in",
    date: "13-08-2021",
  },
  {
    before:
      "AstroSat: SSM: The black hole X-ray binary GRS 1915+105 has shown renewed activity since early July, 2021 after about 100 days of weak activity.",
    linkText: "Click here",
    after: "for more details",
    href: "https://www.issdc.gov.in/docs/as1/ATel_GRS1915_plots_v2.pdf",
    date: "27-07-2021",
  },
  {
    before:
      "AstroSat: Light curve of the Black Hole X-ray transient 4U1543-47 as observed by AstroSat Scanning Sky Monitor (SSM) after the recent outburst, until 16 July 2021.",
    linkText: "Click here",
    after: "for more details",
    href: "https://www.issdc.gov.in/docs/as1/ATel_4U_1543-47_SSM.pdf",
    date: "26-07-2021",
  },
  {
    before: "Chandrayaan-2: Terrain Mapping Camera (TMC-2) Second data release.",
    linkText: "Click here",
    after: "for download.",
    href: "https://pradan.issdc.gov.in",
    date: "14-07-2021",
  },
  {
    before: "Chandrayaan-2: Optical High Resolution Camera (OHRC) Second data release.",
    linkText: "Click here",
    after: "for download.",
    href: "https://pradan.issdc.gov.in",
    date: "13-07-2021",
  },
  {
    before: "Chandrayaan-2: Dual-Frequency SAR Second data release.",
    linkText: "Click here",
    after: "for download.",
    href: "https://pradan.issdc.gov.in",
    date: "06-07-2021",
  },
];
