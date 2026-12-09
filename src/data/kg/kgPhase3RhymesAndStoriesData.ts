// MyStudyZone Kindergarten – Phase 3: Rhymes & Picture Stories Data
// Strictly separated by Language (English 'en-IN', Hindi 'hi-IN', Marathi 'mr-IN') and KG Class (Nursery, LKG, UKG).
// Every rhyme includes complete untruncated lines & phonetic pronunciation aids for Devanagari.
// Every picture story features illustrated pages with age-leveled vocabulary and meaningful moral messages.

import type { KgClassLevel } from '../../types';

export type KgLanguageCode = 'en-IN' | 'hi-IN' | 'mr-IN';

export interface KgLanguageMeta {
  code: KgLanguageCode;
  label: string;
  nativeLabel: string;
  badgeEmoji: string;
}

export const KG_SUPPORTED_LANGUAGES: KgLanguageMeta[] = [
  { code: 'en-IN', label: 'English', nativeLabel: 'English', badgeEmoji: '🔤' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिंदी', badgeEmoji: '🦚' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी', badgeEmoji: '🪷' },
];

export interface KgRhymeItem {
  id: string;
  kgClass: KgClassLevel;
  language: KgLanguageCode;
  title: string;
  subtitle: string;
  theme: string;
  lines: string[];
  phoneticLines?: string[];
  pictureId: string;
  melodyPresetId?: string;
  tempoBpm?: number;
  customImageUrl?: string;
  customAudioUrl?: string;
  published: boolean;
  orderIndex: number;
}

export interface KgStoryPage {
  pageNumber: number;
  text: string;
  phoneticText?: string;
  pictureId: string;
  customImageUrl?: string;
  customAudioUrl?: string;
}

export interface KgPictureStoryItem {
  id: string;
  kgClass: KgClassLevel;
  language: KgLanguageCode;
  title: string;
  topic: string;
  moralMessage: string;
  heroPictureId: string;
  customImageUrl?: string;
  customAudioUrl?: string;
  pages: KgStoryPage[];
  published: boolean;
  orderIndex: number;
}

// ============================================================================
// 1. KINDERGARTEN RHYMES (18 COMPLETE RHYMES: 3 CLASSES × 3 LANGUAGES × 2)
// ============================================================================

