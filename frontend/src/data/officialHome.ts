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
