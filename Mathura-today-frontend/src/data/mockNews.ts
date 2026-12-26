import type {
  EditionOption,
  NewsArticle,
  NewsCategory,
  PhotoGalleryItem,
  VideoNewsItem,
} from '../types/news';

export const NEWS_CATEGORIES: NewsCategory[] = [
  { id: 'uttar-pradesh', label: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' }, slug: 'uttar-pradesh' },
  { id: 'national', label: { hi: 'देश', en: 'National' }, slug: 'national' },
  { id: 'international', label: { hi: 'विदेश', en: 'International' }, slug: 'international' },
  { id: 'politics', label: { hi: 'राजनीति', en: 'Politics' }, slug: 'politics' },
  { id: 'sports', label: { hi: 'खेल', en: 'Sports' }, slug: 'sports' },
  { id: 'education', label: { hi: 'शिक्षा', en: 'Education' }, slug: 'education' },
  { id: 'business', label: { hi: 'व्यापार', en: 'Business' }, slug: 'business' },
  { id: 'technology', label: { hi: 'तकनीक', en: 'Technology' }, slug: 'technology' },
  { id: 'entertainment', label: { hi: 'मनोरंजन', en: 'Entertainment' }, slug: 'entertainment' },
];

export const EDITIONS: EditionOption[] = [
  { id: 'all', label: { hi: 'सभी संस्करण', en: 'All Editions' } },
  { id: 'up', label: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' } },
  { id: 'delhi-ncr', label: { hi: 'दिल्ली-एनसीआर', en: 'Delhi-NCR' } },
  { id: 'national', label: { hi: 'राष्ट्रीय', en: 'National' } },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'art-1',
    slug: 'parliament-winter-session-digital-infrastructure-bill',
    title: {
      hi: 'संसद में डिजिटल ढांचे और ग्रामीण कनेक्टिविटी को मजबूत करने वाले नए विधेयक पर व्यापक चर्चा',
      en: 'Parliament Holds Comprehensive Debate on New Bill to Strengthen Digital Infrastructure and Rural Connectivity',
    },
    subtitle: {
      hi: 'केंद्र सरकार ने देश के हर पंचायत स्तर तक हाई-स्पीड फाइबर नेटवर्क पहुंचाने का नया रोडमैप पेश किया',
      en: 'Union government presents a fresh roadmap to extend high-speed optical fibre networks to every gram panchayat',
    },
    summary: {
      hi: 'नई दिल्ली में संसद के सत्र के दौरान डिजिटल इंडिया के अगले चरण और ग्रामीण ब्रॉडबैंड विस्तार पर महत्वपूर्ण प्रस्ताव रखा गया। इससे उत्तर प्रदेश समेत कई राज्यों के लाखों छात्रों और छोटे व्यापारियों को सीधा लाभ मिलेगा।',
      en: 'During the ongoing Parliament session in New Delhi, lawmakers reviewed a major proposal on rural broadband expansion under the next phase of Digital India, aimed at benefiting students and small enterprises across Uttar Pradesh and other states.',
    },
    content: {
      hi: [
        'नई दिल्ली। संसद में आज डिजिटल बुनियादी ढांचे के विस्तार और ग्राम पंचायतों को तेज़ इंटरनेट नेटवर्क से जोड़ने के उद्देश्य से लाए गए नए प्रस्ताव पर विस्तृत चर्चा हुई। संचार मंत्रालय की ओर से पेश आंकड़ों के अनुसार आगामी अठारह महीनों में एक लाख से अधिक नए ग्रामीण केंद्रों को ऑप्टिकल फाइबर से जोड़ा जाएगा।',
        'चर्चा के दौरान शिक्षा, ई-गवर्नेंस और कृषि मंडी नेटवर्क को डिजिटल माध्यम से जोड़ने पर विशेष बल दिया गया। सरकार का कहना है कि तेज़ और किफायती इंटरनेट सुविधा से छोटे शहरों और कस्बों में स्टार्टअप और डिजिटल रोजगार के नए अवसर तैयार होंगे।',
        'विपक्षी दलों ने भी साइबर सुरक्षा और डेटा संरक्षण के कड़े मानक सुनिश्चित करने का सुझाव दिया, जिस पर संबंधित मंत्रालय ने तकनीकी ऑडिट और स्थानीय डेटा केंद्रों की सुरक्षा बढ़ाने का आश्वासन दिया।',
      ],
      en: [
        'New Delhi. Parliament today held an extensive debate on a new legislative proposal designed to expand digital infrastructure and connect village panchayats to high-speed broadband. According to figures tabled by the Communications Ministry, more than 100,000 additional rural hubs will be linked via optical fibre over the next 18 months.',
        'Speakers emphasized integrating public schools, e-governance portals, and agricultural mandis onto reliable high-bandwidth networks. Officials stated that affordable connectivity in tier-3 towns and villages will accelerate local entrepreneurship and digital services.',
        'Opposition members urged strict cybersecurity safeguards and citizen data protection standards, prompting the ministry to commit to periodic security audits and upgraded regional data centres.',
      ],
    },
    categoryId: 'national',
    categoryLabel: { hi: 'देश', en: 'National' },
    region: { hi: 'नई दिल्ली', en: 'New Delhi' },
    imageUrl: '/images/news-national.jpg',
    imageCaption: {
      hi: 'नई दिल्ली स्थित संसद परिसर और कर्तव्य पथ का दृश्य।',
      en: 'View of the Parliament complex and Kartavya Path in New Delhi.',
    },
    authorName: { hi: 'राजेश शुक्ला', en: 'Rajesh Shukla' },
    authorRole: { hi: 'वरिष्ठ संवाददाता', en: 'Senior Correspondent' },
    publishedAt: { hi: '15 मिनट पहले', en: '15 mins ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    isBreaking: true,
    isFeatured: true,
    isTrending: true,
    viewsCount: 18420,
    status: 'published',
  },
  {
    id: 'art-2',
    slug: 'lucknow-metro-phase-2-and-expressway-corridor',
    title: {
      hi: 'लखनऊ मेट्रो के दूसरे चरण और पूर्वांचल लिंक एक्सप्रेसवे को मिली रफ्तार, 12 नए स्टेशन प्रस्तावित',
      en: 'Lucknow Metro Phase 2 and Purvanchal Link Corridor Gain Momentum with 12 Proposed Stations',
    },
    subtitle: {
      hi: 'राजधानी में यातायात दबाव कम करने के लिए चारबाग से बसंत कुंज तक नया रूट जल्द शुरू होगा',
      en: 'New Charbagh-to-Basant Kunj metro corridor aims to ease daily congestion across old Lucknow',
    },
    summary: {
      hi: 'उत्तर प्रदेश की राजधानी लखनऊ में सार्वजनिक परिवहन को आधुनिक बनाने की दिशा में बड़ा कदम उठाया गया है। नए मेट्रो कॉरिडोर और लिंक एक्सप्रेसवे से आसपास के जिलों का सफर आधे समय में पूरा हो सकेगा।',
      en: 'Public transit in Uttar Pradesh’s capital is set for a major upgrade as work accelerates on the second phase of Lucknow Metro and adjoining expressway links, cutting travel times to neighbouring districts nearly in half.',
    },
    content: {
      hi: [
        'लखनऊ। उत्तर प्रदेश सरकार और मेट्रो रेल कॉर्पोरेशन की संयुक्त समीक्षा बैठक में लखनऊ मेट्रो के दूसरे चरण के कार्य को समयबद्ध तरीके से पूरा करने का निर्देश दिया गया। नए रूट में पुराने लखनऊ के प्रमुख बाजारों और आवासीय क्षेत्रों को जोड़ा जाएगा।',
        'अधिकारियों के अनुसार चारबाग से बसंत कुंज के बीच प्रस्तावित 12 स्टेशनों के लिए भूमि सर्वेक्षण पूरा हो चुका है। इसके साथ ही पूर्वांचल और अवध क्षेत्र के औद्योगिक गलियारों को जोड़ने वाले लिंक मार्ग पर भी निर्माण कार्य तेज किया गया है।',
        'स्थानीय व्यापारियों और दैनिक यात्रियों ने इस कदम का स्वागत करते हुए कहा कि मेट्रो विस्तार से जाम की समस्या कम होगी और शहर के पश्चिमी हिस्से में आर्थिक गतिविधियां बढ़ेंगी।',
      ],
      en: [
        'Lucknow. At a joint review meeting between the Uttar Pradesh government and the Metro Rail Corporation, officials directed teams to keep Lucknow Metro Phase 2 on a strict timeline. The corridor will link major markets and residential neighbourhoods in old Lucknow.',
        'Officials confirmed that land surveys for all 12 proposed stations between Charbagh and Basant Kunj have been completed, alongside faster civil work on the link road connecting industrial corridors in Awadh and Purvanchal.',
        'Local traders and daily commuters welcomed the progress, noting that expanded metro access will ease peak-hour bottlenecks and boost commercial activity across western Lucknow.',
      ],
    },
    categoryId: 'uttar-pradesh',
    categoryLabel: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
    region: { hi: 'लखनऊ', en: 'Lucknow' },
    imageUrl: '/images/news-up.jpg',
    imageCaption: {
      hi: 'लखनऊ में आधुनिक मेट्रो और एक्सप्रेसवे बुनियादी ढांचे का दृश्य।',
      en: 'Modern metro rail and expressway infrastructure in Lucknow.',
    },
    authorName: { hi: 'अमित तिवारी', en: 'Amit Tiwari' },
    authorRole: { hi: 'ब्यूरो चीफ, यूपी', en: 'Bureau Chief, UP' },
    publishedAt: { hi: '40 मिनट पहले', en: '40 mins ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    isBreaking: true,
    isTrending: true,
    viewsCount: 14210,
    status: 'published',
  },
  {
    id: 'art-3',
    slug: 'india-cricket-test-series-victory-kanpur-stadium',
    title: {
      hi: 'भारत ने रोमांचक मुकाबले में दर्ज की शानदार जीत, युवा बल्लेबाजों और स्पिनरों का दमदार प्रदर्शन',
      en: 'India Clinches Thrilling Victory as Young Batters and Spinners Shine Under Lights',
    },
    subtitle: {
      hi: 'अंतिम सत्र में सटीक गेंदबाजी के दम पर भारतीय टीम ने सीरीज में अजेय बढ़त हासिल की',
      en: 'Disciplined bowling in the final session seals an unassailable series lead for India',
    },
    summary: {
      hi: 'खचाखच भरे स्टेडियम में खेले गए मुकाबले में भारतीय क्रिकेट टीम ने हरफनमौला खेल का प्रदर्शन किया। कप्तान ने युवा खिलाड़ियों के आत्मविश्वास की सराहना की।',
      en: 'In front of a packed home crowd, the Indian cricket team delivered an all-round performance, with the captain praising the composure shown by emerging players under pressure.',
    },
    content: {
      hi: [
        'कानपुर/मुंबई। भारतीय क्रिकेट टीम ने शानदार टीमवर्क की बदौलत मेहमान टीम के खिलाफ निर्णायक जीत दर्ज की। लक्ष्य का बचाव करते हुए भारतीय स्पिन जोड़ी ने अंतिम दो घंटों में मैच का रुख पूरी तरह पलट दिया।',
        'बल्लेबाजी में शीर्ष क्रम के सधे हुए अर्धशतक और मध्यक्रम की तेज साझेदारी ने टीम को मजबूत स्कोर तक पहुंचाया। मैच के बाद कप्तान ने कहा कि घरेलू परिस्थितियों में धैर्य और अनुशासन सबसे बड़ी ताकत साबित हुए।',
        'आगामी श्रृंखला के लिए चयन समिति अगले सप्ताह बैठक करेगी, जिसमें कई युवा घरेलू खिलाड़ियों को मौका मिलने की संभावना है।',
      ],
      en: [
        'Kanpur/Mumbai. India sealed a memorable victory against the visiting side on the back of cohesive teamwork. Defending a competitive total, the Indian spin duo turned the match decisively during the final two hours.',
        'Earlier, steady half-centuries from the top order and a brisk middle-order partnership laid the foundation for a commanding total. Speaking post-match, the skipper credited patience and bowling discipline in home conditions.',
        'The selection committee is scheduled to meet next week ahead of the upcoming series, where several standout domestic performers are expected to earn call-ups.',
      ],
    },
    categoryId: 'sports',
    categoryLabel: { hi: 'खेल', en: 'Sports' },
    region: { hi: 'राष्ट्रीय', en: 'National' },
    imageUrl: '/images/news-sports.jpg',
    imageCaption: {
      hi: 'रोशनी से नहाए क्रिकेट स्टेडियम में मैच के दौरान उत्साह का माहौल।',
      en: 'Packed cricket stadium under evening floodlights during the match.',
    },
    authorName: { hi: 'विवेक वर्मा', en: 'Vivek Verma' },
    authorRole: { hi: 'खेल संवाददाता', en: 'Sports Correspondent' },
    publishedAt: { hi: '1 घंटा पहले', en: '1 hour ago' },
    readTime: { hi: '2 मिनट', en: '2 min read' },
    isBreaking: true,
    isTrending: true,
    viewsCount: 16900,
    status: 'published',
  },
  {
    id: 'art-4',
    slug: 'up-board-and-university-digital-scholarship-portal',
    title: {
      hi: 'प्रदेश के विश्वविद्यालयों में नई कौशल आधारित शिक्षा और छात्रवृत्ति पोर्टल की शुरुआत',
      en: 'State Universities Launch Skill-Based Curriculum and Unified Digital Scholarship Portal',
    },
    subtitle: {
      hi: 'उच्च शिक्षा विभाग ने स्नातक और तकनीकी पाठ्यक्रमों के लिए एकीकृत ऑनलाइन आवेदन प्रणाली लागू की',
      en: 'Higher Education Department rolls out single-window online tracking for admissions and scholarships',
    },
    summary: {
      hi: 'छात्रों को समय पर छात्रवृत्ति और डिजिटल प्रमाणपत्र उपलब्ध कराने के लिए राज्य उच्च शिक्षा परिषद ने नया पोर्टल शुरू किया है। साथ ही एआई व डेटा साइंस के सर्टिफिकेट कोर्स भी जुड़ेंगे।',
      en: 'To ensure timely scholarship disbursements and digital certificates, the State Higher Education Council has introduced a unified portal alongside new certificate tracks in AI and data science.',
    },
    content: {
      hi: [
        'प्रयागराज। उत्तर प्रदेश के राज्य विश्वविद्यालयों और महाविद्यालयों में पढ़ने वाले लाखों विद्यार्थियों के लिए एकीकृत डिजिटल पोर्टल की शुरुआत कर दी गई है। इसके माध्यम से प्रवेश, परीक्षा परिणाम और छात्रवृत्ति की स्थिति एक ही स्थान पर देखी जा सकेगी।',
        'नई शिक्षा नीति के अनुरूप विश्वविद्यालयों में व्यावहारिक प्रशिक्षण और इंटर्नशिप को अनिवार्य क्रेडिट के रूप में जोड़ा जा रहा है। छोटे जिलों के छात्रों के लिए भी ऑनलाइन ई-लाइब्रेरी निःशुल्क उपलब्ध रहेगी।',
      ],
      en: [
        'Prayagraj. Lakhs of students enrolled across state universities and degree colleges in Uttar Pradesh can now track admissions, exam results, and scholarship applications from a single unified digital portal.',
        'In line with the National Education Policy, hands-on internships and industry skill modules are being integrated as core academic credits, backed by free e-library access for students in smaller districts.',
      ],
    },
    categoryId: 'education',
    categoryLabel: { hi: 'शिक्षा', en: 'Education' },
    region: { hi: 'प्रयागराज', en: 'Prayagraj' },
    imageUrl: '/images/news-education.jpg',
    imageCaption: {
      hi: 'विश्वविद्यालय पुस्तकालय में अध्ययन करते विद्यार्थी।',
      en: 'Students studying together in a modern university library.',
    },
    authorName: { hi: 'नेहा मिश्रा', en: 'Neha Mishra' },
    authorRole: { hi: 'शिक्षा संवाददाता', en: 'Education Correspondent' },
    publishedAt: { hi: '2 घंटे पहले', en: '2 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    isTrending: true,
    viewsCount: 11340,
    status: 'published',
  },
  {
    id: 'art-5',
    slug: 'sensex-nifty-banking-auto-rally-business-update',
    title: {
      hi: 'शेयर बाजार में मजबूती का रुख: बैंकिंग और ऑटो सेक्टर के शेयरों में उछाल से निवेशकों में उत्साह',
      en: 'Markets Extend Winning Streak as Banking and Auto Stocks Lead Broad Rally',
    },
    subtitle: {
      hi: 'सेंसेक्स और निफ्टी सकारात्मक संकेत के साथ बंद, विनिर्माण क्षेत्र के तिमाही नतीजों ने दिया सहारा',
      en: 'Sensex and Nifty close higher on strong domestic institutional inflows and manufacturing output',
    },
    summary: {
      hi: 'घरेलू संस्थागत निवेशकों की लगातार खरीदारी और बेहतर औद्योगिक उत्पादन आंकड़ों के चलते भारतीय शेयर बाजार में लगातार तीसरे दिन बढ़त दर्ज की गई।',
      en: 'Indian equity benchmarks gained for the third straight session on sustained domestic institutional buying and upbeat industrial production figures.',
    },
    content: {
      hi: [
        'मुंबई। भारतीय शेयर बाजार ने आज मजबूत वैश्विक संकेतों और घरेलू अर्थव्यवस्था के स्थिर आंकड़ों के बीच बढ़त के साथ कारोबार बंद किया। प्रमुख बैंकिंग, वाहन और बुनियादी ढांचा कंपनियों के शेयरों में अच्छी खरीदारी देखी गई।',
        'बाजार विशेषज्ञों का मानना है कि ग्रामीण मांग में सुधार और त्योहारी सीजन के बाद भी उपभोक्ता खर्च बने रहने से तीसरी तिमाही के परिणाम उत्साहजनक रहने की उम्मीद है।',
      ],
      en: [
        'Mumbai. Indian equities ended on a firm footing today amid supportive global cues and resilient domestic macro indicators. Heavyweight banking, automobile, and infrastructure counters saw steady accumulation throughout the session.',
        'Analysts noted that improving rural demand and resilient post-festive consumer spending point toward healthy corporate earnings in the upcoming quarterly results.',
      ],
    },
    categoryId: 'business',
    categoryLabel: { hi: 'व्यापार', en: 'Business' },
    region: { hi: 'मुंबई', en: 'Mumbai' },
    imageUrl: '/images/news-business.jpg',
    imageCaption: {
      hi: 'मुंबई का प्रमुख वित्तीय और व्यापारिक केंद्र।',
      en: 'Mumbai’s commercial and financial district skyline.',
    },
    authorName: { hi: 'सौरभ अग्रवाल', en: 'Saurabh Agarwal' },
    authorRole: { hi: 'आर्थिक संवाददाता', en: 'Business Correspondent' },
    publishedAt: { hi: '2 घंटे पहले', en: '2 hours ago' },
    readTime: { hi: '2 मिनट', en: '2 min read' },
    isTrending: true,
    viewsCount: 9850,
    status: 'published',
  },
  {
    id: 'art-6',
    slug: 'india-semiconductor-ai-research-bengaluru-hub',
    title: {
      hi: 'स्वदेशी चिप डिजाइन और हिंदी एआई मॉडल पर भारतीय शोधकर्ताओं को मिली बड़ी सफलता',
      en: 'Indian Researchers Achieve Breakthrough in Indigenous Chip Design and Hindi AI Models',
    },
    subtitle: {
      hi: 'बेंगलुरु और आईआईटी कानपुर के संयुक्त दल ने कम ऊर्जा खपत वाला नया प्रोसेसर मॉड्यूल तैयार किया',
      en: 'Joint team from Bengaluru and IIT Kanpur develops low-power processor module for public infrastructure',
    },
    summary: {
      hi: 'भारतीय तकनीकी संस्थानों और स्टार्टअप्स के सहयोग से स्वदेशी सेमीकंडक्टर डिजाइन और स्थानीय भाषाओं के लिए सुरक्षित एआई टूल्स का सफल परीक्षण किया गया है।',
      en: 'A joint collaboration of premier Indian institutes and startups has validated a low-power domestic chip architecture alongside open language AI tools tuned for Hindi and regional languages.',
    },
    content: {
      hi: [
        'बेंगलुरु/कानपुर। भारत में सेमीकंडक्टर और कृत्रिम बुद्धिमत्ता के क्षेत्र में आत्मनिर्भरता की दिशा में एक उल्लेखनीय उपलब्धि दर्ज की गई है। युवा इंजीनियरों की टीम ने ऐसा प्रोसेसर आर्किटेक्चर विकसित किया है जो स्मार्ट मीटर, स्वास्थ्य उपकरणों और कृषि सेंसर में उपयोग हो सकेगा।',
        'इसके साथ ही हिंदी और अन्य भारतीय भाषाओं में सटीक समाचार अनुवाद, ध्वनि पहचान और शैक्षणिक सामग्री तैयार करने वाले ओपन-सोर्स भाषा मॉडल का भी अनावरण किया गया।',
      ],
      en: [
        'Bengaluru/Kanpur. Researchers have marked a significant milestone in India’s semiconductor and AI self-reliance drive by testing an energy-efficient processor module tailored for smart meters, medical devices, and agricultural sensors.',
        'Alongside the hardware milestone, the consortium unveiled open-source Indian language models built to improve voice recognition, educational content, and accurate Hindi-English translation.',
      ],
    },
    categoryId: 'technology',
    categoryLabel: { hi: 'तकनीक', en: 'Technology' },
    region: { hi: 'राष्ट्रीय', en: 'National' },
    imageUrl: '/images/news-tech.jpg',
    imageCaption: {
      hi: 'आधुनिक तकनीक और सेमीकंडक्टर प्रयोगशाला में कार्यरत भारतीय इंजीनियर।',
      en: 'Indian engineers testing circuit boards and semiconductor modules in a Bengaluru lab.',
    },
    authorName: { hi: 'अंकुर जैन', en: 'Ankur Jain' },
    authorRole: { hi: 'टेक एडिटर', en: 'Technology Editor' },
    publishedAt: { hi: '3 घंटे पहले', en: '3 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    viewsCount: 8740,
    status: 'published',
  },
  {
    id: 'art-7',
    slug: 'varanasi-kashi-agricultural-solar-irrigation-scheme',
    title: {
      hi: 'वाराणसी और पूर्वांचल में सोलर पंप योजना से किसानों की सिंचाई लागत में 60 फीसदी तक की कमी',
      en: 'Solar Irrigation Pumps Cut Farming Water Costs by Up to 60% Across Varanasi and Purvanchal',
    },
    subtitle: {
      hi: 'रबी की फसल के लिए नहरों के साथ-साथ सौर ऊर्जा आधारित सिंचाई केंद्रों का विस्तार',
      en: 'Expanding solar-powered irrigation units bring relief to smallholders ahead of the Rabi harvest',
    },
    summary: {
      hi: 'उत्तर प्रदेश के ग्रामीण इलाकों में सौर ऊर्जा से चलने वाले सिंचाई पंपों की बढ़ती संख्या ने छोटे और सीमांत किसानों को डीजल के भारी खर्च से बड़ी राहत दी है।',
      en: 'Rising adoption of solar water pumps across rural Uttar Pradesh has sharply reduced dependence on expensive diesel generators for small and marginal farmers.',
    },
    content: {
      hi: [
        'वाराणसी। पूर्वांचल के कई जिलों में किसानों ने पारंपरिक डीजल पंपों के बजाय सौर ऊर्जा आधारित सिंचाई प्रणाली को अपनाना शुरू कर दिया है। कृषि विभाग के ताजा सर्वेक्षण के अनुसार इससे प्रति बीघा सिंचाई लागत में भारी कमी आई है।',
        'किसानों का कहना है कि दिन के समय निर्बाध बिजली मिलने से गेहूं, सरसों और सब्जियों की समय पर सिंचाई संभव हो सकी है, जिससे पैदावार बढ़ने की उम्मीद है।',
      ],
      en: [
        'Varanasi. Farmers across several Purvanchal districts are rapidly transitioning from diesel pumps to solar-powered irrigation units. A recent Agriculture Department survey indicates irrigation costs per bigha have dropped substantially.',
        'Growers report that dependable daytime power enables timely watering of wheat, mustard, and vegetable crops, raising expectations for stronger seasonal yields.',
      ],
    },
    categoryId: 'uttar-pradesh',
    categoryLabel: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
    region: { hi: 'वाराणसी', en: 'Varanasi' },
    imageUrl: '/images/news-agriculture.jpg',
    imageCaption: {
      hi: 'सूर्योदय के समय हरे-भरे खेत और सौर सिंचाई व्यवस्था।',
      en: 'Solar-powered irrigation feeding green wheat and mustard fields in Uttar Pradesh at sunrise.',
    },
    authorName: { hi: 'प्रदीप यादव', en: 'Pradeep Yadav' },
    authorRole: { hi: 'ग्रामीण संवाददाता', en: 'Rural Affairs Reporter' },
    publishedAt: { hi: '3 घंटे पहले', en: '3 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    viewsCount: 7620,
    status: 'published',
  },
  {
    id: 'art-8',
    slug: 'hindi-cinema-regional-stories-national-award-festival',
    title: {
      hi: 'भारतीय सिनेमा में क्षेत्रीय और जमीनी कहानियों का बढ़ा दबदबा, फिल्म महोत्सव में कई हिंदी फिल्मों को सम्मान',
      en: 'Rooted Regional Stories Take Centre Stage as Acclaimed Hindi Films Win Festival Honours',
    },
    subtitle: {
      hi: 'लेखकों और नए निर्देशकों ने समाज से जुड़े संवेदनशील विषयों को बड़े पर्दे पर प्रभावी ढंग से उतारा',
      en: 'Emerging writers and filmmakers earn praise for bringing authentic small-town narratives to cinema',
    },
    summary: {
      hi: 'मुंबई में आयोजित राष्ट्रीय फिल्म एवं कला समारोह में छोटे शहरों की पृष्ठभूमि पर बनी हिंदी और क्षेत्रीय फिल्मों ने दर्शकों व समीक्षकों की खूब सराहना बटोरी।',
      en: 'At the national film and cultural awards in Mumbai, Hindi and regional features set in small towns drew acclaim from audiences and critics alike.',
    },
    content: {
      hi: [
        'मुंबई। इस वर्ष के फिल्म एवं सांस्कृतिक महोत्सव में पारिवारिक, सामाजिक और प्रेरणादायक विषयों पर आधारित फिल्मों का विशेष बोलबाला रहा। समीक्षकों ने कहा कि अब दर्शक भव्य सेट के साथ-साथ मजबूत पटकथा को प्राथमिकता दे रहे हैं।',
        'समारोह में उत्तर भारत के कई युवा लेखकों और रंगमंच कलाकारों को भी उनकी उत्कृष्ट रचनात्मकता के लिए सम्मानित किया गया।',
      ],
      en: [
        'Mumbai. Socially grounded dramas and inspiring stories dominated this year’s national film and arts festival. Critics highlighted a clear shift in audience appetite toward strong screenwriting over spectacle alone.',
        'Several young writers and theatre actors from northern India were also felicitated for their creative contributions.',
      ],
    },
    categoryId: 'entertainment',
    categoryLabel: { hi: 'मनोरंजन', en: 'Entertainment' },
    region: { hi: 'मुंबई', en: 'Mumbai' },
    imageUrl: '/images/news-entertainment.jpg',
    imageCaption: {
      hi: 'राष्ट्रीय फिल्म एवं कला महोत्सव के मुख्य मंच की झलक।',
      en: 'Main auditorium stage at the National Film and Cultural Awards.',
    },
    authorName: { hi: 'शालिनी कपूर', en: 'Shalini Kapoor' },
    authorRole: { hi: 'कला एवं संस्कृति संवाददाता', en: 'Arts & Culture Correspondent' },
    publishedAt: { hi: '4 घंटे पहले', en: '4 hours ago' },
    readTime: { hi: '2 मिनट', en: '2 min read' },
    viewsCount: 6890,
    status: 'published',
  },
  {
    id: 'art-9',
    slug: 'assembly-committee-water-conservation-urban-planning-up',
    title: {
      hi: 'प्रदेश में शहरी जल निकासी और पेयजल परियोजनाओं की सर्वदलीय समीक्षा, 15 शहरों को प्राथमिकता',
      en: 'All-Party Panel Reviews Urban Drainage and Clean Drinking Water Projects Across 15 Cities',
    },
    subtitle: {
      hi: 'आगरा, कानपुर, मेरठ और गोरखपुर में अमृत योजना के तहत नई पाइपलाइन व जल शोधन संयंत्र लगेंगे',
      en: 'Agra, Kanpur, Meerut, and Gorakhpur prioritized for new pipelines and treatment plants under AMRUT',
    },
    summary: {
      hi: 'राजनीतिक और प्रशासनिक स्तर पर शहरी बुनियादी सुविधाओं को बेहतर बनाने के लिए विशेष कार्ययोजना को मंजूरी दी गई है।',
      en: 'A special action plan has been cleared to strengthen municipal water supply and stormwater drainage across major urban centres in Uttar Pradesh.',
    },
    content: {
      hi: [
        'लखनऊ। विधानसभा की शहरी विकास समिति की बैठक में राज्य के 15 प्रमुख नगर निगमों में शुद्ध पेयजल आपूर्ति और वर्षा जल संचयन व्यवस्था को मजबूत करने पर सहमति बनी।',
        'सदस्यों ने पारदर्शी निविदा प्रक्रिया और समय पर कार्य पूर्ण करने की निगरानी के लिए हर तिमाही प्रगति रिपोर्ट सार्वजनिक करने का सुझाव दिया।',
      ],
      en: [
        'Lucknow. During a meeting of the Assembly’s Urban Development Committee, legislators agreed on a priority schedule to upgrade drinking water supply and rainwater harvesting across 15 municipal corporations.',
        'Committee members recommended publishing quarterly progress dashboards to ensure transparent tendering and timely execution.',
      ],
    },
    categoryId: 'politics',
    categoryLabel: { hi: 'राजनीति', en: 'Politics' },
    region: { hi: 'लखनऊ', en: 'Lucknow' },
    imageUrl: '/images/news-up.jpg',
    imageCaption: {
      hi: 'प्रदेश के शहरी बुनियादी ढांचे और विकास कार्यों का दृश्य।',
      en: 'Urban infrastructure corridor in Lucknow.',
    },
    authorName: { hi: 'मनोज चतुर्वेदी', en: 'Manoj Chaturvedi' },
    authorRole: { hi: 'राजनीतिक संपादक', en: 'Political Editor' },
    publishedAt: { hi: '4 घंटे पहले', en: '4 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    viewsCount: 6410,
    status: 'published',
  },
  {
    id: 'art-10',
    slug: 'g20-india-clean-energy-global-partnership-summit',
    title: {
      hi: 'वैश्विक स्वच्छ ऊर्जा सम्मेलन में भारत की पहल को मिला व्यापक समर्थन, 18 देशों ने किए समझौते',
      en: '18 Nations Sign Clean Energy Partnerships Backing India’s Global Green Initiative',
    },
    subtitle: {
      hi: 'अंतरराष्ट्रीय सौर गठबंधन और हरित हाइड्रोजन तकनीक साझा करने पर बनी सहमति',
      en: 'Delegates reach consensus on solar grid storage and shared green hydrogen frameworks',
    },
    summary: {
      hi: 'अंतरराष्ट्रीय स्तर पर जलवायु लक्ष्यों को पूरा करने के लिए भारत द्वारा प्रस्तावित किफायती हरित ऊर्जा मॉडल की कई विकासशील और यूरोपीय देशों ने सराहना की।',
      en: 'Developing economies and European partners endorsed India’s affordable clean-energy transition model at the international climate and energy summit.',
    },
    content: {
      hi: [
        'नई दिल्ली / जिनेवा। अंतरराष्ट्रीय स्वच्छ ऊर्जा मंच पर भारत के नेतृत्व में सौर ऊर्जा भंडारण और हरित हाइड्रोजन परिवहन से जुड़े कई द्विपक्षीय समझौतों पर हस्ताक्षर हुए।',
        'कूटनीतिक विश्लेषकों का कहना है कि वैश्विक आपूर्ति श्रृंखला और स्वच्छ ऊर्जा तकनीक में भारत की भूमिका लगातार निर्णायक होती जा रही है।',
      ],
      en: [
        'New Delhi / Geneva. At the Global Clean Energy Forum, 18 partner nations signed bilateral accords with India covering utility-scale solar storage and green hydrogen corridors.',
        'Diplomatic observers noted that India’s practical financing and technology-sharing framework is playing an increasingly central role in global energy security.',
      ],
    },
    categoryId: 'international',
    categoryLabel: { hi: 'विदेश', en: 'International' },
    region: { hi: 'अंतरराष्ट्रीय', en: 'International' },
    imageUrl: '/images/news-national.jpg',
    imageCaption: {
      hi: 'अंतरराष्ट्रीय शिखर सम्मेलन में भारत की वैश्विक सहभागिता।',
      en: 'India’s diplomatic presence at the global clean energy summit.',
    },
    authorName: { hi: 'डॉ. कविता सिंह', en: 'Dr. Kavita Singh' },
    authorRole: { hi: 'विदेश मामलों की संपादक', en: 'Foreign Affairs Editor' },
    publishedAt: { hi: '5 घंटे पहले', en: '5 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    viewsCount: 5980,
    status: 'published',
  },
  {
    id: 'art-11',
    slug: 'noida-greater-noida-electronics-manufacturing-jobs',
    title: {
      hi: 'नोएडा और ग्रेटर नोएडा में नए इलेक्ट्रॉनिक्स विनिर्माण क्लस्टर से 25 हजार रोजगार के अवसर',
      en: 'New Electronics Manufacturing Cluster in Noida and Greater Noida to Create 25,000 Jobs',
    },
    subtitle: {
      hi: 'मोबाइल पार्ट्स और मेडिकल डिवाइस बनाने वाली कंपनियों ने शुरू की भर्ती प्रक्रिया',
      en: 'Component makers and medical device manufacturers begin hiring engineering and diploma talent',
    },
    summary: {
      hi: 'दिल्ली-एनसीआर और पश्चिमी उत्तर प्रदेश में औद्योगिक निवेश लगातार बढ़ रहा है, जिससे इंजीनियरिंग व डिप्लोमा धारक युवाओं के लिए स्थानीय स्तर पर नौकरी के नए अवसर खुल रहे हैं।',
      en: 'Sustained industrial investment across Delhi-NCR and western Uttar Pradesh is opening thousands of technical roles for young engineering and polytechnic graduates.',
    },
    content: {
      hi: [
        'नोएडा। यमुना एक्सप्रेसवे औद्योगिक क्षेत्र में तीन नई इलेक्ट्रॉनिक्स इकाइयों के उत्पादन शुरू करने से हजारों युवाओं को प्रत्यक्ष रोजगार मिलने जा रहा है।',
        'स्थानीय पॉलिटेक्निक और इंजीनियरिंग कॉलेजों के साथ उद्योग जगत ने विशेष प्रशिक्षण साझेदारी भी की है।',
      ],
      en: [
        'Noida. Three newly commissioned electronics manufacturing units along the Yamuna Expressway industrial zone are poised to generate 25,000 direct and ancillary jobs.',
        'Participating firms have also signed campus training partnerships with regional polytechnics and engineering colleges.',
      ],
    },
    categoryId: 'uttar-pradesh',
    categoryLabel: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
    region: { hi: 'दिल्ली-एनसीआर', en: 'Delhi-NCR' },
    imageUrl: '/images/news-tech.jpg',
    imageCaption: {
      hi: 'नोएडा के आधुनिक इलेक्ट्रॉनिक्स एवं तकनीकी केंद्र में कार्यरत विशेषज्ञ।',
      en: 'Engineers inspecting hardware modules at an electronics lab.',
    },
    authorName: { hi: 'रोहित शर्मा', en: 'Rohit Sharma' },
    authorRole: { hi: 'एनसीआर ब्यूरो', en: 'NCR Bureau' },
    publishedAt: { hi: '5 घंटे पहले', en: '5 hours ago' },
    readTime: { hi: '2 मिनट', en: '2 min read' },
    viewsCount: 8120,
    status: 'published',
  },
  {
    id: 'art-12',
    slug: 'national-education-exam-calendar-transparency-reforms',
    title: {
      hi: 'प्रतियोगी परीक्षाओं के वार्षिक कैलेंडर और पारदर्शी मूल्यांकन प्रणाली के लिए नए दिशा-निर्देश जारी',
      en: 'New Guidelines Issued for Annual Competitive Exam Calendar and Transparent Evaluation',
    },
    subtitle: {
      hi: 'अभ्यर्थियों की सुविधा के लिए जिला स्तर पर आधुनिक डिजिटल परीक्षा केंद्र विकसित किए जाएंगे',
      en: 'District-level digital examination centres to be upgraded for predictable schedules and rapid results',
    },
    summary: {
      hi: 'केंद्रीय और राज्य स्तरीय भर्ती परीक्षाओं को समयबद्ध व त्रुटिरहित बनाने के लिए तकनीकी सुरक्षा और त्वरित परिणाम घोषणा पर जोर दिया गया है।',
      en: 'Updated protocols mandate advance annual calendars, secure question-paper logistics, and faster result declarations for national and state recruitment exams.',
    },
    content: {
      hi: [
        'नई दिल्ली। शिक्षा एवं कार्मिक विभाग ने आगामी वर्ष की प्रमुख भर्ती और प्रवेश परीक्षाओं का संभावित कैलेंडर समय से पूर्व जारी करने का निर्णय लिया है।',
        'बायोमेट्रिक सत्यापन और सुरक्षित प्रश्न-पत्र वितरण प्रणाली के जरिए परीक्षा प्रक्रिया को अधिक विश्वसनीय बनाया जाएगा।',
      ],
      en: [
        'New Delhi. The Education and Personnel Departments have finalized a framework to publish tentative dates for major entrance and recruitment exams well ahead of schedule.',
        'Biometric verification and encrypted logistics will be expanded at district centres to protect exam integrity.',
      ],
    },
    categoryId: 'politics',
    categoryLabel: { hi: 'राजनीति', en: 'Politics' },
    region: { hi: 'नई दिल्ली', en: 'New Delhi' },
    imageUrl: '/images/news-education.jpg',
    imageCaption: {
      hi: 'परीक्षा की तैयारी करते छात्र और आधुनिक अध्ययन कक्ष।',
      en: 'Students preparing for competitive exams in a study hall.',
    },
    authorName: { hi: 'सुनील पाठक', en: 'Sunil Pathak' },
    authorRole: { hi: 'प्रमुख संवाददाता', en: 'Principal Correspondent' },
    publishedAt: { hi: '6 घंटे पहले', en: '6 hours ago' },
    readTime: { hi: '3 मिनट', en: '3 min read' },
    viewsCount: 7340,
    status: 'published',
  },
];

export const VIDEO_BULLETINS: VideoNewsItem[] = [
  {
    id: 'vid-1',
    title: {
      hi: 'शाम का विशेष बुलेटिन: संसद सत्र के बड़े फैसले और यूपी एक्सप्रेसवे नेटवर्क का ताज़ा अपडेट',
      en: 'Evening Special Bulletin: Key Parliament Decisions and UP Expressway Network Update',
    },
    categoryLabel: { hi: 'मुख्य बुलेटिन', en: 'Prime Bulletin' },
    duration: '04:35',
    publishedAt: { hi: '30 मिनट पहले', en: '30 mins ago' },
    thumbnailUrl: '/images/news-national.jpg',
    reporter: { hi: 'राजेश शुक्ला', en: 'Rajesh Shukla' },
    summary: {
      hi: 'देखिए आज की पांच सबसे बड़ी खबरों का संक्षिप्त और सटीक विश्लेषण — राष्ट्रीय नीति से लेकर लखनऊ मेट्रो विस्तार तक।',
      en: 'Watch a crisp breakdown of today’s top five developments—from national broadband policy to the Lucknow Metro expansion.',
    },
  },
  {
    id: 'vid-2',
    title: {
      hi: 'मैदान से सीधी रिपोर्ट: भारतीय क्रिकेट टीम की जीत के तीन सबसे बड़े टर्निंग पॉइंट',
      en: 'Pitchside Report: Three Defining Moments Behind India’s Big Cricket Victory',
    },
    categoryLabel: { hi: 'खेल विशेष', en: 'Sports Special' },
    duration: '03:18',
    publishedAt: { hi: '1 घंटा पहले', en: '1 hour ago' },
    thumbnailUrl: '/images/news-sports.jpg',
    reporter: { hi: 'विवेक वर्मा', en: 'Vivek Verma' },
    summary: {
      hi: 'मैच के बाद खिलाड़ियों की प्रतिक्रिया और आगामी सीरीज के लिए टीम की रणनीति पर खास रिपोर्ट।',
      en: 'Post-match player reactions and tactical analysis ahead of the upcoming series.',
    },
  },
  {
    id: 'vid-3',
    title: {
      hi: 'ग्राउंड रिपोर्ट वाराणसी: सौर ऊर्जा सिंचाई ने कैसे बदली पूर्वांचल के किसानों की आमदनी',
      en: 'Varanasi Ground Report: How Solar Pumps Are Transforming Farmer Incomes in Purvanchal',
    },
    categoryLabel: { hi: 'ग्राउंड रिपोर्ट', en: 'Ground Report' },
    duration: '05:12',
    publishedAt: { hi: '2 घंटे पहले', en: '2 hours ago' },
    thumbnailUrl: '/images/news-agriculture.jpg',
    reporter: { hi: 'प्रदीप यादव', en: 'Pradeep Yadav' },
    summary: {
      hi: 'गांवों से सीधी बातचीत में किसानों ने साझा किया कि सोलर पंप से लागत घटने के बाद खेती कैसे लाभकारी बन रही है।',
      en: 'Conversations with rural growers explain how lower irrigation costs are lifting seasonal farm margins.',
    },
  },
  {
    id: 'vid-4',
    title: {
      hi: 'टेक डायरी: भारत में एआई और स्वदेशी चिप निर्माण से युवाओं के लिए क्या बदल रहा है?',
      en: 'Tech Diary: What Indigenous Semiconductors and AI Mean for Young Indian Engineers',
    },
    categoryLabel: { hi: 'तकनीक', en: 'Technology' },
    duration: '03:48',
    publishedAt: { hi: '4 घंटे पहले', en: '4 hours ago' },
    thumbnailUrl: '/images/news-tech.jpg',
    reporter: { hi: 'अंकुर जैन', en: 'Ankur Jain' },
    summary: {
      hi: 'सेमीकंडक्टर और भारतीय भाषा मॉडल के क्षेत्र में उभरते नए करियर अवसरों की पूरी जानकारी।',
      en: 'An inside look at emerging career pathways across chip design and Indian language AI.',
    },
  },
];

export const PHOTO_GALLERY: PhotoGalleryItem[] = [
  {
    id: 'gal-1',
    title: {
      hi: 'नई दिल्ली: संसद भवन और कर्तव्य पथ की सुनहरी शाम',
      en: 'New Delhi: Golden Hour Over Parliament House and Kartavya Path',
    },
    location: { hi: 'नई दिल्ली', en: 'New Delhi' },
    categoryLabel: { hi: 'देश', en: 'National' },
    imageUrl: '/images/news-national.jpg',
    photographer: { hi: 'संजय मेहता', en: 'Sanjay Mehta' },
    caption: {
      hi: 'सत्र के दौरान कर्तव्य पथ और संसद परिसर का विहंगम दृश्य।',
      en: 'A sweeping evening view of Kartavya Path and the Parliament complex during the session.',
    },
    photoCount: 8,
  },
  {
    id: 'gal-2',
    title: {
      hi: 'बदलता उत्तर प्रदेश: मेट्रो और एक्सप्रेसवे से जुड़ते शहर',
      en: 'Transforming Uttar Pradesh: Metro Rail and Expressways Linking Cities',
    },
    location: { hi: 'लखनऊ, यूपी', en: 'Lucknow, UP' },
    categoryLabel: { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
    imageUrl: '/images/news-up.jpg',
    photographer: { hi: 'अमित तिवारी', en: 'Amit Tiwari' },
    caption: {
      hi: 'आधुनिक यातायात व्यवस्था ने राजधानी लखनऊ की रफ्तार बढ़ाई।',
      en: 'Modern transit corridors reshaping daily mobility across the state capital.',
    },
    photoCount: 12,
  },
  {
    id: 'gal-3',
    title: {
      hi: 'स्टेडियम में तिरंगे का जश्न और क्रिकेट प्रेमियों का उत्साह',
      en: 'Tricolour Celebrations and Roaring Stands at the Cricket Stadium',
    },
    location: { hi: 'कानपुर', en: 'Kanpur' },
    categoryLabel: { hi: 'खेल', en: 'Sports' },
    imageUrl: '/images/news-sports.jpg',
    photographer: { hi: 'विवेक वर्मा', en: 'Vivek Verma' },
    caption: {
      hi: 'रोमांचक मैच के दौरान दर्शकों से खचाखच भरा स्टेडियम।',
      en: 'Supporters pack the stands under floodlights for a thrilling finish.',
    },
    photoCount: 15,
  },
  {
    id: 'gal-4',
    title: {
      hi: 'सुबह की किरणों में लहलहाती रबी की फसलें',
      en: 'Morning Sunlight Across Lush Rabi Crops in Rural Uttar Pradesh',
    },
    location: { hi: 'वाराणसी', en: 'Varanasi' },
    categoryLabel: { hi: 'ग्रामीण भारत', en: 'Rural India' },
    imageUrl: '/images/news-agriculture.jpg',
    photographer: { hi: 'प्रदीप यादव', en: 'Pradeep Yadav' },
    caption: {
      hi: 'सोलर सिंचाई और बेहतर मौसम से इस बार बंपर फसल की उम्मीद।',
      en: 'Favourable weather and solar irrigation raise hopes for a bumper harvest.',
    },
    photoCount: 10,
  },
];