export const KG_PHASE3_RHYMES: KgRhymeItem[] = [
  // --- NURSERY ENGLISH ---
  {
    id: 'rhyme-nur-en-1',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Twinkle Little Star',
    subtitle: 'Gentle night-sky rhyme',
    theme: 'Sky & Stars',
    lines: [
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
      'Up above the world so high,',
      'Like a diamond in the sky!',
    ],
    pictureId: 'pic-count-stars',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-nur-en-2',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Bouncy Red Apple',
    subtitle: 'Happy fruit and action rhyme',
    theme: 'Fruits & Good Habits',
    lines: [
      'Red and round, shiny and sweet,',
      'Apple is a crunchy treat!',
      'Wash your hands and take a bite,',
      'Healthy fruits make you feel bright!',
    ],
    pictureId: 'pic-alpha-a',
    published: true,
    orderIndex: 2,
  },

  // --- NURSERY HINDI ---
  {
    id: 'rhyme-nur-hi-1',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'मछली जल की रानी है',
    subtitle: 'प्यारी हिंदी बालकविता',
    theme: 'जल और प्राणी',
    lines: [
      'मछली जल की रानी है,',
      'जीवन उसका पानी है।',
      'हाथ लगाओ तो डर जाएगी,',
      'बाहर निकालो तो मर जाएगी।',
    ],
    phoneticLines: [
      'Machhli jal ki rani hai,',
      'Jeevan uska paani hai.',
      'Haath lagao toh dar jaayegi,',
      'Baahar nikaalo toh mar jaayegi.',
    ],
    pictureId: 'pic-alpha-f',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-nur-hi-2',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'चंदा मामा दूर के',
    subtitle: 'प्यारा चाँद गीत',
    theme: 'आसमान और परिवार',
    lines: [
      'चंदा मामा दूर के,',
      'पुए पकाएं बूर के।',
      'आप खाएं थाली में,',
      'मुन्ने को दें प्याली में।',
    ],
    phoneticLines: [
      'Chanda mama door ke,',
      'Puye pakaayen boor ke.',
      'Aap khaayen thaali mein,',
      'Munne ko dein pyaali mein.',
    ],
    pictureId: 'pic-evs-moon',
    published: true,
    orderIndex: 2,
  },

  // --- NURSERY MARATHI ---
  {
    id: 'rhyme-nur-mr-1',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'ये रे ये रे पावसा',
    subtitle: 'गोड मराठी बडबडगीत',
    theme: 'पाऊस आणि निसर्ग',
    lines: [
      'ये रे ये रे पावसा,',
      'तुला देतो पैसा.',
      'पैसा झाला खोटा,',
      'पाऊस आला मोठा!',
    ],
    phoneticLines: [
      'Ye re ye re paavsa,',
      'Tula deto paisa.',
      'Paisa jhala khota,',
      'Paaus aala motha!',
    ],
    pictureId: 'pic-evs-rain',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-nur-mr-2',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'चिव चिव चिमणी',
    subtitle: 'लहान मुलांचे पक्षीगीत',
    theme: 'पक्षी आणि प्रेम',
    lines: [
      'चिव चिव चिमणी दाणा खाते,',
      'गोड गोड गाणे रोज गाते.',
      'सकाळी लवकर आकाशी उडते,',
      'आनंदाने सगळीकडे फिरते.',
    ],
    phoneticLines: [
      'Chiv chiv chimni daana khaate,',
      'God god gaane roj gaate.',
      'Sakaali lavkar aakaashi udte,',
      'Aanandaane saglikade phirte.',
    ],
    pictureId: 'pic-bird-pigeon',
    published: true,
    orderIndex: 2,
  },

  // --- LKG ENGLISH ---
  {
    id: 'rhyme-lkg-en-1',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Wheels on the Yellow Bus',
    subtitle: 'Fun vehicle sound rhyme',
    theme: 'Vehicles & School',
    lines: [
      'The wheels on the bus go round and round,',
      'Round and round, round and round.',
      'The horn on the bus goes beep, beep, beep,',
      'All through the happy town!',
      'The wipers on the bus go swish, swish, swish,',
      'Taking little friends to school!',
    ],
    pictureId: 'pic-veh-bus',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-lkg-en-2',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Colours of the Rainbow',
    subtitle: 'Weather and colour rhyme',
    theme: 'Weather & Colours',
    lines: [
      'Raindrops falling from the sky,',
      'Golden sun comes shining by.',
      'Look up high, what do we see?',
      'Seven bright colours smiling at me!',
      'Violet, indigo, blue and green,',
      'Prettiest rainbow ever seen!',
    ],
    pictureId: 'pic-weather-rainbow',
    published: true,
    orderIndex: 2,
  },

  // --- LKG HINDI ---
  {
    id: 'rhyme-lkg-hi-1',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'तितली उड़ी बस में चढ़ी',
    subtitle: 'रंग-बिरंगी तितली की कविता',
    theme: 'कीट और यात्रा',
    lines: [
      'तितली उड़ी, उड़ के चली,',
      'फूलों के बगीचे में खूब खिली।',
      'हल्के पंखों से नाच दिखाए,',
      'सब बच्चों का मन हर्षाए।',
      'फूल ने कहा — आजा मेरे पास,',
      'तितली बोली — रंग हैं खास!',
    ],
    phoneticLines: [
      'Titli udi, ud ke chali,',
      'Phoolon ke bageeche mein khoob khili.',
      'Halke pankhon se naach dikhaaye,',
      'Sab bachchon ka man harshaaye.',
      'Phool ne kaha — aaja mere paas,',
      'Titli boli — rang hain khaas!',
    ],
    pictureId: 'pic-insect-butterfly',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-lkg-hi-2',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'आलू कचालू बेटा',
    subtitle: 'सब्ज़ियों की मज़ेदार कविता',
    theme: 'सब्ज़ियाँ और भोजन',
    lines: [
      'आलू कचालू बेटा कहाँ गए थे?',
      'सब्ज़ी की टोकरी में सो रहे थे।',
      'गाजर ने प्यार से पास बुलाया,',
      'टमाटर ने हँसकर गले लगाया।',
      'सब बोले — मिलकर खाना खाओ,',
      'ताक़तवर और स्वस्थ बन जाओ!',
    ],
    phoneticLines: [
      'Aaloo kachalu beta kahan gaye the?',
      'Sabzi ki tokri mein so rahe the.',
      'Gaajar ne pyaar se paas bulaaya,',
      'Tamaatar ne hanskar gale lagaaya.',
      'Sab bole — milkar khaana khao,',
      'Taaqatwar aur swasth ban jaao!',
    ],
    pictureId: 'pic-veg-potato',
    published: true,
    orderIndex: 2,
  },

  // --- LKG MARATHI ---
  {
    id: 'rhyme-lkg-mr-1',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'सांग सांग भोलानाथ',
    subtitle: 'शाळा व पावसाचे आनंदगीत',
    theme: 'पाऊस आणि शाळा',
    lines: [
      'सांग सांग भोलानाथ, पाऊस पडेल काय?',
      'शाळेभोवती तळे साचून सुट्टी मिळेल काय?',
      'भोलानाथ म्हणतो — छत्री घेऊन या शाळेत,',
      'मित्रांसोबत शिका गाणी आनंदात आणि खेळात!',
      'पावसात भिजून झाडे हसतात छान,',
      'निसर्गाची राखूया आपण सगळे मान.',
    ],
    phoneticLines: [
      'Saang saang Bholanath, paaus padel kaay?',
      'Shaalebhovti tale saachun sutti milel kaay?',
      'Bholanath mhanto — chhatri gheun ya shaalet,',
      'Mitraansobat shika gaani aanandaat aani khelaat!',
      'Paavsaat bhijun jhaade hastaat chhaan,',
      'Nisargaachi raakhuya aapan sagle maan.',
    ],
    pictureId: 'pic-alpha-u',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-lkg-mr-2',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'फुलांचे रंग',
    subtitle: 'बागेतील सुंदर फुलांची कविता',
    theme: 'फुले आणि रंग',
    lines: [
      'पिवळे पिवळे सूर्यफूल डोलते वाऱ्यात,',
      'गुलाबी कमळ फुलते स्वच्छ पाण्यात.',
      'फुलपाखरू येते हळू गाणे गुणगुणत,',
      'आनंद पसरतो साऱ्या बागेत झुलत!',
    ],
    phoneticLines: [
      'Pivle pivle suryaphool dolte vaaryaat,',
      'Gulaabi kamal phulte swachha paanyaat.',
      'Phulpaakharu yete halu gaane gungunat,',
      'Aanand pasarto saarya baaget jhulat!',
    ],
    pictureId: 'pic-flower-sunflower',
    published: true,
    orderIndex: 2,
  },

  // --- UKG ENGLISH ---
  {
    id: 'rhyme-ukg-en-1',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'My Proud Tiranga',
    subtitle: 'Patriotic rhyme on India’s National Flag',
    theme: 'National Pride',
    lines: [
      'Saffron at the top shines warm and bright,',
      'Teaching us courage to do what is right.',
      'White in the middle brings peace every day,',
      'With the blue Ashoka Wheel showing the way.',
      'Green at the bottom shows nature so grand,',
      'We love our India, our beautiful land!',
    ],
    pictureId: 'pic-india-flag',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-ukg-en-2',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'Seven Days & Good Habits',
    subtitle: 'Weekly routine & cleanliness rhyme',
    theme: 'Calendar & Good Habits',
    lines: [
      'Monday morning, brush your teeth clean,',
      'Tuesday and Wednesday, keep your room serene.',
      'Thursday and Friday, help friends with a smile,',
      'Saturday playtime makes learning worthwhile.',
      'Sunday brings family stories and rest,',
      'Seven happy days when we try our best!',
    ],
    pictureId: 'pic-obj-calendar',
    published: true,
    orderIndex: 2,
  },

  // --- UKG HINDI ---
  {
    id: 'rhyme-ukg-hi-1',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'सवेरा और अच्छी आदतें',
    subtitle: 'सुबह की स्वच्छता और अनुशासन कविता',
    theme: 'अच्छी आदतें',
    lines: [
      'सूरज निकला, हुआ सवेरा,',
      'छोड़ो बच्चों, अब मत सो डेरा।',
      'दाँत साफ़ कर नहाओ रोज़,',
      'साफ़ कपड़े पहनकर निकलो मौज।',
      'माँ-पिता को प्रणाम कर जाओ पाठशाला,',
      'मेहनत से चमकेगा जीवन सारा!',
    ],
    phoneticLines: [
      'Sooraj nikla, hua savera,',
      'Chhodo bachchon, ab mat so dera.',
      'Daant saaf kar nahaao roz,',
      'Saaf kapde pehankar niklo mauj.',
      'Maa-Pita ko pranaam kar jaao paathshaala,',
      'Mehnat se chamkega jeevan saara!',
    ],
    pictureId: 'pic-alpha-s',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-ukg-hi-2',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'हमारा प्यारा भारत देश',
    subtitle: 'राष्ट्रीय प्रतीक और गौरव गीत',
    theme: 'भारत और प्रतीक',
    lines: [
      'तीन रंग का प्यारा झंडा,',
      'लहर-लहर आकाश में फहरा।',
      'मोर हमारा राष्ट्रीय पक्षी नाचे,',
      'कमल तालाब में सुंदर साजे।',
      'बाघ जंगल का गौरव कहलाए,',
      'सब मिलकर भारत माता का गीत गाएं!',
    ],
    phoneticLines: [
      'Teen rang ka pyaara jhanda,',
      'Lahar-lahar aakaash mein fehra.',
      'Mor hamaara raashtriya pakshi naache,',
      'Kamal taalaab mein sundar saaje.',
      'Baagh jangal ka gaurav kehlaaye,',
      'Sab milkar Bharat Mata ka geet gaayen!',
    ],
    pictureId: 'pic-bird-peacock',
    published: true,
    orderIndex: 2,
  },

  // --- UKG MARATHI ---
  {
    id: 'rhyme-ukg-mr-1',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'झाड लावूया, निसर्ग जपूया',
    subtitle: 'पर्यावरण रक्षणाची सुंदर मराठी कविता',
    theme: 'निसर्ग आणि दयाळूपणा',
    lines: [
      'चला चला बाळांनो, छोटे रोप लावूया,',
      'रोज थोडे पाणी घालून त्याला वाढवूया.',
      'हिरवी पाने डोलतील, फुले उमलतील छान,',
      'पक्ष्यांना मिळेल घरटे आणि सावली छान.',
      'निसर्गाची काळजी घेऊया आपण सगळे जण,',
      'हिरवेगार ठेवूया आपले सुंदर अंगण!',
    ],
    phoneticLines: [
      'Chala chala baalaanno, chhote rop laavuya,',
      'Roj thode paani ghaalun tyaala waadhavuya.',
      'Hirvi paane doltil, phule umaltil chhaan,',
      'Pakshyaanna milel gharte aani saavali chhaan.',
      'Nisargaachi kaalji gheuya aapan sagle jan,',
      'Hirvegaar thevuya aaple sundar angan!',
    ],
    pictureId: 'pic-tree-mango',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rhyme-ukg-mr-2',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'सात वार आणि स्वच्छता',
    subtitle: 'आठवड्याचे वार आणि चांगल्या सवयी',
    theme: 'वेळ व चांगल्या सवयी',
    lines: [
      'सोमवार, मंगळवार — वेळेवर उठा सकाळी,',
      'बुधवार, गुरुवार — हात धुवा जेवणाआधी.',
      'शुक्रवार, शनिवार — खेळा मित्रांसोबत प्रेमाने,',
      'रविवारचा दिवस जातो कुटुंबाच्या गप्पांनी!',
      'स्वच्छ हात आणि वेळेचे भान,',
      'बनवतात आपल्याला हुशार आणि छान!',
    ],
    phoneticLines: [
      'Somvaar, Mangalvaar — velevar utha sakaali,',
      'Budhvaar, Guruvaar — haath dhuva jevanaaadhi.',
      'Shukravaar, Shanivaar — khela mitraansobat premaane,',
      'Ravivaarcha divas jaato kutumbaachya gappaanni!',
      'Swachha haath aani veleche bhaan,',
      'Banavtaat aaplyaala hushaar aani chhaan!',
    ],
    pictureId: 'pic-evs-clean-hands',
    published: true,
    orderIndex: 2,
  },

  // --- FULL-YEAR EXPANSION: 18 ADDITIONAL BELOVED RHYMES (TOTAL = 36 RHYMES) ---
  {
    id: 'rhyme-nur-en-3',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Baa, Baa, Black Sheep',
    subtitle: 'Classic woolly farm animal rhyme',
    theme: 'Animals & Kindness',
    lines: [
      'Baa, baa, black sheep, have you any wool?',
      'Yes sir, yes sir, three bags full!',
      'One for the master, one for the dame,',
      'And one for the little boy who lives down the lane!',
    ],
    pictureId: 'pic-gk-sheep',
    melodyPresetId: 'twinkle_baa',
    tempoBpm: 102,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-nur-en-4',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Rain, Rain, Go Away',
    subtitle: 'Sweet playtime weather rhyme',
    theme: 'Weather & Play',
    lines: [
      'Rain, rain, go away,',
      'Come again another day!',
      'Little children want to play,',
      'Rain, rain, go away!',
    ],
    pictureId: 'pic-season-rainy',
    melodyPresetId: 'rain_rain',
    tempoBpm: 108,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-nur-hi-3',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'चुन्नू मुन्नू थे दो भाई',
    subtitle: 'प्यारा भाईचारा और शेयरिंग गीत',
    theme: 'परिवार और बाँटना',
    lines: [
      'चुन्नू मुन्नू थे दो भाई,',
      'रसगुल्ले पर हुई लड़ाई।',
      'मम्मी ने समझाया — मिलकर खाना भाई,',
      'हँसकर दोनों ने आधी-आधी मिठाई खाई!',
    ],
    phoneticLines: [
      'Chunnu Munnu the do bhaai,',
      'Rasgulle par hui ladaai.',
      'Mummy ne samjhaaya — milkar khaana bhaai,',
      'Hanskar donon ne aadhi-aadhi mithaai khaai!',
    ],
    pictureId: 'pic-story-sharing',
    tempoBpm: 108,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-nur-hi-4',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'हाथी राजा कहाँ चले',
    subtitle: 'नन्हे बच्चों की प्रिय हाथी कविता',
    theme: 'जंगल के दोस्त',
    lines: [
      'हाथी राजा कहाँ चले,',
      'सूँड़ हिलाकर कहाँ चले!',
      'मेरे घर भी आओ न,',
      'मीठा गन्ना खाओ न!',
    ],
    phoneticLines: [
      'Haathi raaja kahan chale,',
      'Soond hilaakar kahan chale!',
      'Mere ghar bhi aao na,',
      'Meetha ganna khaao na!',
    ],
    pictureId: 'pic-alpha-e',
    tempoBpm: 106,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-nur-mr-3',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'अग्गोबाई ढग्गोबाई',
    subtitle: 'मजेदार पाऊस व वारा बडबडगीत',
    theme: 'पाऊस आणि निसर्ग',
    lines: [
      'अग्गोबाई ढग्गोबाई लागली कळ,',
      'ढगांना येतंय खळखळ हसू जळ!',
      'थेंब थेंब पाऊस पडे छत्रीवर छान,',
      'गाऊया आपण सारे आनंदाचे गाण!',
    ],
    phoneticLines: [
      'Aggobai dhaggobai laagli kal,',
      'Dhagaanna yetay khalkhal hasu jal!',
      'Themb themb paaus pade chhatrivar chhaan,',
      'Gaauya aapan saare aanandaache gaan!',
    ],
    pictureId: 'pic-evs-rain',
    tempoBpm: 112,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-nur-mr-4',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'ससा रे ससा',
    subtitle: 'मऊ कानांच्या सशाचे गोड गीत',
    theme: 'प्राणी व मैत्री',
    lines: [
      'ससा रे ससा, दिसतो कसा!',
      'कापसासारखा पांढरा जसा!',
      'लांब लांब कान, लाल लाल डोळे,',
      'गाजर खाऊन टुणटुण पळे!',
    ],
    phoneticLines: [
      'Sasa re sasa, disto kasaa!',
      'Kaapsaasaarkha paandharaa jasaa!',
      'Laamb laamb kaan, laal laal dole,',
      'Gaajar khaaun tuntun pale!',
    ],
    pictureId: 'pic-anim-rabbit',
    tempoBpm: 114,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-lkg-en-3',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Five Little Speckled Frogs',
    subtitle: 'Fun counting-down pond song',
    theme: 'Counting & Animals',
    lines: [
      'Five little speckled frogs,',
      'Sat on a speckled log,',
      'Eating some most delicious bugs — yum, yum!',
      'One jumped into the pool, where it was nice and cool,',
      'Now there are four green speckled frogs — glub, glub!',
    ],
    pictureId: 'pic-gk-frog',
    tempoBpm: 110,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-lkg-en-4',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Itsy Bitsy Spider',
    subtitle: 'Never-give-up musical finger rhyme',
    theme: 'Persistence & Nature',
    lines: [
      'The itsy bitsy spider climbed up the water spout,',
      'Down came the rain and washed the spider out!',
      'Out came the sun and dried up all the rain,',
      'And the itsy bitsy spider climbed up the spout again!',
    ],
    pictureId: 'pic-gk-spider',
    melodyPresetId: 'itsy_bitsy',
    tempoBpm: 108,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-lkg-hi-3',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'लकड़ी की काठी',
    subtitle: 'संगीत और ताल से भरपूर बालगीत',
    theme: 'खेल और संगीत',
    lines: [
      'लकड़ी की काठी, काठी पे घोड़ा,',
      'घोड़े की दुम पे जो मारा हथौड़ा!',
      'दौड़ा दौड़ा दौड़ा घोड़ा दुम उठा के दौड़ा,',
      'तबड़क-तबड़क ताल बजाता खुश होकर दौड़ा!',
    ],
    phoneticLines: [
      'Lakdi ki kaathi, kaathi pe ghoda,',
      'Ghode ki dum pe jo maara hathauda!',
      'Dauda dauda dauda ghoda dum utha ke dauda,',
      'Tabadak-tabadak taal bajaata khush hokar dauda!',
    ],
    pictureId: 'pic-gk-drum',
    tempoBpm: 120,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-lkg-hi-4',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'ऊपर पंखा चलता है',
    subtitle: 'गर्मी और घर की चीज़ों की कविता',
    theme: 'घर और मौसम',
    lines: [
      'ऊपर पंखा चलता है,',
      'नीचे मुन्ना सोता है।',
      'सोते-सोते भूख लगी,',
      'खा ले बेटा मूँगफली!',
      'मूँगफली में दाना नहीं,',
      'हम तुम्हारे मामा नहीं!',
    ],
    phoneticLines: [
      'Oopar pankha chalta hai,',
      'Neeche munna sota hai.',
      'Sote-sote bhookh lagi,',
      'Kha le beta moongphali!',
      'Moongphali mein daana nahin,',
      'Hum tumhaare maama nahin!',
    ],
    pictureId: 'pic-house-fan',
    tempoBpm: 112,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-lkg-mr-3',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'किलबिल किलबिल पक्षी बोलती',
    subtitle: 'सकाळच्या गोड निसर्गाचे गाणे',
    theme: 'पक्षी आणि सकाळ',
    lines: [
      'किलबिल किलबिल पक्षी बोलती,',
      'सकाळी गोड गीते गाती!',
      'उंच आकाशी पंख पसरुनी,',
      'आनंदाने उडती फिरुनी!',
    ],
    phoneticLines: [
      'Kilbil kilbil pakshi bolti,',
      'Sakaali god geete gaati!',
      'Unch aakaashi pankh pasaruni,',
      'Aanandaane udti phiruni!',
    ],
    pictureId: 'pic-alpha-p',
    tempoBpm: 108,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-lkg-mr-4',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'आई माझी छान छान',
    subtitle: 'मायाळू कुटुंब व प्रेमाचे गाणे',
    theme: 'कुटुंब व प्रेम',
    lines: [
      'आई माझी छान छान,',
      'सांगते गोष्टी मला लहान.',
      'गोड खाऊ, प्रेमळ हात,',
      'आई देते रोजच साथ!',
    ],
    phoneticLines: [
      'Aai maajhi chhaan chhaan,',
      'Saangte goshti mala lahaan.',
      'God khaau, premal haath,',
      'Aai dete rojach saath!',
    ],
    pictureId: 'pic-evs-family',
    tempoBpm: 102,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-ukg-en-3',
    kgClass: 'UKG',
    language: 'en-IN',
    title: "If You're Happy and You Know It",
    subtitle: 'Energetic action & clapping rhythm song',
    theme: 'Actions & Joy',
    lines: [
      "If you're happy and you know it, clap your hands!",
      "If you're happy and you know it, clap your hands!",
      "If you're happy and you know it, then your face will surely show it,",
      "If you're happy and you know it, jump up high!",
    ],
    pictureId: 'pic-action-jump',
    melodyPresetId: 'happy_know_it',
    tempoBpm: 118,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-ukg-en-4',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'Row, Row, Row Your Boat',
    subtitle: 'Gentle flowing river song',
    theme: 'Water Transport',
    lines: [
      'Row, row, row your boat,',
      'Gently down the stream!',
      'Merrily, merrily, merrily, merrily,',
      'Life is but a dream!',
    ],
    pictureId: 'pic-veh-boat',
    melodyPresetId: 'row_boat',
    tempoBpm: 104,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-ukg-hi-3',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'नानी तेरी मोरनी को',
    subtitle: 'प्रसिद्ध हिंदी बालगीत (मोर व सवारी)',
    theme: 'पक्षी व कल्पना',
    lines: [
      'नानी तेरी मोरनी को मोर ले गए,',
      'बाकी जो बचा था काले चोर ले गए!',
      'खाके पीके मोटे होके चोर बैठे रेल में,',
      'अच्छी बच्चों की पुलिस ने पकड़ा उन्हें खेल में!',
    ],
    phoneticLines: [
      'Naani teri morni ko mor le gaye,',
      'Baaki jo bacha tha kaale chor le gaye!',
      'Khaake peeke mote hoke chor baithe rail mein,',
      'Achhe bachchon ki police ne pakda unhein khel mein!',
    ],
    pictureId: 'pic-bird-peacock',
    tempoBpm: 116,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-ukg-hi-4',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'बंदर मामा पहन पजामा',
    subtitle: 'नटखट बंदर की हास्य कविता',
    theme: 'पशु व हास्य',
    lines: [
      'बंदर मामा पहन पजामा, दावत खाने आए,',
      'ढीला कुर्ता, टोपी, जूता पहन बहुत इतराए!',
      'रसगुल्ले पर जी ललचाया, मुँह में रखा गप से,',
      'गरम-गरम था, जल गई जीभ — भागे वहाँ से झट से!',
    ],
    phoneticLines: [
      'Bandar maama pehan pajaama, daawat khaane aaye,',
      'Dheela kurta, topi, joota pehan bahut itraaye!',
      'Rasgulle par jee lalchaaya, munh mein rakha gap se,',
      'Garam-garam tha, jal gayi jeebh — bhaage wahan se jhat se!',
    ],
    pictureId: 'pic-anim-monkey',
    tempoBpm: 118,
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rhyme-ukg-mr-3',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'एक होता काऊ, एक होती चिऊ',
    subtitle: 'मेहनत आणि मैत्रीची मराठी कविता',
    theme: 'मैत्री व कष्ट',
    lines: [
      'एक होता काऊ, एक होती चिऊ,',
      'दोघे मिळून म्हणती — चला घर बांधू!',
      'चिऊने बांधले मेणाचे घरटे छान,',
      'मेहनत केल्याने वाढतो सर्वांचा मान!',
    ],
    phoneticLines: [
      'Ek hota kaau, ek hoti chiu,',
      'Doghe milun mhanti — chala ghar baandhu!',
      'Chiune baandhle menaache gharte chhaan,',
      'Mehanat kelyaane waadhto sarvaancha maan!',
    ],
    pictureId: 'pic-bird-pigeon',
    tempoBpm: 108,
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rhyme-ukg-mr-4',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'देवा तुझे किती सुंदर आकाश',
    subtitle: 'आकाश, चंद्र, तारे आणि निसर्गगीत',
    theme: 'निसर्ग व कृतज्ञता',
    lines: [
      'देवा तुझे किती सुंदर आकाश,',
      'सुंदर प्रकाश सूर्य देतो!',
      'सुंदर चांदण्या चंद्र हा सुंदर,',
      'चांदणे सुंदर पडे खाली!',
    ],
    phoneticLines: [
      'Deva tujhe kiti sundar aakaash,',
      'Sundar prakaash surya deto!',
      'Sundar chaandanya chandra ha sundar,',
      'Chaandne sundar pade khaali!',
    ],
    pictureId: 'pic-evs-moon',
    tempoBpm: 98,
    published: true,
    orderIndex: 4,
  },
];

