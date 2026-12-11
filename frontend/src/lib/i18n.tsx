import {
  cloneElement,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "hi";

const STORAGE_KEY = "issdc-site-language";

/**
 * English → Hindi dictionary for the portal chrome and the public home page.
 *
 * Keys must match the visible English string exactly. Mission names, acronyms
 * and product names are intentionally left in Latin script because they are
 * proper nouns used in the same form on the official Hindi pages.
 */
const HI: Record<string, string> = {
  // Shared chrome
  "Skip to main content": "मुख्य सामग्री पर जाएँ",
  "Government of India": "भारत सरकार",
  "Indian Space Science Data Center (ISSDC)": "भारतीय अंतरिक्ष विज्ञान आँकड़ा केंद्र (ISSDC)",
  "ISRO Telemetry, Tracking and Command Network (ISTRAC)":
    "इसरो दूरमिति, अनुवर्तन तथा आदेश संचारजाल (इस्ट्रैक)",
  "Department of Space,  Government of India": "अंतरिक्ष विभाग, भारत सरकार",
  Home: "मुख्य पृष्ठ",
  Missions: "मिशन",
  ISDA: "आईएसडीए",
  "Other Missions": "अन्य मिशन",
  "Upcoming Missions": "आगामी मिशन",
  About: "परिचय",
  "About Us": "हमारे बारे में",
  "Contact Us": "संपर्क करें",
  Feedback: "प्रतिक्रिया",
  Explore: "अन्वेषण",
  "Data & Services": "डेटा और सेवाएँ",
  GYAAN: "ज्ञान",
  VIGYAAN: "विज्ञान",
  "Research & Collaboration": "अनुसंधान और सहयोग",
  "News & Announcements": "समाचार और घोषणाएँ",
  "Events & Webinars": "कार्यक्रम और वेबिनार",
  "Document Archive": "दस्तावेज़ संग्रह",
  "Chat ISSDC": "चैट ISSDC",
  "Toggle navigation": "नेविगेशन टॉगल करें",
  "Search the ISSDC portal": "ISSDC पोर्टल में खोजें",
  Search: "खोजें",
  Portals: "पोर्टल",
  Portal: "पोर्टल",
  "Demo sign in": "डेमो साइन इन",
  Accessibility: "सुगम्यता",
  "Accessibility controls": "सुगम्यता नियंत्रण",
  "Accessibility tools": "सुगम्यता उपकरण",
  "Open accessibility tools": "सुगम्यता उपकरण खोलें",
  "Increase font size": "फ़ॉन्ट आकार बढ़ाएँ",
  "Default font size": "डिफ़ॉल्ट फ़ॉन्ट आकार",
  "Decrease font size": "फ़ॉन्ट आकार घटाएँ",
  Notifications: "सूचनाएँ",
  "Official ISSDC": "आधिकारिक ISSDC",
  "Student dashboard": "छात्र डैशबोर्ड",
  "Author dashboard": "लेखक डैशबोर्ड",
  "Scientist dashboard": "वैज्ञानिक डैशबोर्ड",
  Administration: "प्रशासन",
  Student: "छात्र",
  Author: "लेखक",
  Scientist: "वैज्ञानिक",
  Administrator: "प्रशासक",
  "Search missions, data services, documents, events…": "मिशन, डेटा सेवाएँ, दस्तावेज़, कार्यक्रम खोजें…",
  "Search query": "खोज प्रश्न",
  "Close search": "खोज बंद करें",
  "No matches found": "कोई परिणाम नहीं मिला",
  "Missions archive": "मिशन संग्रह",
  "Access data": "डेटा प्राप्त करें",
  "Document archive": "दस्तावेज़ संग्रह",
  "Student portal": "छात्र पोर्टल",
  "Try a mission name, an archive service such as PRADAN, or a shorter phrase. You can also ask Chat ISSDC.":
    "मिशन का नाम, PRADAN जैसी संग्रह सेवा या कोई छोटा वाक्यांश आज़माएँ। आप Chat ISSDC से भी पूछ सकते हैं।",
  "You can also ask Chat ISSDC using the chat button.": "आप चैट बटन का उपयोग करके Chat ISSDC से भी पूछ सकते हैं।",

  // Footer
  "Site Map": "साइट मैप",
  "Hyperlinking Policy": "हाइपरलिंकिंग नीति",
  "Privacy Policy": "गोपनीयता नीति",
  "Copyright Policy": "कॉपीराइट नीति",
  "Terms & Conditions": "नियम और शर्तें",
  Help: "सहायता",
  "Best viewed in Firefox 46/Chrome 53/IE 7.5 & above":
    "सर्वोत्तम अनुभव के लिए Firefox 46/Chrome 53/IE 7.5 और उससे ऊपर का उपयोग करें",
  "© 2008-2025 Copyright:": "© 2008-2025 कॉपीराइट:",

  // Home carousel and sections
  "ISSDC mission slides": "ISSDC मिशन स्लाइड्स",
  "Previous slide": "पिछली स्लाइड",
  "Next slide": "अगली स्लाइड",
  "Indian Space Science Data Center": "भारतीय अंतरिक्ष विज्ञान आँकड़ा केंद्र",
  "Announcements / Upcoming Events": "घोषणाएँ / आगामी कार्यक्रम",
  "View details": "विवरण देखें",
  "Posted on:": "प्रकाशित:",
  More: "अधिक",
  "Click here": "यहाँ क्लिक करें",
  "to download the data.": "डेटा डाउनलोड करने के लिए।",
  "to download.": "डाउनलोड करने के लिए।",
  "for more details": "अधिक जानकारी के लिए",
  "for download.": "डाउनलोड के लिए।",

  // Home introduction
  "ISSDC is the primary data center for the payload data archives of Indian Space Science Missions.":
    "ISSDC भारतीय अंतरिक्ष विज्ञान मिशनों के पेलोड डेटा अभिलेखागार का प्राथमिक डेटा केंद्र है।",
  "This data center, located at the IDSN campus in Bangalore, is responsible for the Ingest, Processing, Archive, and Dissemination of the payload data and related ancillary data for Space Science missions like Chandrayaan-1, Mars Orbiter Mission, Astrosat, etc.":
    "बेंगलुरु में IDSN परिसर में स्थित यह डेटा केंद्र Chandrayaan-1, Mars Orbiter Mission, Astrosat आदि अंतरिक्ष विज्ञान मिशनों के पेलोड डेटा और संबंधित सहायक डेटा के अंतर्ग्रहण, प्रसंस्करण, अभिलेखन और प्रसार के लिए जिम्मेदार है।",
  "The primary users of this facility will be the principal investigators of the science payloads. In addition to them, the data will be made accessible to scientists from other institutions and also to the general public.":
    "इस सुविधा के प्राथमिक उपयोगकर्ता विज्ञान पेलोड के प्रमुख अन्वेषक होंगे। उनके अतिरिक्त, यह डेटा अन्य संस्थानों के वैज्ञानिकों और आम जनता के लिए भी सुलभ बनाया जाएगा।",

  // Home tiles
  "Aditya-L1 is the first space-based observatory-class Indian solar mission to study the Sun.":
    "Aditya-L1 सूर्य के अध्ययन के लिए भारत का पहला अंतरिक्ष-आधारित वेधशाला-श्रेणी का सौर मिशन है।",
  "AstroSat is the first dedicated Indian astronomy mission aimed at studying celestial sources in X-ray and UV spectral bands simultaneously.":
    "AstroSat भारत का पहला समर्पित खगोल विज्ञान मिशन है, जिसका उद्देश्य एक साथ X-रे और UV स्पेक्ट्रल बैंड में खगोलीय स्रोतों का अध्ययन करना है।",
  "Chandrayaan-1, India's first mission to Moon, performed the chemical, mineralogical and photo-geologic mapping of the Moon.":
    "Chandrayaan-1, चंद्रमा के लिए भारत का पहला मिशन, ने चंद्रमा का रासायनिक, खनिज संबंधी और फोटो-भूवैज्ञानिक मानचित्रण किया।",
  "Chandrayaan-2, India's second lunar expedition will shed light on a completely unexplored section of Moon- its South Polar region.":
    "Chandrayaan-2, भारत का दूसरा चंद्र अभियान, चंद्रमा के पूरी तरह से अनदेखे हिस्से — उसके दक्षिण ध्रुवीय क्षेत्र — पर प्रकाश डालेगा।",
  "Chandrayaan-3 is a follow-on mission to Chandrayaan-2 to demonstrate end-to-end capability in safe landing and roving on the lunar surface. It consists of a lander and rover configuration launched by LVM3 from SDSC SHAR, Sriharikota. The propulsion module carried the lander and rover configuration until lunar orbit and includes the SHAPE payload to study Earth's spectral and polarimetric characteristics from lunar orbit.":
    "चंद्रयान-3, चंद्रयान-2 का अनुवर्ती मिशन है, जिसका उद्देश्य चंद्र सतह पर सुरक्षित लैंडिंग और रोविंग की समग्र क्षमता प्रदर्शित करना है। इसमें लैंडर और रोवर कॉन्फ़िगरेशन शामिल है, जिसे SDSC श्रीहरिकोटा से LVM3 द्वारा प्रक्षेपित किया गया है। प्रोपल्शन मॉड्यूल ने लैंडर और रोवर कॉन्फ़िगरेशन को चंद्र कक्षा तक ले जाया और इसमें SHAPE पेलोड है, जो चंद्र कक्षा से पृथ्वी की स्पेक्ट्रल और ध्रुवीमापी विशेषताओं का अध्ययन करता है।",
  "Mars Orbiter Mission(MOM) is India's first interplanetary mission to planet Mars for the exploration of surface features, morphology, mineralogy and atmosphere at Mars.":
    "Mars Orbiter Mission (MOM) मंगल ग्रह पर सतही विशेषताओं, आकृति विज्ञान, खनिज विज्ञान और वायुमंडल के अन्वेषण के लिए भारत का पहला अंतरग्रहीय मिशन है।",
  "Megha-Tropiques is a satellite mission to study the water cycle in the tropical atmosphere in the context of climate change, a collaborative effort between ISRO and France's CNES.":
    "Megha-Tropiques जलवायु परिवर्तन के संदर्भ में उष्णकटिबंधीय वायुमंडल में जल चक्र का अध्ययन करने वाला एक सैटेलाइट मिशन है, जो ISRO और फ्रांस के CNES के बीच सहयोग है।",
  "XPoSat (X-ray Polarimeter Satellite) is India's first dedicated polarimetry mission to study various dynamics of bright astronomical X-ray sources in extreme conditions.":
    "XPoSat (X-ray Polarimeter Satellite) चमकीले खगोलीय X-रे स्रोतों की विभिन्न गतिशीलता का अत्यधिक परिस्थितियों में अध्ययन करने के लिए भारत का पहला समर्पित पोलरीमेट्री मिशन है।",
  "YouthSat is a mini satellite that intended to investigate the relationship between solar variability and thermosphere-Ionosphere changes.":
    "YouthSat एक मिनी सैटेलाइट है जिसका उद्देश्य सौर परिवर्तनशीलता और थर्मोस्फीयर-आयनोस्फीयर परिवर्तनों के बीच संबंध की जाँच करना है।",
  "ISSDC is gearing up to support the upcoming Missions by augmenting the computing infrastructure, storage system, networks, security devices and software elements.":
    "ISSDC कंप्यूटिंग अवसंरचना, स्टोरेज सिस्टम, नेटवर्क, सुरक्षा उपकरणों और सॉफ़्टवेयर तत्वों को बढ़ाकर आगामी मिशनों का समर्थन करने की तैयारी कर रहा है।",
  "Among the other activities supported by ISSDC are: hosting of Space based Automatic Identification System (AIS-SB) data, SARAL, Akatsuki.":
    "ISSDC द्वारा समर्थित अन्य गतिविधियों में शामिल हैं: अंतरिक्ष-आधारित स्वचालित पहचान प्रणाली (AIS-SB) डेटा, SARAL और Akatsuki की होस्टिंग।",
  "ISRO Science Data Archive is the repository of all the science data from the Indian science missions, starting from Chandrayaan-1.":
    "ISRO Science Data Archive भारतीय विज्ञान मिशनों के सभी विज्ञान डेटा का भंडार है, जो Chandrayaan-1 से शुरू होता है।",
  "AS1, CH1, CH2, MOM and MT1 Gallery": "AS1, CH1, CH2, MOM और MT1 गैलरी",

  // Home announcements
  "AstroSat Data from few payloads is also released through ISSDC's portal PRADAN by providing additional features like Bulk Download etc.":
    "AstroSat के कुछ पेलोड्स का डेटा ISSDC के पोर्टल PRADAN के माध्यम से भी जारी किया गया है, जिसमें बल्क डाउनलोड जैसी अतिरिक्त सुविधाएँ उपलब्ध हैं।",
  "Aditya-L1 Data Released by Dr Somanath S, Secretary DOS/ Chairman ISRO during National Meet on 06th Jan 2025 at ISRO Headquarters, Bengaluru.":
    "डॉ. सोमनाथ एस., सचिव DOS/अध्यक्ष ISRO द्वारा 06 जनवरी 2025 को ISRO मुख्यालय, बेंगलुरु में राष्ट्रीय बैठक के दौरान Aditya-L1 डेटा जारी किया गया।",
  "Chandrayaan-3 Data Released by Hon'ble MoS (Space), Dr Jitendra Singh during National Space Day 2024 at Bharat Mandapam, New Delhi.":
    "माननीय राज्य मंत्री (अंतरिक्ष), डॉ. जितेंद्र सिंह द्वारा 2024 के राष्ट्रीय अंतरिक्ष दिवस पर भारत मंडपम, नई दिल्ली में Chandrayaan-3 डेटा जारी किया गया।",
  "ISRO planned to release the Chandrayaan-2 data continuously without any specific Lock-in period.":
    "ISRO ने Chandrayaan-2 डेटा को किसी विशिष्ट लॉक-इन अवधि के बिना लगातार जारी करने की योजना बनाई है।",
  "Chandrayaan-2 Science and Data Product documents: During the inaugural session of Lunar Science Workshop, Chairman, ISRO released three documents on Chandrayaan-2 related to the science results and data products on 06th September 2021.":
    "Chandrayaan-2 विज्ञान और डेटा उत्पाद दस्तावेज़: चंद्र विज्ञान कार्यशाला के उद्घाटन सत्र में, ISRO अध्यक्ष ने 06 सितंबर 2021 को Chandrayaan-2 से संबंधित विज्ञान परिणामों और डेटा उत्पादों पर तीन दस्तावेज़ जारी किए।",
  "Chandrayaan-2: Imaging Infrared Spectrometer (IIRS) Second set of Data Released.":
    "Chandrayaan-2: इमेजिंग इन्फ्रारेड स्पेक्ट्रोमीटर (IIRS) डेटा का दूसरा सेट जारी।",
  "Chandrayaan-2: Dual-Frequency SAR Third set of data release.":
    "Chandrayaan-2: दोहरी आवृत्ति वाले SAR डेटा का तीसरा सेट जारी।",
  "Chandrayaan-2: Imaging Infrared Spectrometer (IIRS) Initial data release.":
    "Chandrayaan-2: इमेजिंग इन्फ्रारेड स्पेक्ट्रोमीटर (IIRS) प्रारंभिक डेटा जारी।",
  "Chandrayaan-2: CHACE-2 Third data release.": "Chandrayaan-2: CHACE-2 डेटा का तीसरा संस्करण जारी।",
  "AstroSat: SSM: The black hole X-ray binary GRS 1915+105 has shown renewed activity since early July, 2021 after about 100 days of weak activity.":
    "AstroSat: SSM: ब्लैक होल X-रे बाइनरी GRS 1915+105 में जुलाई 2021 की शुरुआत से लगभग 100 दिनों की कम गतिविधि के बाद फिर से सक्रियता देखी गई है।",
  "AstroSat: Light curve of the Black Hole X-ray transient 4U1543-47 as observed by AstroSat Scanning Sky Monitor (SSM) after the recent outburst, until 16 July 2021.":
    "AstroSat: हाल के विस्फोट के बाद AstroSat स्कैनिंग स्काई मॉनिटर (SSM) द्वारा 16 जुलाई 2021 तक ब्लैक होल X-रे ट्रांजिएंट 4U1543-47 का लाइट कर्व।",
  "Chandrayaan-2: Terrain Mapping Camera (TMC-2) Second data release.":
    "Chandrayaan-2: टेरेन मैपिंग कैमरा (TMC-2) डेटा का दूसरा संस्करण जारी।",
  "Chandrayaan-2: Optical High Resolution Camera (OHRC) Second data release.":
    "Chandrayaan-2: ऑप्टिकल हाई रेज़ोल्यूशन कैमरा (OHRC) डेटा का दूसरा संस्करण जारी।",
  "Chandrayaan-2: Dual-Frequency SAR Second data release.":
    "Chandrayaan-2: दोहरी आवृत्ति वाले SAR डेटा का दूसरा संस्करण जारी।",

  // Chat
  "Hello! Welcome to Chat ISSDC. I'm here to help you explore the ISSDC portal, understand its features, and answer your questions about space science and ISRO missions. How can I assist you today?":
    "नमस्ते! Chat ISSDC में आपका स्वागत है। मैं ISSDC पोर्टल को समझने, इसकी सुविधाओं को जानने और अंतरिक्ष विज्ञान तथा ISRO मिशनों से जुड़े आपके प्रश्नों का उत्तर देने के लिए यहाँ हूँ। आज मैं आपकी कैसे सहायता कर सकता हूँ?",
  "Ask Chat ISSDC": "Chat ISSDC से पूछें",
  "Ask about ISSDC, data access, or a mission…": "ISSDC, डेटा एक्सेस या किसी मिशन के बारे में पूछें…",
  "Stop generating": "उत्तर रोकें",
  "Send message": "संदेश भेजें",
  "Send message (Enter)": "संदेश भेजें (Enter)",
  "Start voice input": "आवाज़ से प्रश्न लिखें",
  "Stop voice input": "आवाज़ इनपुट रोकें",
  "Voice input is not supported in this browser": "इस ब्राउज़र में आवाज़ इनपुट समर्थित नहीं है",
  "Microphone access was denied": "माइक्रोफ़ोन की अनुमति नहीं मिली",
  "Speech language: English": "आवाज़ की भाषा: अंग्रेज़ी",
  "Speech language: Hindi": "आवाज़ की भाषा: हिंदी",
  "Clear chat": "चैट साफ़ करें",
  "Minimize chat": "चैट छोटा करें",
  "Minimize": "छोटा करें",
  "Close chat": "चैट बंद करें",
  Close: "बंद करें",
  "Clear this conversation?": "क्या यह बातचीत साफ़ करनी है?",
  "Connecting…": "जुड़ रहा है…",
  "Offline mode · Official sources": "ऑफ़लाइन मोड · आधिकारिक स्रोत",
  "Local AI + live web": "स्थानीय AI + लाइव वेब",
  "Thinking…": "सोच रहा है…",
  "I couldn't generate an answer. Please try again.": "मैं उत्तर नहीं बना सका। कृपया पुनः प्रयास करें।",
  "I couldn't reach the assistant service. Please check that the backend is running and try again.":
    "मैं सहायक सेवा तक नहीं पहुँच सका। कृपया जाँचें कि बैकएंड चल रहा है और पुनः प्रयास करें।",
  "Assistant is typing": "सहायक उत्तर लिख रहा है",
  "Assistant is typing…": "सहायक उत्तर लिख रहा है…",
  "ISSDC source": "ISSDC स्रोत",
  "Open Chat ISSDC": "Chat ISSDC खोलें",
  "Minimize Chat ISSDC": "Chat ISSDC छोटा करें",
  "Expand chat": "चैट बड़ा करें",
  Expand: "बड़ा करें",
  "new message": "नया संदेश",
  Minimized: "छोटा किया गया",

  // Page heroes and section headings
  "Mission archive": "मिशन संग्रह",
  "Data & services": "डेटा और सेवाएँ",
  "Contact & help": "संपर्क और सहायता",
  "News & announcements": "समाचार और घोषणाएँ",
  "Events & webinars": "कार्यक्रम और वेबिनार",
  "About the center": "केंद्र के बारे में",
  "Research & collaboration": "अनुसंधान और सहयोग",
  "GYAAN · Learning portal concept": "ज्ञान · शिक्षण पोर्टल की संकल्पना",
  "VIGYAAN · Publication portal concept": "विज्ञान · प्रकाशन पोर्टल की संकल्पना",
  "What it can help with": "यह किन कामों में सहायता कर सकता है",
  "How it works": "यह कैसे काम करता है",
  "Good questions": "अच्छे प्रश्न",
  Services: "सेवाएँ",
  "Choose your route": "अपना मार्ग चुनें",
  "Access workflow": "एक्सेस कार्यप्रवाह",
  "Understanding products": "उत्पादों को समझना",
  "Access & use": "एक्सेस और उपयोग",
  "Send a message": "संदेश भेजें",
  Directory: "निर्देशिका",
  "Help centre": "सहायता केंद्र",
  "Research themes": "अनुसंधान विषय",
  Collaboration: "सहयोग",
  "Proposal process": "प्रस्ताव प्रक्रिया",
  Opportunities: "अवसर",
  "From the archive": "संग्रह से",
  "Browse records": "रिकॉर्ड देखें",
  "Submission workflow": "सबमिशन कार्यप्रवाह",
  "For authors": "लेखकों के लिए",
  "Learning pathways": "शिक्षण मार्ग",
  "Mission explainers": "मिशन व्याख्याएँ",
  "For educators": "शिक्षकों के लिए",
  "The archive lifecycle": "संग्रह जीवनचक्र",
  "Who it serves": "यह किसकी सेवा करता है",
  "Selected milestones": "चयनित मील के पत्थर",
  Mandate: "जनादेश",

  // Shared UI
  Breadcrumb: "ब्रेडक्रंब",
  Filter: "फ़िल्टर",
  Open: "खोलें",
  enabled: "सक्षम",
  disabled: "अक्षम",

  // Chat window and messages
  "Suggested questions": "सुझाए गए प्रश्न",
  Clear: "साफ़ करें",
  Cancel: "रद्द करें",
  "Reset conversation": "बातचीत रीसेट करें",
  "AI assistant · verify with": "AI सहायक · पुष्टि करें",
  Online: "ऑनलाइन",
  chunks: "खंड",
  "ISSDC Assistant": "ISSDC सहायक",
  "to send ·": "भेजने के लिए ·",
  "for a new line": "नई पंक्ति के लिए",
  "Sources from official pages": "आधिकारिक पृष्ठों से स्रोत",
  "Copy answer": "उत्तर कॉपी करें",
  Copy: "कॉपी करें",
  Copied: "कॉपी हो गया",
  Retry: "पुनः प्रयास करें",
  "Your question was kept in the chat history.": "आपका प्रश्न चैट इतिहास में सुरक्षित रखा गया है।",
  "Local AI": "स्थानीय AI",
  Demo: "डेमो",
  "Generated by the local open-source Qwen2.5-1.5B model":
    "स्थानीय ओपन-सोर्स Qwen2.5-1.5B मॉडल द्वारा निर्मित",
  "No OpenAI key configured — extractive demo answer":
    "OpenAI कुंजी कॉन्फ़िगर नहीं है — निष्कर्षण आधारित डेमो उत्तर",
  "What is ISSDC?": "ISSDC क्या है?",
  "How can I access scientific data?": "मैं वैज्ञानिक डेटा कैसे प्राप्त कर सकता हूँ?",
  "What is PRADAN?": "PRADAN क्या है?",
  "Tell me about Chandrayaan missions.": "मुझे चंद्रयान मिशनों के बारे में बताएं।",
  "How do I navigate the ISSDC portal?": "मैं ISSDC पोर्टल में कैसे नेविगेट करूँ?",
  "What is AstroSat?": "AstroSat क्या है?",

  // Search overlay
  "Quick destinations": "त्वरित गंतव्य",
  "Try asking": "पूछकर देखें",
  "Search across the concept portal": "संकल्पना पोर्टल में खोजें",
  "Indexed across the concept portal": "संकल्पना पोर्टल में अनुक्रमित",
  "to navigate": "नेविगेट करने के लिए",
  "to open": "खोलने के लिए",
  "Try a mission name, a data service, or a document title.":
    "मिशन का नाम, डेटा सेवा या दस्तावेज़ शीर्षक आज़माएँ।",
  Pages: "पृष्ठ",
  Updates: "अपडेट",
  Documents: "दस्तावेज़",
  Publications: "प्रकाशन",
  Events: "कार्यक्रम",

  // Accessibility panel
  "Accessibility Tools": "सुगम्यता उपकरण",
  "Close accessibility tools": "सुगम्यता उपकरण बंद करें",
  "Contrast +": "कंट्रास्ट +",
  "Bigger Font": "बड़ा फ़ॉन्ट",
  Cursor: "कर्सर",
  "Highlight Link": "लिंक हाइलाइट करें",
  "Text Spacing": "टेक्स्ट स्पेसिंग",
  "Friendly Font": "अनुकूल फ़ॉन्ट",
  "Line Height": "लाइन हाइट",
  "Text Align": "टेक्स्ट संरेखण",
  "Toggle Videos": "वीडियो टॉगल करें",
  "Toggle Tooltips": "टूलटिप टॉगल करें",
  Reset: "रीसेट",
  Reload: "पुनः लोड",
  "Font size": "फ़ॉन्ट आकार",
  "High contrast": "उच्च कंट्रास्ट",
  "Large cursor": "बड़ा कर्सर",
  "Highlight links": "लिंक हाइलाइट करें",
  "Text spacing": "टेक्स्ट स्पेसिंग",
  "Friendly font": "अनुकूल फ़ॉन्ट",
  "Line height": "लाइन हाइट",
  "Left text alignment": "बाएँ टेक्स्ट संरेखण",
  "Background videos": "पृष्ठभूमि वीडियो",
  Tooltips: "टूलटिप",
  "Accessibility settings reset": "सुगम्यता सेटिंग्स रीसेट की गईं",

  // Page hero copy
  "The data center behind India’s": "भारत के",
  "space science missions.": "अंतरिक्ष विज्ञान मिशनों के पीछे का डेटा केंद्र।",
  "The Indian Space Science Data Center (ISSDC) provides data ingestion, processing, archival and dissemination services to the global science community for the science missions of ISRO. It is located at the Indian Deep Space Network (IDSN) Byalalu campus of ISTRAC/ISRO.":
    "भारतीय अंतरिक्ष विज्ञान डेटा केंद्र (ISSDC) ISRO के विज्ञान मिशनों के लिए वैश्विक वैज्ञानिक समुदाय को डेटा अंतर्ग्रहण, प्रसंस्करण, अभिलेखन और प्रसार सेवाएँ प्रदान करता है। यह ISTRAC/ISRO के भारतीय गहन अंतरिक्ष नेटवर्क (IDSN) ब्यालालु परिसर में स्थित है।",
  "About ISSDC": "ISSDC के बारे में",
  "Explore data services": "डेटा सेवाएँ देखें",
  "Official about page": "आधिकारिक परिचय पृष्ठ",
  "Ask in plain language.": "सरल भाषा में पूछें।",
  "Verify at the source.": "स्रोत पर पुष्टि करें।",
  "The virtual assistant helps you explore ISSDC missions, data services and portal navigation. It is grounded in indexed official material and cites its sources. It is a discovery aid, not an official authority.":
    "वर्चुअल सहायक ISSDC मिशनों, डेटा सेवाओं और पोर्टल नेविगेशन को समझने में आपकी सहायता करता है। यह अनुक्रमित आधिकारिक सामग्री पर आधारित है और अपने स्रोतों का उल्लेख करता है। यह खोज में सहायक है, आधिकारिक प्राधिकरण नहीं।",
  "Open the assistant": "सहायक खोलें",
  "Find the right": "सही",
  "point of contact.": "संपर्क बिंदु खोजें।",
  "ISSDC is located at the Indian Deep Space Network (IDSN) Byalalu campus of ISTRAC/ISRO. Use the directory below for institutional contacts, or the official contact page for verified email addresses.":
    "ISSDC ISTRAC/ISRO के भारतीय गहन अंतरिक्ष नेटवर्क (IDSN) ब्यालालु परिसर में स्थित है। संस्थागत संपर्कों के लिए नीचे दी गई निर्देशिका का उपयोग करें, या सत्यापित ईमेल पतों के लिए आधिकारिक संपर्क पृष्ठ देखें।",
  "Contact & Help": "संपर्क और सहायता",
  "Official contact page": "आधिकारिक संपर्क पृष्ठ",
  "Data access help": "डेटा एक्सेस सहायता",
  "From observation": "अवलोकन से",
  "to analysis-ready data.": "विश्लेषण-योग्य डेटा तक।",
  "ISSDC acquires, processes, archives and disseminates data from Indian space science missions. This page maps the services, the access routes and the standards that make the archive usable.":
    "ISSDC भारतीय अंतरिक्ष विज्ञान मिशनों से डेटा प्राप्त करता है, उसका प्रसंस्करण और अभिलेखन करता है तथा उसे प्रसारित करता है। यह पृष्ठ सेवाओं, एक्सेस मार्गों और उन मानकों को दर्शाता है जो संग्रह को उपयोगी बनाते हैं।",
  "Open PRADAN": "PRADAN खोलें",
  "Data guides & handbooks": "डेटा गाइड और हैंडबुक",
  "Read the handbook": "हैंडबुक पढ़ें",
  "before the dataset.": "डेटासेट से पहले।",
  "Mission brochures, payload handbooks, data guides, proposal documents and research papers from the ISSDC archive. Every document here opens the official PDF hosted on issdc.gov.in.":
    "ISSDC संग्रह से मिशन ब्रोशर, पेलोड हैंडबुक, डेटा गाइड, प्रस्ताव दस्तावेज़ और शोध पत्र। यहाँ का प्रत्येक दस्तावेज़ issdc.gov.in पर होस्ट किया गया आधिकारिक PDF खोलता है।",
  "Official document archive": "आधिकारिक दस्तावेज़ संग्रह",
  "Learn together,": "साथ में सीखें,",
  "online or on campus.": "ऑनलाइन या परिसर में।",
  "A sample calendar of data walkthroughs, science talks, workshops and author clinics for the ISSDC concept portal. These entries are illustrative — confirm real events through official channels.":
    "ISSDC संकल्पना पोर्टल के लिए डेटा वॉकथ्रू, विज्ञान वार्ता, कार्यशालाओं और लेखक क्लिनिक का नमूना कैलेंडर। ये प्रविष्टियाँ उदाहरण हैं — वास्तविक कार्यक्रमों की पुष्टि आधिकारिक माध्यमों से करें।",
  "Understand the mission": "मिशन को समझें",
  "GYAAN is a concept learning space for students and educators. It brings mission explainers, guided pathways and classroom-ready material together with the ISSDC archive. All learning content here is illustrative.":
    "GYAAN छात्रों और शिक्षकों के लिए एक संकल्पना शिक्षण स्थान है। यह मिशन व्याख्याओं, निर्देशित मार्गों और कक्षा-उपयोगी सामग्री को ISSDC संग्रह के साथ लाता है। यहाँ की सभी शिक्षण सामग्री उदाहरण है।",
  "Browse missions": "मिशन देखें",
  "Every mission leaves": "हर मिशन छोड़ता है",
  "a scientific record.": "एक वैज्ञानिक रिकॉर्ड।",
  "Browse lunar, planetary, astronomy, solar, Earth-science and technology missions whose data is archived and served by ISSDC. Each mission page links to the official mission information and the appropriate data route.":
    "चंद्र, ग्रहीय, खगोल विज्ञान, सौर, पृथ्वी-विज्ञान और प्रौद्योगिकी मिशनों को देखें जिनका डेटा ISSDC द्वारा अभिलेखित और उपलब्ध कराया जाता है। प्रत्येक मिशन पृष्ठ आधिकारिक मिशन जानकारी और उपयुक्त डेटा मार्ग से जुड़ता है।",
  "Data available": "उपलब्ध डेटा",
  Categories: "श्रेणियाँ",
  "Official updates,": "आधिकारिक अपडेट,",
  "clearly separated from previews.": "पूर्वावलोकनों से स्पष्ट रूप से अलग।",
  "Data releases and mission notes are reproduced from official ISSDC announcements with direct source links. Interface previews are marked as sample content and are not official announcements.":
    "डेटा रिलीज़ और मिशन नोट्स आधिकारिक ISSDC घोषणाओं से सीधे स्रोत लिंक के साथ प्रस्तुत किए गए हैं। इंटरफ़ेस पूर्वावलोकन नमूना सामग्री के रूप में चिह्नित हैं और आधिकारिक घोषणाएँ नहीं हैं।",
  "Science that starts": "विज्ञान जो शुरू होता है",
  "with the archive.": "संग्रह के साथ।",
  "ISSDC data supports lunar and planetary science, high-energy astrophysics, solar physics, Earth observation and archive engineering. Explore research themes, collaboration routes and the proposal process.":
    "ISSDC डेटा चंद्र और ग्रहीय विज्ञान, उच्च-ऊर्जा खगोल भौतिकी, सौर भौतिकी, पृथ्वी अवलोकन और संग्रह इंजीनियरिंग का समर्थन करता है। अनुसंधान विषयों, सहयोग मार्गों और प्रस्ताव प्रक्रिया का अन्वेषण करें।",
  "Indexed papers": "अनुक्रमित पत्र",
  "Archive standard": "संग्रह मानक",
  "Science archive": "विज्ञान संग्रह",
  "Search the whole concept portal": "पूरे संकल्पना पोर्टल में खोजें",
  "Search missions, updates, official documents, publications, events and portal pages from one place.":
    "मिशन, अपडेट, आधिकारिक दस्तावेज़, प्रकाशन, कार्यक्रम और पोर्टल पृष्ठ एक ही स्थान से खोजें।",
  "Search missions, updates, official documents, publications, events and portal pages from one place. For a quick overlay from any page, press ":
    "एक ही स्थान से मिशन, अपडेट, आधिकारिक दस्तावेज़, प्रकाशन, कार्यक्रम और पोर्टल पृष्ठ खोजें। किसी भी पृष्ठ से त्वरित ओवरले के लिए दबाएँ ",
  "Where mission data": "जहाँ मिशन डेटा",
  "becomes research.": "अनुसंधान बनता है।",
  "VIGYAAN is a concept publication space for research built on Indian space science data. Browse records, connect papers to missions, and follow a transparent manuscript workflow. Sample records are clearly marked.":
    "VIGYAAN भारतीय अंतरिक्ष विज्ञान डेटा पर आधारित अनुसंधान के लिए एक संकल्पना प्रकाशन स्थान है। रिकॉर्ड देखें, पत्रों को मिशनों से जोड़ें और पारदर्शी पांडुलिपि कार्यप्रवाह का पालन करें। नमूना रिकॉर्ड स्पष्ट रूप से चिह्नित हैं।",

  // Section headings
  "One home for mission data, documentation and long-term reuse":
    "मिशन डेटा, दस्तावेज़ीकरण और दीर्घकालिक पुनः उपयोग के लिए एक स्थान",
  "ISSDC is designed to support all planetary, lunar and space science missions of ISRO, with an architecture that stays scalable and resilient as missions accumulate.":
    "ISSDC को ISRO के सभी ग्रहीय, चंद्र और अंतरिक्ष विज्ञान मिशनों के समर्थन के लिए डिज़ाइन किया गया है, ऐसी संरचना के साथ जो मिशनों के बढ़ने पर भी स्केलेबल और सुदृढ़ रहती है।",
  "From instrument telemetry to open science":
    "उपकरण टेलीमेट्री से खुली विज्ञान तक",
  "Each stage adds context, quality and usability — while preserving the original observation.":
    "प्रत्येक चरण संदर्भ, गुणवत्ता और उपयोगिता जोड़ता है — मूल अवलोकन को सुरक्षित रखते हुए।",
  "Built for science teams, open to the community":
    "विज्ञान दलों के लिए निर्मित, समुदाय के लिए खुला",
  "Access conditions vary by mission and product, but the center's purpose is consistent: make Indian space science data usable and reusable.":
    "एक्सेस शर्तें मिशन और उत्पाद के अनुसार भिन्न होती हैं, लेकिन केंद्र का उद्देश्य एक ही है: भारतीय अंतरिक्ष विज्ञान डेटा को उपयोगी और पुनः उपयोग योग्य बनाना।",
  "A growing scientific record": "बढ़ता वैज्ञानिक रिकॉर्ड",
  "Launch dates are taken from official mission information. This is a selected timeline, not a complete institutional history.":
    "प्रक्षेपण तिथियाँ आधिकारिक मिशन जानकारी से ली गई हैं। यह एक चयनित समयरेखा है, संस्था का पूर्ण इतिहास नहीं।",
  "A guide to the archive, not a replacement for it":
    "संग्रह के लिए मार्गदर्शक, उसका प्रतिस्थापन नहीं",
  "Use the assistant to find your bearings, then follow the source links to official pages and documents.":
    "सहायक का उपयोग करके दिशा पाएँ, फिर आधिकारिक पृष्ठों और दस्तावेज़ों के स्रोत लिंक का पालन करें।",
  "Retrieval first, then a careful answer":
    "पहले पुनर्प्राप्ति, फिर सावधानीपूर्वक उत्तर",
  "The assistant is designed to keep answers close to the indexed source material rather than relying on general memory.":
    "सहायक सामान्य स्मृति पर निर्भर होने के बजाय उत्तरों को अनुक्रमित स्रोत सामग्री के करीब रखने के लिए डिज़ाइन किया गया है।",
  "Start with something specific": "किसी विशिष्ट विषय से शुरू करें",
  "Questions that name a mission, service or task tend to produce the most useful answers.":
    "जिन प्रश्नों में मिशन, सेवा या कार्य का नाम होता है, उनसे सबसे उपयोगी उत्तर मिलते हैं।",
  "A frontend-only contact demonstration":
    "केवल फ्रंटएंड वाला संपर्क प्रदर्शन",
  "This form validates locally and shows a confirmation. It does not send email or store data on a server.":
    "यह फ़ॉर्म स्थानीय रूप से सत्यापन करता है और पुष्टि दिखाता है। यह ईमेल नहीं भेजता और सर्वर पर डेटा संग्रहीत नहीं करता।",
  "Institutional contacts": "संस्थागत संपर्क",
  "Names, roles and phone numbers reproduced from the official ISSDC contact page.":
    "आधिकारिक ISSDC संपर्क पृष्ठ से नाम, भूमिकाएँ और फ़ोन नंबर प्रस्तुत किए गए हैं।",
  "Answers to common questions": "सामान्य प्रश्नों के उत्तर",
  "Data access, PRADAN, ISDA and the meaning of an account.":
    "डेटा एक्सेस, PRADAN, ISDA और खाते का अर्थ।",
  "The routes into the archive": "संग्रह तक पहुँचने के मार्ग",
  "Each service serves a different need. The same mission can appear in more than one place depending on the product and access conditions.":
    "प्रत्येक सेवा एक अलग आवश्यकता पूरी करती है। उत्पाद और एक्सेस शर्तों के आधार पर एक ही मिशन एक से अधिक स्थानों पर दिख सकता है।",
  "Where to begin depends on who you are":
    "कहाँ से शुरू करें यह इस पर निर्भर करता है कि आप कौन हैं",
  "The archive serves principal investigators, scientists, students and the public with different levels of access.":
    "संग्रह प्रमुख अन्वेषकों, वैज्ञानिकों, छात्रों और आम जनता को अलग-अलग स्तर की पहुँच के साथ सेवा देता है।",
  "Five steps from question to dataset":
    "प्रश्न से डेटासेट तक पाँच चरण",
  "A general route for new users. Always confirm the current process on the official mission page or PRADAN.":
    "नए उपयोगकर्ताओं के लिए सामान्य मार्ग। वर्तमान प्रक्रिया की पुष्टि सदैव आधिकारिक मिशन पृष्ठ या PRADAN पर करें।",
  "What data product levels mean": "डेटा उत्पाद स्तरों का अर्थ",
  "Specific definitions vary by mission. These are common conventions used across planetary and space science archives.":
    "विशिष्ट परिभाषाएँ मिशन के अनुसार भिन्न होती हैं। ये ग्रहीय और अंतरिक्ष विज्ञान संग्रहों में उपयोग की जाने वाली सामान्य परंपराएँ हैं।",
  "What you should know before downloading":
    "डाउनलोड करने से पहले क्या जानना चाहिए",
  "A short checklist for a smooth experience with the archive.":
    "संग्रह के साथ सहज अनुभव के लिए एक संक्षिप्त चेकलिस्ट।",
  "Choose a path and follow it through": "मार्ग चुनें और उसका पालन करें",
  "Each pathway combines mission context, instruments and a route to real archive documentation. Sample content.":
    "प्रत्येक मार्ग मिशन संदर्भ, उपकरणों और वास्तविक संग्रह दस्तावेज़ीकरण के मार्ग को जोड़ता है। नमूना सामग्री।",
  "Start with a mission you are curious about":
    "उस मिशन से शुरू करें जिसके बारे में आप जानना चाहते हैं",
  "Short introductions connect the science question to the spacecraft, instruments and data.":
    "संक्षिप्त परिचय विज्ञान प्रश्न को अंतरिक्ष यान, उपकरणों और डेटा से जोड़ते हैं।",
  "Bring the archive into the classroom":
    "संग्रह को कक्षा में लाएँ",
  "Use these concept resources to structure a lesson, club activity or guided reading session.":
    "पाठ, क्लब गतिविधि या निर्देशित पठन सत्र की रूपरेखा के लिए इन संकल्पना संसाधनों का उपयोग करें।",
  "Six windows into the archive": "संग्रह में छह खिड़कियाँ",
  "Each theme connects a set of missions, instruments and data products to open scientific questions.":
    "प्रत्येक विषय मिशनों, उपकरणों और डेटा उत्पादों के समूह को खुले वैज्ञानिक प्रश्नों से जोड़ता है।",
  "Four ways to work with the archive":
    "संग्रह के साथ काम करने के चार तरीके",
  "The right route depends on your role, the mission and the level of data access you need.":
    "सही मार्ग आपकी भूमिका, मिशन और आवश्यक डेटा एक्सेस स्तर पर निर्भर करता है।",
  "From science question to approved access":
    "विज्ञान प्रश्न से स्वीकृत एक्सेस तक",
  "This is a general route. Each mission publishes its own announcements, eligibility rules and deadlines.":
    "यह एक सामान्य मार्ग है। प्रत्येक मिशन अपनी घोषणाएँ, पात्रता नियम और समय-सीमाएँ प्रकाशित करता है।",
  "Current-looking calls, clearly labelled":
    "वर्तमान जैसी दिखने वाली कॉल, स्पष्ट रूप से चिह्नित",
  "These concept listings show how proposal opportunities could be presented. Verify every cycle on the official site.":
    "ये संकल्पना सूचियाँ दिखाती हैं कि प्रस्ताव अवसर कैसे प्रस्तुत किए जा सकते हैं। प्रत्येक चक्र की पुष्टि आधिकारिक साइट पर करें।",
  "Research using Indian mission data": "भारतीय मिशन डेटा का उपयोग करते हुए अनुसंधान",
  "Selected official papers hosted by ISSDC. The full browse experience lives in VIGYAAN.":
    "ISSDC द्वारा होस्ट किए गए चयनित आधिकारिक पत्र। पूर्ण ब्राउज़ अनुभव VIGYAAN में है।",
  "Research connected to the archive": "संग्रह से जुड़ा अनुसंधान",
  "Official papers hosted by ISSDC appear alongside clearly marked sample records used to demonstrate the interface.":
    "ISSDC द्वारा होस्ट किए गए आधिकारिक पत्र इंटरफ़ेस प्रदर्शित करने के लिए स्पष्ट रूप से चिह्नित नमूना रिकॉर्ड के साथ दिखाई देते हैं।",
  "A transparent path from draft to publication":
    "ड्राफ़्ट से प्रकाशन तक पारदर्शी मार्ग",
  "The concept workflow mirrors common editorial stages, with every step visible to the author.":
    "संकल्पना कार्यप्रवाह सामान्य संपादकीय चरणों को दर्शाता है, जिसमें प्रत्येक चरण लेखक को दिखाई देता है।",
  "Publish with the mission context intact":
    "मिशन संदर्भ को सुरक्षित रखते हुए प्रकाशित करें",
  "VIGYAAN is designed to keep the link between a paper, its data and the mission that produced it.":
    "VIGYAAN एक पत्र, उसके डेटा और उसे उत्पन्न करने वाले मिशन के बीच संबंध बनाए रखने के लिए डिज़ाइन किया गया है।",
};

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (english: string, hindi?: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language === "hi" ? "hi" : "en";
    document.documentElement.dataset.language = language;
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage may be disabled; the in-memory language still works.
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const t = (english: string, hindi?: string) => {
      if (language !== "hi") return english;
      return hindi ?? HI[english] ?? english;
    };
    return {
      language,
      setLanguage: setLanguageState,
      toggleLanguage: () => setLanguageState((current) => (current === "hi" ? "en" : "hi")),
      t,
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}

/**
 * Translate strings nested inside JSX without forcing every page to rewrite
 * its content. Unknown strings are returned unchanged.
 */
export function translateNode(node: ReactNode, t: (english: string) => string): ReactNode {
  if (typeof node === "string") return t(node);
  if (Array.isArray(node)) {
    return node.map((child, index) => (
      <Fragment key={index}>{translateNode(child, t)}</Fragment>
    ));
  }
  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };
    if (props.children !== undefined) {
      return cloneElement(node, { children: translateNode(props.children, t) });
    }
  }
  return node;
}