// ============================================================================
// 2. ILLUSTRATED PICTURE STORIES (18 COMPLETE STORIES: 3 CLASSES × 3 LANGUAGES × 2)
// ============================================================================

export const KG_PHASE3_STORIES: KgPictureStoryItem[] = [
  // --- NURSERY ENGLISH (3 short simple pages) ---
  {
    id: 'story-nur-en-1',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Milo Shares His Apples',
    topic: 'Sharing & Friendship',
    moralMessage: 'Sharing with friends doubles our happiness!',
    heroPictureId: 'pic-story-sharing',
    pages: [
      {
        pageNumber: 1,
        text: 'Milo has two sweet red apples in his basket.',
        pictureId: 'pic-alpha-a',
      },
      {
        pageNumber: 2,
        text: 'His little puppy friend looks hungry and smiles.',
        pictureId: 'pic-alpha-d',
      },
      {
        pageNumber: 3,
        text: 'Milo shares one apple! Both friends eat happily together.',
        pictureId: 'pic-story-sharing',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-nur-en-2',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Clean Hands, Happy Me',
    topic: 'Cleanliness & Good Habits',
    moralMessage: 'Wash hands with soap before eating every meal!',
    heroPictureId: 'pic-evs-clean-hands',
    pages: [
      {
        pageNumber: 1,
        text: 'Maya plays with her red ball in the garden.',
        pictureId: 'pic-alpha-b',
      },
      {
        pageNumber: 2,
        text: 'Before lunch, she washes both hands with clean water and soap.',
        pictureId: 'pic-evs-clean-hands',
      },
      {
        pageNumber: 3,
        text: 'Now Maya drinks warm milk with a big, healthy smile!',
        pictureId: 'pic-food-milk',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- NURSERY HINDI (3 short pages) ---
  {
    id: 'story-nur-hi-1',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'मीठी और पीला केला',
    topic: 'मिलकर बाँटना (Sharing)',
    moralMessage: 'मिलकर बाँटने से सब खुश होते हैं।',
    heroPictureId: 'pic-fruit-banana',
    pages: [
      {
        pageNumber: 1,
        text: 'छोटी बंदरिया के पास दो मीठे केले हैं।',
        phoneticText: 'Chhoti bandariya ke paas do meethe kele hain.',
        pictureId: 'pic-anim-monkey',
      },
      {
        pageNumber: 2,
        text: 'उसका प्यारा खरगोश दोस्त पास आता है।',
        phoneticText: 'Uska pyaara khargosh dost paas aata hai.',
        pictureId: 'pic-anim-rabbit',
      },
      {
        pageNumber: 3,
        text: 'दोनों एक-एक केला मिल-बाँटकर खुशी से खाते हैं!',
        phoneticText: 'Donon ek-ek kela mil-baantkar khushi se khaate hain!',
        pictureId: 'pic-story-sharing',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-nur-hi-2',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'मेरा प्यारा परिवार',
    topic: 'परिवार और प्यार (Family)',
    moralMessage: 'परिवार में सब एक-दूसरे की मदद करते हैं।',
    heroPictureId: 'pic-evs-family',
    pages: [
      {
        pageNumber: 1,
        text: 'सुबह सूरज दादा आसमान में चमकते हैं।',
        phoneticText: 'Subah sooraj dada aasmaan mein chamakte hain.',
        pictureId: 'pic-alpha-s',
      },
      {
        pageNumber: 2,
        text: 'मम्मी और पापा बच्चों के लिए गरम खाना बनाते हैं।',
        phoneticText: 'Mummy aur papa bachchon ke liye garam khaana banaate hain.',
        pictureId: 'pic-food-roti',
      },
      {
        pageNumber: 3,
        text: 'सब मिलकर हँसते और खेलते हैं — प्यारा परिवार!',
        phoneticText: 'Sab milkar hanste aur khelte hain — pyaara parivaar!',
        pictureId: 'pic-evs-family',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- NURSERY MARATHI (3 short pages) ---
  {
    id: 'story-nur-mr-1',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'चिमणी आणि पिवळे फूल',
    topic: 'निसर्ग आणि दयाळूपणा',
    moralMessage: 'प्राणी व फुलांवर नेहमी प्रेम करावे.',
    heroPictureId: 'pic-flower-sunflower',
    pages: [
      {
        pageNumber: 1,
        text: 'छोटी चिमणी बागेत आनंदाने उडत होती.',
        phoneticText: 'Chhoti chimni baaget aanandaane udat hoti.',
        pictureId: 'pic-bird-pigeon',
      },
      {
        pageNumber: 2,
        text: 'तिला सुंदर पिवळे सूर्यफूल दिसले.',
        phoneticText: 'Tila sundar pivle suryaphool disle.',
        pictureId: 'pic-flower-sunflower',
      },
      {
        pageNumber: 3,
        text: 'फुलाने तिला थंड पाणी दिले आणि दोघे मित्र झाले!',
        phoneticText: 'Phulaane tila thand paani dile aani doghe mitra jhaale!',
        pictureId: 'pic-evs-water',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-nur-mr-2',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'सोनूची स्वच्छ सवय',
    topic: 'स्वच्छता व चांगली सवय',
    moralMessage: 'हात स्वच्छ धुतल्याने आपण निरोगी राहतो!',
    heroPictureId: 'pic-evs-clean-hands',
    pages: [
      {
        pageNumber: 1,
        text: 'सोनू चेंडू खेळून घरी आली.',
        phoneticText: 'Sonu chendu khelun ghari aali.',
        pictureId: 'pic-alpha-b',
      },
      {
        pageNumber: 2,
        text: 'तिने साबणाने दोन्ही हात छान धुतले.',
        phoneticText: 'Tine saabnaane donhi haath chhaan dhutle.',
        pictureId: 'pic-evs-clean-hands',
      },
      {
        pageNumber: 3,
        text: 'स्वच्छ हातांनी तिने गोड आंबा खाल्ला!',
        phoneticText: 'Swachha haathaanni tine god aamba khaalla!',
        pictureId: 'pic-alpha-m',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- LKG ENGLISH (4 clear event pages) ---
  {
    id: 'story-lkg-en-1',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Ellie Elephant Helps the Little Duck',
    topic: 'Helping Others & Kindness',
    moralMessage: 'Big or small, everyone can lend a helping hand!',
    heroPictureId: 'pic-alpha-e',
    pages: [
      {
        pageNumber: 1,
        text: 'Baby Duck dropped her red umbrella near the pond bank.',
        pictureId: 'pic-bird-duck',
      },
      {
        pageNumber: 2,
        text: 'The pond water was deep, so Baby Duck could not reach her umbrella.',
        pictureId: 'pic-evs-water',
      },
      {
        pageNumber: 3,
        text: 'Kind Ellie Elephant stretched her long trunk and lifted the umbrella gently.',
        pictureId: 'pic-alpha-e',
      },
      {
        pageNumber: 4,
        text: '"Thank you, Ellie!" said Baby Duck. Kindness makes the best friends!',
        pictureId: 'pic-alpha-u',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-lkg-en-2',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'Rohan’s Rainbow Crayons',
    topic: 'Friendship & Nature',
    moralMessage: 'Sharing tools and colours helps everyone create beauty!',
    heroPictureId: 'pic-class-crayons',
    pages: [
      {
        pageNumber: 1,
        text: 'In art class, Rohan opened his bright box of seven crayons.',
        pictureId: 'pic-class-crayons',
      },
      {
        pageNumber: 2,
        text: 'His classmate Sara forgot her green crayon at home.',
        pictureId: 'pic-tree-mango',
      },
      {
        pageNumber: 3,
        text: 'Rohan smiled and said, "Let us colour the mango tree together!"',
        pictureId: 'pic-story-sharing',
      },
      {
        pageNumber: 4,
        text: 'Their teacher praised their teamwork and bright rainbow drawing!',
        pictureId: 'pic-weather-rainbow',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- LKG HINDI (4 clear pages) ---
  {
    id: 'story-lkg-hi-1',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'दयालु गाय और नन्हा पक्षी',
    topic: 'दयालुता और मदद (Kindness & Helping)',
    moralMessage: 'हमेशा अपने आस-पास के जीवों की मदद करनी चाहिए।',
    heroPictureId: 'pic-anim-cow',
    pages: [
      {
        pageNumber: 1,
        text: 'गर्मी की दोपहरी थी और खेत में तेज़ धूप थी।',
        phoneticText: 'Garmi ki dopahari thi aur khet mein tez dhoop thi.',
        pictureId: 'pic-season-summer',
      },
      {
        pageNumber: 2,
        text: 'एक छोटा कबूतर प्यास से थककर आम के पेड़ पर बैठा।',
        phoneticText: 'Ek chhota kabootar pyaas se thakkar aam ke ped par baitha.',
        pictureId: 'pic-bird-pigeon',
      },
      {
        pageNumber: 3,
        text: 'भूरी गाय ने पानी के बर्तन की तरफ़ सिर हिलाकर रास्ता दिखाया।',
        phoneticText: 'Bhoori gaay ne paani ke bartan ki taraf sir hilaakar raasta dikhaaya.',
        pictureId: 'pic-anim-cow',
      },
      {
        pageNumber: 4,
        text: 'पानी पीकर कबूतर खुश हुआ और मीठे गीत गाने लगा!',
        phoneticText: 'Paani peekar kabootar khush hua aur meethe geet gaane laga!',
        pictureId: 'pic-evs-water',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-lkg-hi-2',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'सड़क पार करने के नियम',
    topic: 'अच्छी आदतें और सुरक्षा',
    moralMessage: 'हमेशा ट्रैफ़िक बत्ती देखकर और बड़ों का हाथ पकड़कर सड़क पार करें।',
    heroPictureId: 'pic-evs-traffic-light',
    pages: [
      {
        pageNumber: 1,
        text: 'रोहन स्कूल जाने के लिए घर से निकला।',
        phoneticText: 'Rohan school jaane ke liye ghar se nikla.',
        pictureId: 'pic-class-bag',
      },
      {
        pageNumber: 2,
        text: 'चौराहे पर लाल बत्ती जली — सारी गाड़ियाँ रुक गईं।',
        phoneticText: 'Chauraahe par laal batti jali — saari gaadiyaan ruk gayin.',
        pictureId: 'pic-evs-traffic-light',
      },
      {
        pageNumber: 3,
        text: 'रोहन ने माँ का हाथ पकड़ा और ज़ेब्रा क्रॉसिंग से सड़क पार की।',
        phoneticText: 'Rohan ne maa ka haath pakda aur zebra crossing se sadak paar ki.',
        pictureId: 'pic-evs-family',
      },
      {
        pageNumber: 4,
        text: 'समय पर स्कूल पहुँचकर रोहन ने टीचर को नमस्ते कहा!',
        phoneticText: 'Samay par school pahunchkar Rohan ne teacher ko namaste kaha!',
        pictureId: 'pic-helper-teacher',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- LKG MARATHI (4 clear pages) ---
  {
    id: 'story-lkg-mr-1',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'खोवलेले पुस्तक आणि मैत्री',
    topic: 'मदत व मैत्री (Helping & Friendship)',
    moralMessage: 'मित्रांना अडचणीत मदत करणे हा खरा मित्रधर्म आहे.',
    heroPictureId: 'pic-class-book',
    pages: [
      {
        pageNumber: 1,
        text: 'साहिल आपले चित्रकलेचे पुस्तक शाळेत शोधत होता.',
        phoneticText: 'Saahil aaple chitrakaleche pustak shaalet shodhat hota.',
        pictureId: 'pic-class-book',
      },
      {
        pageNumber: 2,
        text: 'मीनाने बाकाखाली पडलेले ते पुस्तक पाहिले.',
        phoneticText: 'Meenaane baakaakhaali padlele te pustak paahile.',
        pictureId: 'pic-helper-teacher',
      },
      {
        pageNumber: 3,
        text: 'मीनाने पुस्तक उचलून साहिलला प्रेमाने परत दिले.',
        phoneticText: 'Meenaane pustak uchalun Saahil-la premaane parat dile.',
        pictureId: 'pic-story-sharing',
      },
      {
        pageNumber: 4,
        text: 'दोघांनी एकत्र शाळेचे चित्र रंगवले आणि आनंद मानला!',
        phoneticText: 'Doghaanni ekatra shaaleche chitra rangavle aani aanand maanla!',
        pictureId: 'pic-evs-school',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-lkg-mr-2',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'फुलपाखरू आणि ससा',
    topic: 'निसर्ग व प्राणी (Nature & Animals)',
    moralMessage: 'झाडे आणि फुले आपल्या पृथ्वीला सुंदर ठेवतात.',
    heroPictureId: 'pic-insect-butterfly',
    pages: [
      {
        pageNumber: 1,
        text: 'ससा मऊ गवतावर आनंदाने उड्या मारत होता.',
        phoneticText: 'Sasa mau gavtaavar aanandaane udya maarat hota.',
        pictureId: 'pic-anim-rabbit',
      },
      {
        pageNumber: 2,
        text: 'आकाशातून रंगीत फुलपाखरू खाली उतरले.',
        phoneticText: 'Aakaashaatun rangeet phulpaakharu khaali utarle.',
        pictureId: 'pic-insect-butterfly',
      },
      {
        pageNumber: 3,
        text: 'दोघांनी मिळून झाडाला ताजे पाणी घातले.',
        phoneticText: 'Doghaanni milun jhaadaala taaje paani ghaatle.',
        pictureId: 'pic-tree-mango',
      },
      {
        pageNumber: 4,
        text: 'थोड्याच वेळात आकाशात सात रंगांचे इंद्रधनुष्य दिसले!',
        phoneticText: 'Thodyaach velaat aakaashaat saat rangaanchya indradhanushya disle!',
        pictureId: 'pic-weather-rainbow',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG ENGLISH (5 rich pages with clear honesty/cleanliness moral) ---
  {
    id: 'story-ukg-en-1',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'Aarav’s Honest Find',
    topic: 'Honesty & Good Habits',
    moralMessage: 'Honesty makes you trustworthy and brings joy to everyone!',
    heroPictureId: 'pic-alpha-w',
    pages: [
      {
        pageNumber: 1,
        text: 'After school, Aarav walked past the school gate with his blue bag.',
        pictureId: 'pic-evs-school',
      },
      {
        pageNumber: 2,
        text: 'Under the big mango tree, he spotted a shiny wrist watch lying on the grass.',
        pictureId: 'pic-alpha-w',
      },
      {
        pageNumber: 3,
        text: 'Aarav thought carefully: "This does not belong to me. Someone must be worried!"',
        pictureId: 'pic-tree-mango',
      },
      {
        pageNumber: 4,
        text: 'He walked back and handed the watch safely to his class teacher.',
        pictureId: 'pic-helper-teacher',
      },
      {
        pageNumber: 5,
        text: 'The teacher smiled proudly and rewarded Aarav with a Golden Honesty Star!',
        pictureId: 'pic-count-stars',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-ukg-en-2',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'Festival of Cleanliness & Lights',
    topic: 'Cleanliness, Family & Festivals',
    moralMessage: 'Keeping our home and street clean is the best way to welcome every festival!',
    heroPictureId: 'pic-fest-diya',
    pages: [
      {
        pageNumber: 1,
        text: 'Diwali week had arrived on the calendar, and Tara was very excited!',
        pictureId: 'pic-obj-calendar',
      },
      {
        pageNumber: 2,
        text: 'First, Tara neatly stacked all her storybooks and toys on the shelf.',
        pictureId: 'pic-class-book',
      },
      {
        pageNumber: 3,
        text: 'Then she helped her grandmother wash fruit and make sweet rotis for neighbours.',
        pictureId: 'pic-food-roti',
      },
      {
        pageNumber: 4,
        text: 'In the evening, the family placed glowing clay diyas cleanly along the balcony.',
        pictureId: 'pic-fest-diya',
      },
      {
        pageNumber: 5,
        text: 'Their clean, warm home shone brighter than all the stars in the sky!',
        pictureId: 'pic-evs-family',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG HINDI (4-5 rich pages) ---
  {
    id: 'story-ukg-hi-1',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'ईमानदार कबीर और डाकिया चाचा',
    topic: 'ईमानदारी और कर्तव्य (Honesty & Helping)',
    moralMessage: 'ईमानदारी और समय पर दूसरों की मदद करना सबसे बड़ा गुण है।',
    heroPictureId: 'pic-helper-postman',
    pages: [
      {
        pageNumber: 1,
        text: 'सुबह डाकिया चाचा अपनी साइकिल पर चिट्ठियाँ बाँटने जा रहे थे।',
        phoneticText: 'Subah daakiya chacha apni cycle par chitthiyaan baantne ja rahe the.',
        pictureId: 'pic-helper-postman',
      },
      {
        pageNumber: 2,
        text: 'अचानक मोड़ पर उनके झोले से एक ज़रूरी पत्र नीचे गिर गया।',
        phoneticText: 'Achaanak mod par unke jhole se ek zaroori patra neeche gir gaya.',
        pictureId: 'pic-veh-bicycle',
      },
      {
        pageNumber: 3,
        text: 'कबीर ने वह पत्र उठाया और दौड़कर डाकिया चाचा को आवाज़ दी।',
        phoneticText: 'Kabeer ne wah patra uthaaya aur daudkar daakiya chacha ko aawaaz di.',
        pictureId: 'pic-evs-clean-hands',
      },
      {
        pageNumber: 4,
        text: 'डाकिया चाचा ने कबीर की ईमानदारी और मदद की दिल से तारीफ़ की!',
        phoneticText: 'Daakiya chacha ne Kabeer ki imaandaari aur madad ki dil se taareef ki!',
        pictureId: 'pic-story-sharing',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-ukg-hi-2',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'प्रकृति की देखभाल — पानी बचाओ',
    topic: 'निसर्ग, स्वच्छता और अच्छी आदत',
    moralMessage: 'जल ही जीवन है — पानी की एक भी बूँद व्यर्थ न करें।',
    heroPictureId: 'pic-evs-water',
    pages: [
      {
        pageNumber: 1,
        text: 'रिया बगीचे के फूलों को पानी दे रही थी।',
        phoneticText: 'Riya bageeche ke phoolon ko paani de rahi thi.',
        pictureId: 'pic-flower-sunflower',
      },
      {
        pageNumber: 2,
        text: 'उसने देखा कि स्कूल का नल थोड़ा खुला रह गया है और पानी टपक रहा है।',
        phoneticText: 'Usne dekha ki school ka nal thoda khula reh gaya hai aur paani tapak raha hai.',
        pictureId: 'pic-evs-water',
      },
      {
        pageNumber: 3,
        text: 'रिया ने तुरंत नल को कसकर बंद किया ताकि पानी बर्बाद न हो।',
        phoneticText: 'Riya ne turant nal ko kaskar band kiya taaki paani barbaad na ho.',
        pictureId: 'pic-evs-school',
      },
      {
        pageNumber: 4,
        text: 'टीचर ने बताया कि पानी बचाने से सभी पेड़-पौधे, पक्षी और हम सुरक्षित रहते हैं!',
        phoneticText: 'Teacher ne bataaya ki paani bachaane se sabhi ped-paudhe, pakshi aur hum surakshit rehte hain!',
        pictureId: 'pic-flower-lotus',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG MARATHI (4 rich pages) ---
  {
    id: 'story-ukg-mr-1',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'खरेपणाचा तारा (प्रामाणिक अनया)',
    topic: 'प्रामाणिकपणा व चांगली सवय (Honesty)',
    moralMessage: 'नेहमी खरे बोलावे आणि सापडलेली वस्तू मालकाला परत करावी.',
    heroPictureId: 'pic-class-pencil',
    pages: [
      {
        pageNumber: 1,
        text: 'अनयाला शाळेच्या बागेत एक नवीन रंगीत पेन्सिल बॉक्स सापडला.',
        phoneticText: 'Anayaala shaalechya baaget ek naveen rangeet pencil box saapadla.',
        pictureId: 'pic-class-crayons',
      },
      {
        pageNumber: 2,
        text: 'तिने लगेच तो बॉक्स आपल्या बाईंकडे नेऊन दिला.',
        phoneticText: 'Tine lagech to box aaplya baainkade neun dila.',
        pictureId: 'pic-helper-teacher',
      },
      {
        pageNumber: 3,
        text: 'बाईंनी तपासले तेव्हा कळले की तो बॉक्स कबीरचा होता.',
        phoneticText: 'Baainni tapaasle tevha kalle ki to box Kabeercha hota.',
        pictureId: 'pic-class-bag',
      },
      {
        pageNumber: 4,
        text: 'प्रामाणिकपणामुळे अनयाला शाळेत "सोन्याचा तारा" बक्षीस मिळाला!',
        phoneticText: 'Praamaanikpanamule Anayaala shaalet "Sonyaacha Taara" bakshis milaala!',
        pictureId: 'pic-count-stars',
      },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'story-ukg-mr-2',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'आपला देश, आपला स्वच्छ परिसर',
    topic: 'स्वच्छता, निसर्ग आणि देशप्रेम',
    moralMessage: 'आपला परिसर स्वच्छ ठेवणे ही प्रत्येक लहान मुलाची सुंदर जबाबदारी आहे.',
    heroPictureId: 'pic-india-flag',
    pages: [
      {
        pageNumber: 1,
        text: 'रविवारच्या सकाळी मित्रांनी उद्यान स्वच्छ करण्याचे ठरवले.',
        phoneticText: 'Ravivaarchya sakaali mitraanni udyaan swachha karnyaache tharavle.',
        pictureId: 'pic-story-sharing',
      },
      {
        pageNumber: 2,
        text: 'सर्व मुलांनी पडलेला कचरा कचरापेटीत टाकला आणि झाडांना पाणी दिले.',
        phoneticText: 'Sarva mulaanni padlela kachra kachraapetitaakla aani jhaadaanna paani dile.',
        pictureId: 'pic-tree-mango',
      },
      {
        pageNumber: 3,
        text: 'स्वच्छ उद्यानात सुंदर मोर आणि फुलपाखरे नाचू लागली.',
        phoneticText: 'Swachha udyaanaat sundar mor aani phulpaakhare naachu laagli.',
        pictureId: 'pic-bird-peacock',
      },
      {
        pageNumber: 4,
        text: 'स्वच्छ भारत, सुंदर भारत! सर्व मुलांनी आनंदाने तिरंग्याला वंदन केले.',
        phoneticText: 'Swachha Bharat, Sundar Bharat! Sarva mulaanni aanandaane Tirangyaala vandan kele.',
        pictureId: 'pic-india-flag',
      },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- FULL-YEAR EXPANSION: 9 ADDITIONAL ILLUSTRATED STORIES (TOTAL = 27 STORIES) ---
  {
    id: 'story-nur-en-3',
    kgClass: 'Nursery',
    language: 'en-IN',
    title: 'Bouncy Frog Finds a Friend',
    topic: 'Kindness & Play',
    moralMessage: 'Playing kindly makes new friends everywhere!',
    heroPictureId: 'pic-gk-frog',
    pages: [
      { pageNumber: 1, text: 'Little green frog hops near the cool blue pond.', pictureId: 'pic-gk-frog' },
      { pageNumber: 2, text: 'He sees a fluffy white sheep resting on the grass.', pictureId: 'pic-gk-sheep' },
      { pageNumber: 3, text: 'They jump and giggle together under the bright sun!', pictureId: 'pic-action-jump' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-nur-hi-3',
    kgClass: 'Nursery',
    language: 'hi-IN',
    title: 'छोटी मेंढक और बारिश',
    topic: 'बारिश और खुशी',
    moralMessage: 'हर मौसम में प्रकृति का आनंद लेना चाहिए।',
    heroPictureId: 'pic-season-rainy',
    pages: [
      { pageNumber: 1, text: 'आसमान में काले बादल आए और बूँदें गिरीं।', phoneticText: 'Aasmaan mein kaale baadal aaye aur boondein girin.', pictureId: 'pic-season-rainy' },
      { pageNumber: 2, text: 'हरा मेंढक तालाब के पास टर्र-टर्र गाकर नाचा।', phoneticText: 'Hara mendhak taalaab ke paas tarr-tarr gaakar naacha.', pictureId: 'pic-gk-frog' },
      { pageNumber: 3, text: 'बारिश के बाद सुंदर इंद्रधनुष देखकर सब खुश हुए!', phoneticText: 'Baarish ke baad sundar indradhanush dekhkar sab khush hue!', pictureId: 'pic-weather-rainbow' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-nur-mr-3',
    kgClass: 'Nursery',
    language: 'mr-IN',
    title: 'छोटी मेंढी आणि छत्री',
    topic: 'मदत व पावसाळा',
    moralMessage: 'मित्रासोबत आपली छत्री वाटून घेतल्याने आनंद वाढतो!',
    heroPictureId: 'pic-gk-sheep',
    pages: [
      { pageNumber: 1, text: 'सकाळी अचानक रिमझिम पाऊस सुरू झाला.', phoneticText: 'Sakaali achaanak rimjhim paaus suru jhaala.', pictureId: 'pic-season-rainy' },
      { pageNumber: 2, text: 'पांढरी मेंढी ओली होत होती, सशाने तिला छत्रीत बोलावले.', phoneticText: 'Paandhari mendhi oli hot hoti, sashaane tila chhatrit bolaavle.', pictureId: 'pic-gk-sheep' },
      { pageNumber: 3, text: 'दोघे मित्र हसत-हसत घरी पोहोचले!', phoneticText: 'Doghe mitra hasat-hasat ghari pohochle!', pictureId: 'pic-story-sharing' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-lkg-en-3',
    kgClass: 'LKG',
    language: 'en-IN',
    title: 'The Little Seed That Grew Tall',
    topic: 'Plants & Patience',
    moralMessage: 'Care, sunlight, water and patience help every little seed grow strong!',
    heroPictureId: 'pic-evs-plant-parts',
    pages: [
      { pageNumber: 1, text: 'Meera planted a tiny seed in soft brown garden soil.', pictureId: 'pic-evs-plant-parts' },
      { pageNumber: 2, text: 'Every morning she gave it gentle water and warm sunlight.', pictureId: 'pic-evs-water' },
      { pageNumber: 3, text: 'Soon green leaves popped up and a pink flower bloomed!', pictureId: 'pic-flower-lotus' },
      { pageNumber: 4, text: 'Meera learned that caring every day makes wonderful things grow!', pictureId: 'pic-math-tall-short' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-lkg-hi-3',
    kgClass: 'LKG',
    language: 'hi-IN',
    title: 'नन्हा पौधा और सूरज',
    topic: 'पौधे और देखभाल',
    moralMessage: 'पेड़-पौधों की देखभाल करने से धरती हरी-भरी रहती है।',
    heroPictureId: 'pic-evs-plant-parts',
    pages: [
      { pageNumber: 1, text: 'अमन ने गमले में एक छोटा बीज बोया।', phoneticText: 'Aman ne gamle mein ek chhota beej boya.', pictureId: 'pic-evs-plant-parts' },
      { pageNumber: 2, text: 'उसने रोज़ सुबह पौधे को थोड़ा पानी दिया।', phoneticText: 'Usne roz subah paudhe ko thoda paani diya.', pictureId: 'pic-evs-water' },
      { pageNumber: 3, text: 'धूप और पानी से पौधे में हरी पत्तियाँ और फूल खिल गए।', phoneticText: 'Dhoop aur paani se paudhe mein hari pattiyaan aur phool khil gaye.', pictureId: 'pic-flower-sunflower' },
      { pageNumber: 4, text: 'दादाजी ने कहा — पेड़ हमारे सच्चे दोस्त हैं!', phoneticText: 'Dadaaji ne kaha — ped hamaare sachche dost hain!', pictureId: 'pic-tree-mango' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-lkg-mr-3',
    kgClass: 'LKG',
    language: 'mr-IN',
    title: 'छोटे रोपटे आणि पाणी',
    topic: 'निसर्ग व काळजी',
    moralMessage: 'रोज थोडी काळजी घेतल्यास छोटे रोप मोठे झाड बनते.',
    heroPictureId: 'pic-evs-plant-parts',
    pages: [
      { pageNumber: 1, text: 'ईशाने अंगणात एक छोटे रोपटे लावले.', phoneticText: 'Ishaane anganaat ek chhote ropte laavle.', pictureId: 'pic-evs-plant-parts' },
      { pageNumber: 2, text: 'तिने रोज सकाळी रोपट्याला स्वच्छ पाणी घातले.', phoneticText: 'Tine roj sakaali roptyaala swachha paani ghaatle.', pictureId: 'pic-evs-water' },
      { pageNumber: 3, text: 'सूर्यकिरणांमुळे रोपट्याला हिरवी पाने आणि सुंदर फूल आले.', phoneticText: 'Suryakiranaanmule roptyaala hirvi paane aani sundar phool aale.', pictureId: 'pic-flower-sunflower' },
      { pageNumber: 4, text: 'झाडे आपल्याला सावली आणि फळे देतात — त्यांची काळजी घ्या!', phoneticText: 'Jhaade aaplyaala saavali aani phale detaat — tyaanchi kaalji ghya!', pictureId: 'pic-tree-mango' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-ukg-en-3',
    kgClass: 'UKG',
    language: 'en-IN',
    title: 'Three O’Clock Smart Saver',
    topic: 'Time & Saving Habits',
    moralMessage: 'Respecting time and saving small coins builds great habits for life!',
    heroPictureId: 'pic-math-clock-3',
    pages: [
      { pageNumber: 1, text: "At 3 o'clock after school, Diya finished her homework neatly on time.", pictureId: 'pic-math-clock-3' },
      { pageNumber: 2, text: 'Grandpa gifted her a shiny ₹5 coin for being punctual and helpful.', pictureId: 'pic-math-coin' },
      { pageNumber: 3, text: 'Instead of buying junk snacks, Diya saved the coin in her piggy bank.', pictureId: 'pic-habit-tidy' },
      { pageNumber: 4, text: 'Later she bought a storybook to share with her classmates!', pictureId: 'pic-class-book' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-ukg-hi-3',
    kgClass: 'UKG',
    language: 'hi-IN',
    title: 'समय का महत्व — तीन बजे की घंटी',
    topic: 'समय और बचत की आदत',
    moralMessage: 'समय पर काम करने और बचत करने से हर सपना पूरा होता है।',
    heroPictureId: 'pic-math-clock-3',
    pages: [
      { pageNumber: 1, text: 'घड़ी में ठीक तीन बजे आर्यन ने अपना होमवर्क पूरा किया।', phoneticText: 'Ghadi mein theek teen baje Aryan ne apna homework poora kiya.', pictureId: 'pic-math-clock-3' },
      { pageNumber: 2, text: 'दादी ने खुश होकर उसे ₹5 का चमकता सिक्का दिया।', phoneticText: 'Daadi ne khush hokar use paanch rupaye ka chamakta sikka diya.', pictureId: 'pic-math-coin' },
      { pageNumber: 3, text: 'आर्यन ने सिक्का अपनी गुल्लक में सँभालकर रख लिया।', phoneticText: 'Aryan ne sikka apni gullak mein sambhaalkar rakh liya.', pictureId: 'pic-habit-tidy' },
      { pageNumber: 4, text: 'महीने के अंत में उसने प्यारी कहानी की किताब खरीदी!', phoneticText: 'Maheene ke ant mein usne pyaari kahaani ki kitaab khareedi!', pictureId: 'pic-class-book' },
    ],
    published: true,
    orderIndex: 3,
  },
  {
    id: 'story-ukg-mr-3',
    kgClass: 'UKG',
    language: 'mr-IN',
    title: 'वेळेचे महत्त्व आणि बचत',
    topic: 'वेळ व चांगली सवय',
    moralMessage: 'वेळेवर अभ्यास आणि छोटी बचत आपल्याला हुशार बनवते.',
    heroPictureId: 'pic-math-clock-3',
    pages: [
      { pageNumber: 1, text: 'घड्याळात तीन वाजता तन्वीने आपला अभ्यास पूर्ण केला.', phoneticText: 'Ghadyaalaat teen vaajta Tanvine aapla abhyaas poorna kela.', pictureId: 'pic-math-clock-3' },
      { pageNumber: 2, text: 'आजोबांनी तिला शाबासकी म्हणून ५ रुपयांचे नाणे दिले.', phoneticText: 'Aajobaanni tila shaabaaski mhanun paach rupayaanche naane dile.', pictureId: 'pic-math-coin' },
      { pageNumber: 3, text: 'तन्वीने ते नाणे आपल्या गल्ल्यात जपून ठेवले.', phoneticText: 'Tanvine te naane aaplya gallyaat japun thevle.', pictureId: 'pic-habit-tidy' },
      { pageNumber: 4, text: 'त्या बचतीतून तिने सुंदर चित्रकलेचे पुस्तक घेतले!', phoneticText: 'Tyaa bachatitun tine sundar chitrakaleche pustak ghetle!', pictureId: 'pic-class-book' },
    ],
    published: true,
    orderIndex: 3,
  },
];

export function getRhymesForClassAndLanguage(
  kgClass: KgClassLevel,
  language?: KgLanguageCode,
  allRhymes: KgRhymeItem[] = KG_PHASE3_RHYMES,
  includeUnpublished = false
): KgRhymeItem[] {
  return allRhymes
    .filter(
      (r) =>
        r.kgClass === kgClass &&
        (!language || r.language === language) &&
        (includeUnpublished || r.published)
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getStoriesForClassAndLanguage(
  kgClass: KgClassLevel,
  language?: KgLanguageCode,
  allStories: KgPictureStoryItem[] = KG_PHASE3_STORIES,
  includeUnpublished = false
): KgPictureStoryItem[] {
  return allStories
    .filter(
      (s) =>
        s.kgClass === kgClass &&
        (!language || s.language === language) &&
        (includeUnpublished || s.published)
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);
}
