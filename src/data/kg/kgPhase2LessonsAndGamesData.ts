import type { KgClassLevel } from '../../types';
import type { KgSubjectId } from './kgFlashcardsData';
import type {
  KgLessonItem,
  KgListenSoundItem,
  KgGameActivity,
  KgPracticeOrAssessmentQuestion,
} from './kgLessonsAndGamesData';

// ============================================================================
// PHASE 2: MARATHI, HINDI & EVS LESSONS, LISTEN BOARDS, GAMES & QUIZZES
// Strictly age-differentiated for Nursery (3-4), LKG (4-5), and UKG (5-6).
// ============================================================================

export const KG_PHASE2_LESSONS: KgLessonItem[] = [
  // ==========================================
  // MARATHI — NURSERY (Age 3–4)
  // ==========================================
  {
    id: 'les-nur-mar-1',
    kgClass: 'Nursery',
    subject: 'marathi',
    title: 'मराठी स्वर ओळख (अ ते ऊ)',
    subtitle: 'चित्र पाहून अ, आ, इ, ई, उ, ऊ शिकूया',
    objective: 'ओळख आणि उच्चार: अ–अननस, आ–आंबा, उ–घुबड, ऊ–ऊस.',
    heroPictureId: 'pic-alpha-m',
    heroEmoji: '🥭',
    audioNarration: 'चला मराठी स्वर अ ते ऊ चित्रांसह शिकूया!',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'अ — अननस', subLabel: 'Pineapple', pictureId: 'pic-fruit-pineapple', audioText: 'अ. अननस', audioLang: 'mr-IN', phoneticHint: 'a — a-na-nas' },
      { label: 'आ — आंबा', subLabel: 'Mango', pictureId: 'pic-alpha-m', audioText: 'आ. आंबा', audioLang: 'mr-IN', phoneticHint: 'aa — aam-baa' },
      { label: 'इ — चिंच / इंद्रधनुष्य', subLabel: 'Tamarind', pictureId: 'pic-fruit-tamarind', audioText: 'इ. इमली आणि चिंच', audioLang: 'mr-IN', phoneticHint: 'i — i-ma-li' },
      { label: 'ऊ — ऊस', subLabel: 'Sugarcane', pictureId: 'pic-fruit-sugarcane', audioText: 'ऊ. गोड ऊस', audioLang: 'mr-IN', phoneticHint: 'oo — oos' },
    ],
  },
  {
    id: 'les-nur-mar-2',
    kgClass: 'Nursery',
    subject: 'marathi',
    title: 'फळे, फुले आणि रंग',
    subtitle: 'रंगीत चित्रे पाहून सोपे मराठी शब्द बोला',
    objective: 'फळे (केळे, द्राक्षे), फुले (गुलाब, कमळ) व रंगांची मराठी नावे ओळखणे.',
    heroPictureId: 'pic-flower-lotus',
    heroEmoji: '🪷',
    audioNarration: 'आता फळे, फुले आणि रंगांची मराठी नावे ऐकूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'केळे', subLabel: 'पिवळे फळ', pictureId: 'pic-fruit-banana', audioText: 'पिवळे केळे', audioLang: 'mr-IN', phoneticHint: 'ke-le' },
      { label: 'गुलाब', subLabel: 'सुंदर फूल', pictureId: 'pic-alpha-r', audioText: 'लाल गुलाब', audioLang: 'mr-IN', phoneticHint: 'gu-laab' },
      { label: 'कमळ', subLabel: 'पाण्यातील फूल', pictureId: 'pic-flower-lotus', audioText: 'कमळ', audioLang: 'mr-IN', phoneticHint: 'ka-mal' },
      { label: 'निळा रंग', subLabel: 'Blue Colour', pictureId: 'pic-colour-blue', audioText: 'निळा रंग', audioLang: 'mr-IN', phoneticHint: 'ni-laa rang' },
    ],
  },
  {
    id: 'les-nur-mar-3',
    kgClass: 'Nursery',
    subject: 'marathi',
    title: 'माझे आवडते प्राणी व पक्षी',
    subtitle: 'चित्र पाहून प्राणी व पक्ष्यांची ओळख',
    objective: 'गाय, मांजर, पोपट, मोर ही मराठी नावे ऐकून ओळखणे.',
    heroPictureId: 'pic-bird-peacock',
    heroEmoji: '🦚',
    audioNarration: 'मांजर, गाय, पोपट आणि मोर यांची मराठी नावे ऐकूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'मांजर', subLabel: 'म्याऊँ म्याऊँ!', pictureId: 'pic-alpha-c', audioText: 'मांजर', audioLang: 'mr-IN', phoneticHint: 'maan-jar' },
      { label: 'गाय', subLabel: 'हंबा!', pictureId: 'pic-anim-cow', audioText: 'गाय', audioLang: 'mr-IN', phoneticHint: 'gaay' },
      { label: 'पोपट', subLabel: 'हिरवा पक्षी', pictureId: 'pic-alpha-p', audioText: 'पोपट', audioLang: 'mr-IN', phoneticHint: 'po-pat' },
      { label: 'मोर', subLabel: 'नाचणारा मोर', pictureId: 'pic-bird-peacock', audioText: 'मोर', audioLang: 'mr-IN', phoneticHint: 'mor' },
    ],
  },

  // ==========================================
  // MARATHI — LKG (Age 4–5)
  // ==========================================
  {
    id: 'les-lkg-mar-1',
    kgClass: 'LKG',
    subject: 'marathi',
    title: 'व्यंजन ओळख: क, ख, ग, घ',
    subtitle: 'अक्षर आणि चित्र जोडून मराठी व्यंजन शिका',
    objective: 'क ते घ व्यंजनांचा ध्वनी आणि चित्र संबंध समजणे.',
    heroPictureId: 'pic-veg-carrot',
    heroEmoji: '🥕',
    audioNarration: 'चला क, ख, ग, घ व्यंजने चित्रांसह शिकूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'क — कमळ', subLabel: 'Lotus', pictureId: 'pic-flower-lotus', audioText: 'क पासून कमळ', audioLang: 'mr-IN', phoneticHint: 'ka — ka-mal' },
      { label: 'ख — खडू / पेन्सिल', subLabel: 'Writing Tool', pictureId: 'pic-class-pencil', audioText: 'ख पासून खडू', audioLang: 'mr-IN', phoneticHint: 'kha — kha-du' },
      { label: 'ग — गाजर', subLabel: 'Carrot', pictureId: 'pic-veg-carrot', audioText: 'ग पासून गाजर', audioLang: 'mr-IN', phoneticHint: 'ga — gaa-jar' },
      { label: 'घ — घड्याळ', subLabel: 'Clock', pictureId: 'pic-house-clock', audioText: 'घ पासून घड्याळ', audioLang: 'mr-IN', phoneticHint: 'gha — gha-dyaal' },
    ],
  },
  {
    id: 'les-lkg-mar-2',
    kgClass: 'LKG',
    subject: 'marathi',
    title: 'फळे, भाज्या आणि वस्तू',
    subtitle: 'दररोजच्या वस्तूंची आणि भाज्यांची मराठी नावे',
    objective: 'कांदा, बटाटा, टोमॅटो, चमचा, छत्री आणि जग ओळखणे.',
    heroPictureId: 'pic-veg-tomato',
    heroEmoji: '🍅',
    audioNarration: 'रोजच्या वापरातील भाज्या आणि वस्तूंची नावे शिकूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'च — चमचा', subLabel: 'Spoon', pictureId: 'pic-house-spoon', audioText: 'चमचा', audioLang: 'mr-IN', phoneticHint: 'cham-chaa' },
      { label: 'छ — छत्री', subLabel: 'Umbrella', pictureId: 'pic-alpha-u', audioText: 'छत्री', audioLang: 'mr-IN', phoneticHint: 'chha-tree' },
      { label: 'ट — टोमॅटो', subLabel: 'Tomato', pictureId: 'pic-veg-tomato', audioText: 'लाल टोमॅटो', audioLang: 'mr-IN', phoneticHint: 'to-ma-to' },
      { label: 'कांदा व बटाटा', subLabel: 'Onion & Potato', pictureId: 'pic-veg-onion', audioText: 'कांदा', audioLang: 'mr-IN', phoneticHint: 'kaan-daa' },
    ],
  },
  {
    id: 'les-lkg-mar-3',
    kgClass: 'LKG',
    subject: 'marathi',
    title: 'सोपे दोन अक्षरी मराठी शब्द',
    subtitle: 'अक्षरे जोडून शब्द वाचन',
    objective: 'क + प = कप, ब + स = बस, प + न = पान वाचन सराव.',
    heroPictureId: 'pic-house-cup',
    heroEmoji: '☕',
    audioNarration: 'दोन अक्षरे जोडून कप, बस आणि पान हे शब्द वाचूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'क + प = कप', subLabel: 'Cup', pictureId: 'pic-house-cup', audioText: 'कप', audioLang: 'mr-IN', phoneticHint: 'ka-pa' },
      { label: 'ब + स = बस', subLabel: 'Bus', pictureId: 'pic-veh-bus', audioText: 'बस', audioLang: 'mr-IN', phoneticHint: 'ba-sa' },
      { label: 'पा + न = पान', subLabel: 'Leaf', pictureId: 'pic-flower-leaf', audioText: 'पान', audioLang: 'mr-IN', phoneticHint: 'paa-na' },
      { label: 'ज + ग = जग', subLabel: 'Jug', pictureId: 'pic-alpha-j', audioText: 'जग', audioLang: 'mr-IN', phoneticHint: 'ja-ga' },
    ],
  },

  // ==========================================
  // MARATHI — UKG (Age 5–6)
  // ==========================================
  {
    id: 'les-ukg-mar-1',
    kgClass: 'UKG',
    subject: 'marathi',
    title: 'तीन अक्षरी शब्द व चित्र जुळणी',
    subtitle: 'क-म-ळ, ब-द-क, प-तं-ग शब्द वाचन',
    objective: 'तीन अक्षरांचे शब्द वाचून योग्य चित्राशी जुळवणे.',
    heroPictureId: 'pic-bird-duck',
    heroEmoji: '🦆',
    audioNarration: 'कमळ, बदक, पतंग आणि विमान हे शब्द मोठ्याने वाचा.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'कमळ (क-म-ळ)', subLabel: 'Lotus', pictureId: 'pic-flower-lotus', audioText: 'कमळ', audioLang: 'mr-IN', phoneticHint: 'ka-ma-la' },
      { label: 'बदक (ब-द-क)', subLabel: 'Duck', pictureId: 'pic-bird-duck', audioText: 'बदक', audioLang: 'mr-IN', phoneticHint: 'ba-da-ka' },
      { label: 'पतंग (प-तं-ग)', subLabel: 'Kite', pictureId: 'pic-alpha-k', audioText: 'पतंग', audioLang: 'mr-IN', phoneticHint: 'pa-tang' },
      { label: 'विमान (वि-मा-न)', subLabel: 'Aeroplane', pictureId: 'pic-veh-plane', audioText: 'विमान', audioLang: 'mr-IN', phoneticHint: 'vi-maan' },
    ],
  },
  {
    id: 'les-ukg-mar-2',
    kgClass: 'UKG',
    subject: 'marathi',
    title: 'सोपी मराठी वाक्ये वाचूया',
    subtitle: 'चित्रावरून छोटे वाक्य ओळखणे',
    objective: 'अर्थपूर्ण छोटी मराठी वाक्ये वाचणे आणि समजणे.',
    heroPictureId: 'pic-evs-school',
    heroEmoji: '🏫',
    audioNarration: 'चित्र पाहून सोपी मराठी वाक्ये वाचण्याचा सराव करूया.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'हा गोड आंबा आहे.', subLabel: 'Sweet Mango', pictureId: 'pic-alpha-m', audioText: 'हा गोड आंबा आहे.', audioLang: 'mr-IN', phoneticHint: 'haa god aam-baa aa-he' },
      { label: 'तो हिरवा पोपट आहे.', subLabel: 'Green Parrot', pictureId: 'pic-alpha-p', audioText: 'तो हिरवा पोपट आहे.', audioLang: 'mr-IN', phoneticHint: 'to hir-vaa po-pat aa-he' },
      { label: 'ही माझी सुंदर शाळा आहे.', subLabel: 'My School', pictureId: 'pic-evs-school', audioText: 'ही माझी सुंदर शाळा आहे.', audioLang: 'mr-IN', phoneticHint: 'hee maa-jhee sun-dar shaa-laa aa-he' },
      { label: 'पाऊस छान पडत आहे.', subLabel: 'Lovely Rain', pictureId: 'pic-evs-rain', audioText: 'पाऊस छान पडत आहे.', audioLang: 'mr-IN', phoneticHint: 'paa-oos chhaan pa-dat aa-he' },
    ],
  },
  {
    id: 'les-ukg-mar-3',
    kgClass: 'UKG',
    subject: 'marathi',
    title: 'माझी शाळा आणि वस्तू',
    subtitle: 'शाळेतील वस्तूंची मराठी नावे',
    objective: 'पुस्तक, पेन्सिल, दप्तर, फळा ओळखणे व वाक्यात वापरणे.',
    heroPictureId: 'pic-class-bag',
    heroEmoji: '🎒',
    audioNarration: 'माझ्या दप्तरात पुस्तक आणि पेन्सिल आहे.',
    audioLang: 'mr-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'पुस्तक', subLabel: 'Book', pictureId: 'pic-class-book', audioText: 'पुस्तक', audioLang: 'mr-IN', phoneticHint: 'pus-tak' },
      { label: 'पेन्सिल', subLabel: 'Pencil', pictureId: 'pic-class-pencil', audioText: 'पेन्सिल', audioLang: 'mr-IN', phoneticHint: 'pen-sil' },
      { label: 'दप्तर', subLabel: 'School Bag', pictureId: 'pic-class-bag', audioText: 'दप्तर', audioLang: 'mr-IN', phoneticHint: 'dap-tar' },
      { label: 'फळा', subLabel: 'Blackboard', pictureId: 'pic-class-board', audioText: 'फळा', audioLang: 'mr-IN', phoneticHint: 'pha-laa' },
    ],
  },

  // ==========================================
  // HINDI — NURSERY (Age 3–4)
  // ==========================================
  {
    id: 'les-nur-hin-1',
    kgClass: 'Nursery',
    subject: 'hindi',
    title: 'हिंदी स्वर: अ से ऊ तक',
    subtitle: 'रंगीन चित्रों के साथ स्वर पहचानो',
    objective: 'अ–अनार, आ–आम, इ–इमली, ई–ईख, उ–उल्लू, ऊ–ऊँट पहचानना।',
    heroPictureId: 'pic-fruit-pomegranate',
    heroEmoji: '🍎',
    audioNarration: 'आओ हिंदी स्वर अ से ऊ तक चित्र देखकर सीखें!',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'अ — अनार', subLabel: 'Pomegranate', pictureId: 'pic-fruit-pomegranate', audioText: 'अ से अनार', audioLang: 'hi-IN', phoneticHint: 'a — a-naar' },
      { label: 'आ — आम', subLabel: 'Mango', pictureId: 'pic-alpha-m', audioText: 'आ से आम', audioLang: 'hi-IN', phoneticHint: 'aa — aam' },
      { label: 'इ — इमली', subLabel: 'Tamarind', pictureId: 'pic-fruit-tamarind', audioText: 'इ से इमली', audioLang: 'hi-IN', phoneticHint: 'i — i-ma-li' },
      { label: 'ऊ — ऊँट', subLabel: 'Camel', pictureId: 'pic-anim-camel', audioText: 'ऊ से ऊँट', audioLang: 'hi-IN', phoneticHint: 'oo — oont' },
    ],
  },
  {
    id: 'les-nur-hin-2',
    kgClass: 'Nursery',
    subject: 'hindi',
    title: 'फल, फूल और रंग',
    subtitle: 'चित्र देखकर हिंदी नाम बोलना सीखो',
    objective: 'केला, अंगूर, गुलाब, कमल और रंगों के हिंदी नाम सीखना।',
    heroPictureId: 'pic-alpha-r',
    heroEmoji: '🌹',
    audioNarration: 'चलो फल, फूल और रंगों के हिंदी नाम सुनें।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'केला', subLabel: 'पीला फल', pictureId: 'pic-fruit-banana', audioText: 'पीला केला', audioLang: 'hi-IN', phoneticHint: 'ke-laa' },
      { label: 'अंगूर', subLabel: 'रसीले अंगूर', pictureId: 'pic-alpha-g', audioText: 'अंगूर', audioLang: 'hi-IN', phoneticHint: 'an-goor' },
      { label: 'गुलाब', subLabel: 'सुंदर फूल', pictureId: 'pic-alpha-r', audioText: 'लाल गुलाब', audioLang: 'hi-IN', phoneticHint: 'gu-laab' },
      { label: 'लाल रंग', subLabel: 'Red Colour', pictureId: 'pic-colour-red', audioText: 'लाल रंग', audioLang: 'hi-IN', phoneticHint: 'laal rang' },
    ],
  },
  {
    id: 'les-nur-hin-3',
    kgClass: 'Nursery',
    subject: 'hindi',
    title: 'पशु और पक्षी मित्र',
    subtitle: 'प्यारे जानवरों और पक्षियों के नाम',
    objective: 'बिल्ली, कुत्ता, तोता, मोर को चित्र देखकर पहचानना।',
    heroPictureId: 'pic-alpha-p',
    heroEmoji: '🦜',
    audioNarration: 'पशु और पक्षियों के सुंदर नाम सुनो और बोलो।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'बिल्ली', subLabel: 'म्याऊँ-म्याऊँ', pictureId: 'pic-alpha-c', audioText: 'बिल्ली', audioLang: 'hi-IN', phoneticHint: 'bil-li' },
      { label: 'कुत्ता', subLabel: 'भौं-भौं', pictureId: 'pic-alpha-d', audioText: 'कुत्ता', audioLang: 'hi-IN', phoneticHint: 'kut-taa' },
      { label: 'तोता', subLabel: 'हरा तोता', pictureId: 'pic-alpha-p', audioText: 'तोता', audioLang: 'hi-IN', phoneticHint: 'to-taa' },
      { label: 'मोर', subLabel: 'नाचता मोर', pictureId: 'pic-bird-peacock', audioText: 'मोर', audioLang: 'hi-IN', phoneticHint: 'mor' },
    ],
  },

  // ==========================================
  // HINDI — LKG (Age 4–5)
  // ==========================================
  {
    id: 'les-lkg-hin-1',
    kgClass: 'LKG',
    subject: 'hindi',
    title: 'व्यंजन पहचान: क, ख, ग, घ',
    subtitle: 'अक्षर और चित्र मिलाओ',
    objective: 'क–कमल, ख–खरगोश, ग–गाजर, घ–घड़ी पहचानना।',
    heroPictureId: 'pic-anim-rabbit',
    heroEmoji: '🐰',
    audioNarration: 'आओ क, ख, ग, घ व्यंजन चित्रों के साथ सीखें।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'क — कमल', subLabel: 'Lotus', pictureId: 'pic-flower-lotus', audioText: 'क से कमल', audioLang: 'hi-IN', phoneticHint: 'ka — ka-mal' },
      { label: 'ख — खरगोश', subLabel: 'Rabbit', pictureId: 'pic-anim-rabbit', audioText: 'ख से खरगोश', audioLang: 'hi-IN', phoneticHint: 'kha — khar-gosh' },
      { label: 'ग — गाजर', subLabel: 'Carrot', pictureId: 'pic-veg-carrot', audioText: 'ग से गाजर', audioLang: 'hi-IN', phoneticHint: 'ga — gaa-jar' },
      { label: 'घ — घड़ी', subLabel: 'Clock', pictureId: 'pic-house-clock', audioText: 'घ से घड़ी', audioLang: 'hi-IN', phoneticHint: 'gha — gha-dee' },
    ],
  },
  {
    id: 'les-lkg-hin-2',
    kgClass: 'LKG',
    subject: 'hindi',
    title: 'च से म तक व्यंजन और सब्ज़ियाँ',
    subtitle: 'दैनिक जीवन के चित्र और शब्द',
    objective: 'चम्मच, छतरी, टमाटर, तितली, पतंग और मछली पहचानना।',
    heroPictureId: 'pic-insect-butterfly',
    heroEmoji: '🦋',
    audioNarration: 'चम्मच, छतरी, तितली और मछली के चित्र देखो।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'च — चम्मच', subLabel: 'Spoon', pictureId: 'pic-house-spoon', audioText: 'च से चम्मच', audioLang: 'hi-IN', phoneticHint: 'cham-mach' },
      { label: 'त — तितली', subLabel: 'Butterfly', pictureId: 'pic-insect-butterfly', audioText: 'त से तितली', audioLang: 'hi-IN', phoneticHint: 'ti-ta-li' },
      { label: 'प — पतंग', subLabel: 'Kite', pictureId: 'pic-alpha-k', audioText: 'प से पतंग', audioLang: 'hi-IN', phoneticHint: 'pa-tang' },
      { label: 'म — मछली', subLabel: 'Fish', pictureId: 'pic-alpha-f', audioText: 'म से मछली', audioLang: 'hi-IN', phoneticHint: 'machh-li' },
    ],
  },
  {
    id: 'les-lkg-hin-3',
    kgClass: 'LKG',
    subject: 'hindi',
    title: 'दो अक्षर वाले सरल शब्द',
    subtitle: 'क + प = कप, ब + स = बस',
    objective: 'दो अक्षरों को जोड़कर सरल हिंदी शब्द पढ़ना।',
    heroPictureId: 'pic-veh-bus',
    heroEmoji: '🚌',
    audioNarration: 'अक्षर जोड़कर कप, बस, आम और जग पढ़ो।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'क + प = कप', subLabel: 'Cup', pictureId: 'pic-house-cup', audioText: 'कप', audioLang: 'hi-IN', phoneticHint: 'ka-pa' },
      { label: 'ब + स = बस', subLabel: 'Bus', pictureId: 'pic-veh-bus', audioText: 'बस', audioLang: 'hi-IN', phoneticHint: 'ba-sa' },
      { label: 'आ + म = आम', subLabel: 'Mango', pictureId: 'pic-alpha-m', audioText: 'आम', audioLang: 'hi-IN', phoneticHint: 'aa-ma' },
      { label: 'ज + ग = जग', subLabel: 'Jug', pictureId: 'pic-alpha-j', audioText: 'जग', audioLang: 'hi-IN', phoneticHint: 'ja-ga' },
    ],
  },

  // ==========================================
  // HINDI — UKG (Age 5–6)
  // ==========================================
  {
    id: 'les-ukg-hin-1',
    kgClass: 'UKG',
    subject: 'hindi',
    title: 'तीन अक्षर वाले शब्द',
    subtitle: 'क-म-ल, ब-त-ख, म-ट-र, सू-र-ज',
    objective: 'तीन अक्षर और मात्रा वाले परिचित शब्द पढ़ना व समझना।',
    heroPictureId: 'pic-bird-pigeon',
    heroEmoji: '🕊️',
    audioNarration: 'कमल, बतख, मटर और कबूतर शब्द पढ़ो।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'कमल (क-म-ल)', subLabel: 'Lotus', pictureId: 'pic-flower-lotus', audioText: 'कमल', audioLang: 'hi-IN', phoneticHint: 'ka-mal' },
      { label: 'बतख (ब-त-ख)', subLabel: 'Duck', pictureId: 'pic-bird-duck', audioText: 'बतख', audioLang: 'hi-IN', phoneticHint: 'ba-takh' },
      { label: 'मटर (म-ट-र)', subLabel: 'Peas', pictureId: 'pic-veg-peas', audioText: 'मटर', audioLang: 'hi-IN', phoneticHint: 'ma-tar' },
      { label: 'कबूतर', subLabel: 'Pigeon', pictureId: 'pic-bird-pigeon', audioText: 'कबूतर', audioLang: 'hi-IN', phoneticHint: 'ka-boo-tar' },
    ],
  },
  {
    id: 'les-ukg-hin-2',
    kgClass: 'UKG',
    subject: 'hindi',
    title: 'चित्र देखकर सरल वाक्य पढ़ो',
    subtitle: 'छोटे और सुंदर हिंदी वाक्य',
    objective: 'पूर्ण छोटे वाक्यों को पढ़ना और चित्र से जोड़ना।',
    heroPictureId: 'pic-alpha-m',
    heroEmoji: '📖',
    audioNarration: 'आओ चित्र देखकर छोटे हिंदी वाक्य पढ़ना सीखें।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'यह लाल अनार है।', subLabel: 'Red Pomegranate', pictureId: 'pic-fruit-pomegranate', audioText: 'यह लाल अनार है।', audioLang: 'hi-IN', phoneticHint: 'yah laal a-naar hai' },
      { label: 'वह मीठा आम है।', subLabel: 'Sweet Mango', pictureId: 'pic-alpha-m', audioText: 'वह मीठा आम है।', audioLang: 'hi-IN', phoneticHint: 'wah mee-thaa aam hai' },
      { label: 'तितली फूल पर बैठी है।', subLabel: 'Butterfly & Flower', pictureId: 'pic-insect-butterfly', audioText: 'तितली फूल पर बैठी है।', audioLang: 'hi-IN', phoneticHint: 'ti-ta-li phool par bai-thi hai' },
      { label: 'मेरा स्कूल सुंदर है।', subLabel: 'My School', pictureId: 'pic-evs-school', audioText: 'मेरा स्कूल सुंदर है।', audioLang: 'hi-IN', phoneticHint: 'me-raa school sun-dar hai' },
    ],
  },
  {
    id: 'les-ukg-hin-3',
    kgClass: 'UKG',
    subject: 'hindi',
    title: 'मेरा बस्ता और प्रकृति',
    subtitle: 'स्कूल और प्रकृति के उपयोगी शब्द',
    objective: 'किताब, बस्ता, सूरज और पेड़ के बारे में वाक्य समझना।',
    heroPictureId: 'pic-tree-mango',
    heroEmoji: '🌳',
    audioNarration: 'किताब, बस्ता, सूरज और पेड़ हमारे मित्र हैं।',
    audioLang: 'hi-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'किताब', subLabel: 'Book', pictureId: 'pic-class-book', audioText: 'किताब', audioLang: 'hi-IN', phoneticHint: 'ki-taab' },
      { label: 'बस्ता', subLabel: 'School Bag', pictureId: 'pic-class-bag', audioText: 'बस्ता', audioLang: 'hi-IN', phoneticHint: 'bas-taa' },
      { label: 'सूरज', subLabel: 'Sun', pictureId: 'pic-alpha-s', audioText: 'सूरज चमकता है', audioLang: 'hi-IN', phoneticHint: 'soo-raj' },
      { label: 'पेड़', subLabel: 'Tree', pictureId: 'pic-tree-mango', audioText: 'हरा भरा पेड़', audioLang: 'hi-IN', phoneticHint: 'ped' },
    ],
  },

  // ==========================================
  // EVS — NURSERY (Age 3–4)
  // ==========================================
  {
    id: 'les-nur-evs-1',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    title: 'My Body & My Family',
    subtitle: 'Eyes, Ears, Nose, Hands, Feet & Family',
    objective: 'Identify basic body parts and loving family members.',
    heroPictureId: 'pic-evs-family',
    heroEmoji: '👨‍👩‍👧',
    audioNarration: 'Let us meet our body parts and happy family!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'Eyes', subLabel: 'We see with our eyes', pictureId: 'pic-body-eyes', audioText: 'Eyes help us see!', audioLang: 'en-IN' },
      { label: 'Ears', subLabel: 'We hear with our ears', pictureId: 'pic-body-ears', audioText: 'Ears help us hear!', audioLang: 'en-IN' },
      { label: 'Hands', subLabel: 'Clap and wave hello', pictureId: 'pic-body-hands', audioText: 'Hands clap and hold!', audioLang: 'en-IN' },
      { label: 'My Family', subLabel: 'Home & Love', pictureId: 'pic-evs-family', audioText: 'I love my family!', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-nur-evs-2',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    title: 'Yummy Fruits & Crunchy Veggies',
    subtitle: 'Healthy foods we eat every day',
    objective: 'Recognize Apple, Banana, Carrot, and Tomato.',
    heroPictureId: 'pic-fruit-banana',
    heroEmoji: '🍌',
    audioNarration: 'Fruits and vegetables keep us strong and happy!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'Apple', subLabel: 'Sweet Red Fruit', pictureId: 'pic-alpha-a', audioText: 'Red Apple', audioLang: 'en-IN' },
      { label: 'Banana', subLabel: 'Yellow Fruit', pictureId: 'pic-fruit-banana', audioText: 'Yellow Banana', audioLang: 'en-IN' },
      { label: 'Carrot', subLabel: 'Orange Vegetable', pictureId: 'pic-veg-carrot', audioText: 'Crunchy Carrot', audioLang: 'en-IN' },
      { label: 'Tomato', subLabel: 'Juicy Red Vegetable', pictureId: 'pic-veg-tomato', audioText: 'Red Tomato', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-nur-evs-3',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    title: 'Animals, Flowers & Sky',
    subtitle: 'Friendly creatures and nature around us',
    objective: 'Spot Cow, Duck, Sunflower, Sun, and Rain.',
    heroPictureId: 'pic-evs-rain',
    heroEmoji: '🌧️',
    audioNarration: 'Look around! We share the world with animals, flowers, sun, and rain.',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'Cow', subLabel: 'Farm Animal', pictureId: 'pic-anim-cow', audioText: 'Cow says Moo!', audioLang: 'en-IN' },
      { label: 'Duck', subLabel: 'Swims in Water', pictureId: 'pic-bird-duck', audioText: 'Duck says Quack!', audioLang: 'en-IN' },
      { label: 'Sunflower', subLabel: 'Bright Flower', pictureId: 'pic-flower-sunflower', audioText: 'Yellow Sunflower', audioLang: 'en-IN' },
      { label: 'Rain', subLabel: 'Rainy Sky', pictureId: 'pic-evs-rain', audioText: 'Pitter patter rain drops!', audioLang: 'en-IN' },
    ],
  },

  // ==========================================
  // EVS — LKG (Age 4–5)
  // ==========================================
  {
    id: 'les-lkg-evs-1',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    title: 'Domestic vs Wild Animals',
    subtitle: 'Animals near home vs animals in the forest',
    objective: 'Tell apart domestic pets/farm animals from wild forest animals.',
    heroPictureId: 'pic-alpha-l',
    heroEmoji: '🦁',
    audioNarration: 'Some animals live with us, and wild animals live in the jungle!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'Cow (Domestic)', subLabel: 'Lives on a Farm', pictureId: 'pic-anim-cow', audioText: 'Cow is a domestic animal.', audioLang: 'en-IN' },
      { label: 'Dog (Domestic)', subLabel: 'Friendly Pet', pictureId: 'pic-alpha-d', audioText: 'Dog is a domestic pet.', audioLang: 'en-IN' },
      { label: 'Lion (Wild)', subLabel: 'King of the Forest', pictureId: 'pic-alpha-l', audioText: 'Lion is a wild animal.', audioLang: 'en-IN' },
      { label: 'Elephant (Wild)', subLabel: 'Big Jungle Animal', pictureId: 'pic-alpha-e', audioText: 'Elephant is a wild animal.', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-lkg-evs-2',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    title: 'Vehicles & My School',
    subtitle: 'How we travel and where we learn',
    objective: 'Identify Bus, Train, Boat, Aeroplane, and My School.',
    heroPictureId: 'pic-veh-train',
    heroEmoji: '🚂',
    audioNarration: 'Cars and buses drive on roads, trains run on tracks, and boats sail on water!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'My School', subLabel: 'Learn & Play', pictureId: 'pic-evs-school', audioText: 'I go to school every morning!', audioLang: 'en-IN' },
      { label: 'Bus', subLabel: 'Road Transport', pictureId: 'pic-veh-bus', audioText: 'Yellow school bus!', audioLang: 'en-IN' },
      { label: 'Train', subLabel: 'Runs on Tracks', pictureId: 'pic-veh-train', audioText: 'Choo-choo train!', audioLang: 'en-IN' },
      { label: 'Boat', subLabel: 'Water Transport', pictureId: 'pic-veh-boat', audioText: 'Boat sails on water.', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-lkg-evs-3',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    title: 'Our Community Helpers & Cleanliness',
    subtitle: 'Kind people who help us + clean habits',
    objective: 'Recognize Doctor, Teacher, Police Officer, and Washing Hands.',
    heroPictureId: 'pic-helper-doctor',
    heroEmoji: '👩‍⚕️',
    audioNarration: 'Doctors, teachers, and police officers help keep us healthy, smart, and safe!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'Doctor', subLabel: 'Checks Health', pictureId: 'pic-helper-doctor', audioText: 'Doctor takes care of us when we are sick.', audioLang: 'en-IN' },
      { label: 'Teacher', subLabel: 'Helps Us Learn', pictureId: 'pic-helper-teacher', audioText: 'Teacher teaches us in school.', audioLang: 'en-IN' },
      { label: 'Police Officer', subLabel: 'Keeps Roads Safe', pictureId: 'pic-helper-police', audioText: 'Police Officer keeps us safe.', audioLang: 'en-IN' },
      { label: 'Wash Hands', subLabel: 'Before Eating', pictureId: 'pic-evs-clean-hands', audioText: 'Wash hands with soap and water!', audioLang: 'en-IN' },
    ],
  },

  // ==========================================
  // EVS — UKG (Age 5–6)
  // ==========================================
  {
    id: 'les-ukg-evs-1',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    title: 'Five Senses & Animal Homes',
    subtitle: 'How our senses work and where animals live',
    objective: 'Connect sense organs to actions and animals to their homes.',
    heroPictureId: 'pic-evs-nest',
    heroEmoji: '🪺',
    audioNarration: 'Our senses help us explore, and animals build safe homes like nests and dens.',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 1,
    cards: [
      { label: 'Eyes — Sight', subLabel: 'We see colours & books', pictureId: 'pic-body-eyes', audioText: 'Eyes give us the sense of sight.', audioLang: 'en-IN' },
      { label: 'Nose — Smell', subLabel: 'We smell flowers', pictureId: 'pic-body-nose', audioText: 'Nose gives us the sense of smell.', audioLang: 'en-IN' },
      { label: 'Bird — Nest', subLabel: 'Home on a Branch', pictureId: 'pic-evs-nest', audioText: 'Birds build a nest on trees.', audioLang: 'en-IN' },
      { label: 'Lion — Den', subLabel: 'Home in a Cave', pictureId: 'pic-evs-den', audioText: 'A lion lives in a den.', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-ukg-evs-2',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    title: 'Helpers, Traffic Safety & Water',
    subtitle: 'Farmer, Postman, Firefighter, Traffic Light & Water',
    objective: 'Learn community roles, red-yellow-green traffic signals, and saving water.',
    heroPictureId: 'pic-evs-traffic-light',
    heroEmoji: '🚦',
    audioNarration: 'Red says Stop, Yellow says Wait, Green says Go! And remember to save water.',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 2,
    cards: [
      { label: 'Farmer', subLabel: 'Grows Our Food', pictureId: 'pic-helper-farmer', audioText: 'Farmers grow healthy grains and vegetables.', audioLang: 'en-IN' },
      { label: 'Firefighter', subLabel: 'Puts Out Fires', pictureId: 'pic-helper-firefighter', audioText: 'Firefighters protect us from fire.', audioLang: 'en-IN' },
      { label: 'Traffic Light', subLabel: 'Red Stop • Green Go', pictureId: 'pic-evs-traffic-light', audioText: 'Always obey traffic lights on the road.', audioLang: 'en-IN' },
      { label: 'Save Water', subLabel: 'Precious Drop', pictureId: 'pic-evs-water', audioText: 'Water is precious. Never waste water.', audioLang: 'en-IN' },
    ],
  },
  {
    id: 'les-ukg-evs-3',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    title: 'Living vs Non-Living & Day/Night',
    subtitle: 'What grows and breathes vs what does not',
    objective: 'Classify plants/animals as living and stones/chairs as non-living.',
    heroPictureId: 'pic-evs-moon',
    heroEmoji: '🌙',
    audioNarration: 'Living things like trees and cats grow and need water. Stones and chairs are non-living!',
    audioLang: 'en-IN',
    published: true,
    orderIndex: 3,
    cards: [
      { label: 'Tree (Living)', subLabel: 'Grows & Needs Water', pictureId: 'pic-tree-mango', audioText: 'A tree is a living thing. It grows!', audioLang: 'en-IN' },
      { label: 'Stone (Non-Living)', subLabel: 'Does Not Grow', pictureId: 'pic-evs-stone', audioText: 'A stone is a non-living thing.', audioLang: 'en-IN' },
      { label: 'Day Sky — Sun', subLabel: 'Warm & Bright Day', pictureId: 'pic-alpha-s', audioText: 'The sun shines brightly during the day.', audioLang: 'en-IN' },
      { label: 'Night Sky — Moon', subLabel: 'Moon & Stars', pictureId: 'pic-evs-moon', audioText: 'The moon shines softly at night.', audioLang: 'en-IN' },
    ],
  },
];

// ============================================================================
// 2. LISTEN SOUNDBOARDS (Nursery, LKG, UKG × Marathi, Hindi, EVS)
// ============================================================================

export function getPhase2ListenSoundItems(
  kgClass: KgClassLevel,
  subject: KgSubjectId
): KgListenSoundItem[] {
  if (subject === 'marathi') {
    if (kgClass === 'Nursery') {
      return [
        { id: 'ls-nur-mar-1', kgClass, subject, title: 'अ — अननस', displayToken: 'अ', phoneticHint: 'a — a-na-nas', audioText: 'अ. अननस', audioLang: 'mr-IN', pictureId: 'pic-fruit-pineapple' },
        { id: 'ls-nur-mar-2', kgClass, subject, title: 'आ — आंबा', displayToken: 'आ', phoneticHint: 'aa — aam-baa', audioText: 'आ. आंबा', audioLang: 'mr-IN', pictureId: 'pic-alpha-m' },
        { id: 'ls-nur-mar-3', kgClass, subject, title: 'ऊ — ऊस', displayToken: 'ऊ', phoneticHint: 'oo — oos', audioText: 'ऊ. ऊस', audioLang: 'mr-IN', pictureId: 'pic-fruit-sugarcane' },
        { id: 'ls-nur-mar-4', kgClass, subject, title: 'केळे', displayToken: 'केळे', phoneticHint: 'ke-le (Banana)', audioText: 'केळे', audioLang: 'mr-IN', pictureId: 'pic-fruit-banana' },
        { id: 'ls-nur-mar-5', kgClass, subject, title: 'मांजर', displayToken: 'मांजर', phoneticHint: 'maan-jar (Cat)', audioText: 'मांजर', audioLang: 'mr-IN', pictureId: 'pic-alpha-c' },
        { id: 'ls-nur-mar-6', kgClass, subject, title: 'मोर', displayToken: 'मोर', phoneticHint: 'mor (Peacock)', audioText: 'मोर', audioLang: 'mr-IN', pictureId: 'pic-bird-peacock' },
      ];
    }
    if (kgClass === 'LKG') {
      return [
        { id: 'ls-lkg-mar-1', kgClass, subject, title: 'क — कमळ', displayToken: 'क', phoneticHint: 'ka — ka-mal', audioText: 'क पासून कमळ', audioLang: 'mr-IN', pictureId: 'pic-flower-lotus' },
        { id: 'ls-lkg-mar-2', kgClass, subject, title: 'ग — गाजर', displayToken: 'ग', phoneticHint: 'ga — gaa-jar', audioText: 'ग पासून गाजर', audioLang: 'mr-IN', pictureId: 'pic-veg-carrot' },
        { id: 'ls-lkg-mar-3', kgClass, subject, title: 'च — चमचा', displayToken: 'च', phoneticHint: 'cha — cham-chaa', audioText: 'च पासून चमचा', audioLang: 'mr-IN', pictureId: 'pic-house-spoon' },
        { id: 'ls-lkg-mar-4', kgClass, subject, title: 'प — पतंग', displayToken: 'प', phoneticHint: 'pa — pa-tang', audioText: 'प पासून पतंग', audioLang: 'mr-IN', pictureId: 'pic-alpha-k' },
        { id: 'ls-lkg-mar-5', kgClass, subject, title: 'कप', displayToken: 'कप', phoneticHint: 'ka-pa (Cup)', audioText: 'कप', audioLang: 'mr-IN', pictureId: 'pic-house-cup' },
        { id: 'ls-lkg-mar-6', kgClass, subject, title: 'कांदा', displayToken: 'कांदा', phoneticHint: 'kaan-daa (Onion)', audioText: 'कांदा', audioLang: 'mr-IN', pictureId: 'pic-veg-onion' },
      ];
    }
    return [
      { id: 'ls-ukg-mar-1', kgClass, subject, title: 'ससा', displayToken: 'ससा', phoneticHint: 'sa-saa (Rabbit)', audioText: 'ससा', audioLang: 'mr-IN', pictureId: 'pic-anim-rabbit' },
      { id: 'ls-ukg-mar-2', kgClass, subject, title: 'बदक', displayToken: 'बदक', phoneticHint: 'ba-da-ka (Duck)', audioText: 'बदक', audioLang: 'mr-IN', pictureId: 'pic-bird-duck' },
      { id: 'ls-ukg-mar-3', kgClass, subject, title: 'विमान', displayToken: 'विमान', phoneticHint: 'vi-maa-na (Aeroplane)', audioText: 'विमान', audioLang: 'mr-IN', pictureId: 'pic-veh-plane' },
      { id: 'ls-ukg-mar-4', kgClass, subject, title: 'दप्तर', displayToken: 'दप्तर', phoneticHint: 'dap-ta-ra (Bag)', audioText: 'दप्तर', audioLang: 'mr-IN', pictureId: 'pic-class-bag' },
      { id: 'ls-ukg-mar-5', kgClass, subject, title: 'वाक्य १', displayToken: 'हा आंबा आहे.', phoneticHint: 'haa aam-baa aa-he', audioText: 'हा गोड आंबा आहे.', audioLang: 'mr-IN', pictureId: 'pic-alpha-m' },
      { id: 'ls-ukg-mar-6', kgClass, subject, title: 'वाक्य २', displayToken: 'ही माझी शाळा.', phoneticHint: 'hee maa-jhee shaa-laa', audioText: 'ही माझी सुंदर शाळा आहे.', audioLang: 'mr-IN', pictureId: 'pic-evs-school' },
    ];
  }

  if (subject === 'hindi') {
    if (kgClass === 'Nursery') {
      return [
        { id: 'ls-nur-hin-1', kgClass, subject, title: 'अ — अनार', displayToken: 'अ', phoneticHint: 'a — a-naar', audioText: 'अ से अनार', audioLang: 'hi-IN', pictureId: 'pic-fruit-pomegranate' },
        { id: 'ls-nur-hin-2', kgClass, subject, title: 'आ — आम', displayToken: 'आ', phoneticHint: 'aa — aam', audioText: 'आ से आम', audioLang: 'hi-IN', pictureId: 'pic-alpha-m' },
        { id: 'ls-nur-hin-3', kgClass, subject, title: 'इ — इमली', displayToken: 'इ', phoneticHint: 'i — i-ma-li', audioText: 'इ से इमली', audioLang: 'hi-IN', pictureId: 'pic-fruit-tamarind' },
        { id: 'ls-nur-hin-4', kgClass, subject, title: 'ऊ — ऊँट', displayToken: 'ऊ', phoneticHint: 'oo — oont', audioText: 'ऊ से ऊँट', audioLang: 'hi-IN', pictureId: 'pic-anim-camel' },
        { id: 'ls-nur-hin-5', kgClass, subject, title: 'तोता', displayToken: 'तोता', phoneticHint: 'to-taa (Parrot)', audioText: 'तोता', audioLang: 'hi-IN', pictureId: 'pic-alpha-p' },
        { id: 'ls-nur-hin-6', kgClass, subject, title: 'गुलाब', displayToken: 'गुलाब', phoneticHint: 'gu-laab (Rose)', audioText: 'गुलाब', audioLang: 'hi-IN', pictureId: 'pic-alpha-r' },
      ];
    }
    if (kgClass === 'LKG') {
      return [
        { id: 'ls-lkg-hin-1', kgClass, subject, title: 'क — कमल', displayToken: 'क', phoneticHint: 'ka — ka-mal', audioText: 'क से कमल', audioLang: 'hi-IN', pictureId: 'pic-flower-lotus' },
        { id: 'ls-lkg-hin-2', kgClass, subject, title: 'ख — खरगोश', displayToken: 'ख', phoneticHint: 'kha — khar-gosh', audioText: 'ख से खरगोश', audioLang: 'hi-IN', pictureId: 'pic-anim-rabbit' },
        { id: 'ls-lkg-hin-3', kgClass, subject, title: 'त — तितली', displayToken: 'त', phoneticHint: 'ta — ti-ta-li', audioText: 'त से तितली', audioLang: 'hi-IN', pictureId: 'pic-insect-butterfly' },
        { id: 'ls-lkg-hin-4', kgClass, subject, title: 'म — मछली', displayToken: 'म', phoneticHint: 'ma — machh-li', audioText: 'म से मछली', audioLang: 'hi-IN', pictureId: 'pic-alpha-f' },
        { id: 'ls-lkg-hin-5', kgClass, subject, title: 'कप', displayToken: 'कप', phoneticHint: 'ka-pa (Cup)', audioText: 'कप', audioLang: 'hi-IN', pictureId: 'pic-house-cup' },
        { id: 'ls-lkg-hin-6', kgClass, subject, title: 'टमाटर', displayToken: 'टमाटर', phoneticHint: 'ta-maa-tar (Tomato)', audioText: 'टमाटर', audioLang: 'hi-IN', pictureId: 'pic-veg-tomato' },
      ];
    }
    return [
      { id: 'ls-ukg-hin-1', kgClass, subject, title: 'बंदर', displayToken: 'बंदर', phoneticHint: 'ban-dar (Monkey)', audioText: 'बंदर', audioLang: 'hi-IN', pictureId: 'pic-anim-monkey' },
      { id: 'ls-ukg-hin-2', kgClass, subject, title: 'कबूतर', displayToken: 'कबूतर', phoneticHint: 'ka-boo-tar (Pigeon)', audioText: 'कबूतर', audioLang: 'hi-IN', pictureId: 'pic-bird-pigeon' },
      { id: 'ls-ukg-hin-3', kgClass, subject, title: 'किताब', displayToken: 'किताब', phoneticHint: 'ki-taab (Book)', audioText: 'किताब', audioLang: 'hi-IN', pictureId: 'pic-class-book' },
      { id: 'ls-ukg-hin-4', kgClass, subject, title: 'सूरज', displayToken: 'सूरज', phoneticHint: 'soo-raj (Sun)', audioText: 'सूरज', audioLang: 'hi-IN', pictureId: 'pic-alpha-s' },
      { id: 'ls-ukg-hin-5', kgClass, subject, title: 'वाक्य १', displayToken: 'यह लाल अनार है।', phoneticHint: 'yah laal a-naar hai', audioText: 'यह लाल अनार है।', audioLang: 'hi-IN', pictureId: 'pic-fruit-pomegranate' },
      { id: 'ls-ukg-hin-6', kgClass, subject, title: 'वाक्य २', displayToken: 'मेरा स्कूल सुंदर है।', phoneticHint: 'me-raa school sun-dar hai', audioText: 'मेरा स्कूल सुंदर है।', audioLang: 'hi-IN', pictureId: 'pic-evs-school' },
    ];
  }

  // EVS
  if (subject === 'environmental-studies') {
    if (kgClass === 'Nursery') {
      return [
        { id: 'ls-nur-evs-1', kgClass, subject, title: 'Eyes', displayToken: '👀 Eyes', phoneticHint: 'Eyes help us see', audioText: 'Eyes help us see!', audioLang: 'en-IN', pictureId: 'pic-body-eyes' },
        { id: 'ls-nur-evs-2', kgClass, subject, title: 'Ears', displayToken: '👂 Ears', phoneticHint: 'Ears help us hear', audioText: 'Ears help us hear!', audioLang: 'en-IN', pictureId: 'pic-body-ears' },
        { id: 'ls-nur-evs-3', kgClass, subject, title: 'Family', displayToken: '👨‍👩‍👧 Family', phoneticHint: 'Happy Home', audioText: 'I love my family!', audioLang: 'en-IN', pictureId: 'pic-evs-family' },
        { id: 'ls-nur-evs-4', kgClass, subject, title: 'Cow', displayToken: '🐄 Cow', phoneticHint: 'Moo says the cow', audioText: 'Cow says moo!', audioLang: 'en-IN', pictureId: 'pic-anim-cow' },
        { id: 'ls-nur-evs-5', kgClass, subject, title: 'Banana', displayToken: '🍌 Banana', phoneticHint: 'Sweet yellow fruit', audioText: 'Yellow banana!', audioLang: 'en-IN', pictureId: 'pic-fruit-banana' },
        { id: 'ls-nur-evs-6', kgClass, subject, title: 'Rain', displayToken: '🌧️ Rain', phoneticHint: 'Pitter-patter drops', audioText: 'Rain falls from clouds!', audioLang: 'en-IN', pictureId: 'pic-evs-rain' },
      ];
    }
    if (kgClass === 'LKG') {
      return [
        { id: 'ls-lkg-evs-1', kgClass, subject, title: 'Lion', displayToken: '🦁 Lion', phoneticHint: 'Wild Forest Animal', audioText: 'Lion is a wild animal!', audioLang: 'en-IN', pictureId: 'pic-alpha-l' },
        { id: 'ls-lkg-evs-2', kgClass, subject, title: 'Peacock', displayToken: '🦚 Peacock', phoneticHint: 'National Bird', audioText: 'Peacock dances in the rain!', audioLang: 'en-IN', pictureId: 'pic-bird-peacock' },
        { id: 'ls-lkg-evs-3', kgClass, subject, title: 'Bus', displayToken: '🚌 Bus', phoneticHint: 'Goes to School', audioText: 'School bus takes us to school.', audioLang: 'en-IN', pictureId: 'pic-veh-bus' },
        { id: 'ls-lkg-evs-4', kgClass, subject, title: 'Doctor', displayToken: '👩‍⚕️ Doctor', phoneticHint: 'Helps Us Heal', audioText: 'Doctor keeps us healthy!', audioLang: 'en-IN', pictureId: 'pic-helper-doctor' },
        { id: 'ls-lkg-evs-5', kgClass, subject, title: 'Teacher', displayToken: '👩‍🏫 Teacher', phoneticHint: 'Helps Us Learn', audioText: 'Teacher teaches us in school!', audioLang: 'en-IN', pictureId: 'pic-helper-teacher' },
        { id: 'ls-lkg-evs-6', kgClass, subject, title: 'Clean Hands', displayToken: '🧼 Wash Hands', phoneticHint: 'Clean Habit', audioText: 'Wash your hands with soap!', audioLang: 'en-IN', pictureId: 'pic-evs-clean-hands' },
      ];
    }
    return [
      { id: 'ls-ukg-evs-1', kgClass, subject, title: 'Bird Nest', displayToken: '🪺 Nest', phoneticHint: 'Home of a Bird', audioText: 'A bird lives in a nest.', audioLang: 'en-IN', pictureId: 'pic-evs-nest' },
      { id: 'ls-ukg-evs-2', kgClass, subject, title: 'Lion Den', displayToken: '🦁 Den', phoneticHint: 'Home of a Lion', audioText: 'A lion lives in a den.', audioLang: 'en-IN', pictureId: 'pic-evs-den' },
      { id: 'ls-ukg-evs-3', kgClass, subject, title: 'Traffic Light', displayToken: '🚦 Signals', phoneticHint: 'Red Stop • Green Go', audioText: 'Red means Stop, Yellow means Wait, Green means Go!', audioLang: 'en-IN', pictureId: 'pic-evs-traffic-light' },
      { id: 'ls-ukg-evs-4', kgClass, subject, title: 'Farmer', displayToken: '👩‍🌾 Farmer', phoneticHint: 'Grows Crops', audioText: 'A farmer grows healthy grains and vegetables.', audioLang: 'en-IN', pictureId: 'pic-helper-farmer' },
      { id: 'ls-ukg-evs-5', kgClass, subject, title: 'Tree (Living)', displayToken: '🌳 Living', phoneticHint: 'Grows & Breathes', audioText: 'A tree is a living thing.', audioLang: 'en-IN', pictureId: 'pic-tree-mango' },
      { id: 'ls-ukg-evs-6', kgClass, subject, title: 'Stone (Non-Living)', displayToken: '🪨 Non-Living', phoneticHint: 'Does Not Grow', audioText: 'A stone is a non-living thing.', audioLang: 'en-IN', pictureId: 'pic-evs-stone' },
    ];
  }

  return [];
}

// ============================================================================
// 3. INTERACTIVE GAMES & SORTING (All Phase 2 Mechanics Covered)
// ============================================================================

export const KG_PHASE2_GAMES: KgGameActivity[] = [
  // --- MARATHI NURSERY ---
  {
    id: 'game-nur-mar-1',
    kgClass: 'Nursery',
    subject: 'marathi',
    gameType: 'match_marathi_letter_picture',
    title: 'मराठी स्वर व चित्र जुळवा',
    instruction: 'डावीकडील स्वर निवडा आणि योग्य मराठी चित्राशी जुळवा!',
    audioPrompt: 'अ, आ, इ, ऊ हे स्वर योग्य चित्राशी जुळवा.',
    audioLang: 'mr-IN',
    pairs: [
      { id: 'p1', promptLabel: 'अ', targetPictureId: 'pic-fruit-pineapple', targetCaption: 'अननस' },
      { id: 'p2', promptLabel: 'आ', targetPictureId: 'pic-alpha-m', targetCaption: 'आंबा' },
      { id: 'p3', promptLabel: 'ऊ', targetPictureId: 'pic-fruit-sugarcane', targetCaption: 'ऊस' },
    ],
  },
  {
    id: 'game-nur-mar-2',
    kgClass: 'Nursery',
    subject: 'marathi',
    gameType: 'identify_image',
    title: 'मराठी शब्द ओळखा: मोर कोठे आहे?',
    instruction: 'सुंदर नाचणाऱ्या मोराचे चित्र ओळखून टॅप करा!',
    audioPrompt: 'चित्र पहा आणि मोर ओळखा!',
    audioLang: 'mr-IN',
    promptText: 'मोर (Peacock) चे चित्र निवडा:',
    options: [
      { id: 'o1', label: 'मांजर', pictureId: 'pic-alpha-c', isCorrect: false },
      { id: 'o2', label: 'मोर', pictureId: 'pic-bird-peacock', isCorrect: true },
      { id: 'o3', label: 'गाय', pictureId: 'pic-anim-cow', isCorrect: false },
    ],
  },

  // --- MARATHI LKG ---
  {
    id: 'game-lkg-mar-1',
    kgClass: 'LKG',
    subject: 'marathi',
    gameType: 'match_marathi_letter_picture',
    title: 'व्यंजन आणि चित्र जुळवा',
    instruction: 'क, ग, च, प ही व्यंजने त्यांच्या चित्रांशी जुळवा!',
    audioPrompt: 'मराठी व्यंजन आणि चित्र जोडून पहा.',
    audioLang: 'mr-IN',
    pairs: [
      { id: 'p1', promptLabel: 'क', targetPictureId: 'pic-flower-lotus', targetCaption: 'कमळ' },
      { id: 'p2', promptLabel: 'ग', targetPictureId: 'pic-veg-carrot', targetCaption: 'गाजर' },
      { id: 'p3', promptLabel: 'च', targetPictureId: 'pic-house-spoon', targetCaption: 'चमचा' },
      { id: 'p4', promptLabel: 'प', targetPictureId: 'pic-alpha-k', targetCaption: 'पतंग' },
    ],
  },
  {
    id: 'game-lkg-mar-2',
    kgClass: 'LKG',
    subject: 'marathi',
    gameType: 'sort_pictures',
    title: 'फळे आणि भाज्या वेगळ्या करा',
    instruction: 'प्रत्येक चित्र पाहून फळे किंवा भाज्यांच्या टोपलीत टाका!',
    audioPrompt: 'फळे आणि भाज्या दोन टोपल्यांमध्ये वेगळ्या ठेवा.',
    audioLang: 'mr-IN',
    sortingTask: {
      bucketA: { id: 'fruits', label: 'फळे (Fruits)', emoji: '🥭' },
      bucketB: { id: 'vegetables', label: 'भाज्या (Vegetables)', emoji: '🥕' },
      items: [
        { id: 's1', label: 'आंबा', pictureId: 'pic-alpha-m', correctBucket: 'A' },
        { id: 's2', label: 'कांदा', pictureId: 'pic-veg-onion', correctBucket: 'B' },
        { id: 's3', label: 'केळे', pictureId: 'pic-fruit-banana', correctBucket: 'A' },
        { id: 's4', label: 'बटाटा', pictureId: 'pic-veg-potato', correctBucket: 'B' },
      ],
    },
  },

  // --- MARATHI UKG ---
  {
    id: 'game-ukg-mar-1',
    kgClass: 'UKG',
    subject: 'marathi',
    gameType: 'match_picture_name',
    title: 'मराठी शब्द आणि चित्र जुळवा',
    instruction: 'मराठी शब्द वाचून त्याच्या योग्य चित्राशी जुळवा!',
    audioPrompt: 'शब्द वाचा आणि चित्राशी जुळवा.',
    audioLang: 'mr-IN',
    pairs: [
      { id: 'p1', promptLabel: 'बदक', targetPictureId: 'pic-bird-duck', targetCaption: 'बदक' },
      { id: 'p2', promptLabel: 'विमान', targetPictureId: 'pic-veh-plane', targetCaption: 'विमान' },
      { id: 'p3', promptLabel: 'दप्तर', targetPictureId: 'pic-class-bag', targetCaption: 'दप्तर' },
    ],
  },
  {
    id: 'game-ukg-mar-2',
    kgClass: 'UKG',
    subject: 'marathi',
    gameType: 'find_odd_picture',
    title: 'वेगळे चित्र ओळखा (गटात न बसणारे)',
    instruction: 'चार चित्रांपैकी शाळेची वस्तू नसलेले वेगळे चित्र ओळखा!',
    audioPrompt: 'तीन शाळेच्या वस्तू आहेत आणि एक फळ आहे. वेगळे चित्र शोधा!',
    audioLang: 'mr-IN',
    promptText: 'तीन शाळेच्या वस्तू आहेत — वेगळे चित्र कोणते?',
    options: [
      { id: 'o1', label: 'पुस्तक', pictureId: 'pic-class-book', isCorrect: false },
      { id: 'o2', label: 'पेन्सिल', pictureId: 'pic-class-pencil', isCorrect: false },
      { id: 'o3', label: 'द्राक्षे', pictureId: 'pic-alpha-g', isCorrect: true },
      { id: 'o4', label: 'दप्तर', pictureId: 'pic-class-bag', isCorrect: false },
    ],
  },

  // --- HINDI NURSERY ---
  {
    id: 'game-nur-hin-1',
    kgClass: 'Nursery',
    subject: 'hindi',
    gameType: 'match_hindi_letter_picture',
    title: 'हिंदी स्वर और चित्र मिलाओ',
    instruction: 'बाएँ स्वर को सही हिंदी चित्र के साथ मिलाओ!',
    audioPrompt: 'अ, आ, इ, ऊ स्वर को उनके सही चित्र से मिलाओ।',
    audioLang: 'hi-IN',
    pairs: [
      { id: 'p1', promptLabel: 'अ', targetPictureId: 'pic-fruit-pomegranate', targetCaption: 'अनार' },
      { id: 'p2', promptLabel: 'आ', targetPictureId: 'pic-alpha-m', targetCaption: 'आम' },
      { id: 'p3', promptLabel: 'इ', targetPictureId: 'pic-fruit-tamarind', targetCaption: 'इमली' },
      { id: 'p4', promptLabel: 'ऊ', targetPictureId: 'pic-anim-camel', targetCaption: 'ऊँट' },
    ],
  },
  {
    id: 'game-nur-hin-2',
    kgClass: 'Nursery',
    subject: 'hindi',
    gameType: 'identify_image',
    title: 'पक्षी पहचानो: तोता कहाँ है?',
    instruction: 'हरे तोते का चित्र ढूँढकर उस पर टैप करो!',
    audioPrompt: 'चित्र देखो और तोता पहचानो!',
    audioLang: 'hi-IN',
    promptText: 'तोता (Parrot) का सही चित्र चुनो:',
    options: [
      { id: 'o1', label: 'बिल्ली', pictureId: 'pic-alpha-c', isCorrect: false },
      { id: 'o2', label: 'तोता', pictureId: 'pic-alpha-p', isCorrect: true },
      { id: 'o3', label: 'कुत्ता', pictureId: 'pic-alpha-d', isCorrect: false },
    ],
  },

  // --- HINDI LKG ---
  {
    id: 'game-lkg-hin-1',
    kgClass: 'LKG',
    subject: 'hindi',
    gameType: 'match_hindi_letter_picture',
    title: 'व्यंजन और चित्र मिलाओ',
    instruction: 'क, ख, त, म अक्षरों को सही चित्रों से मिलाओ!',
    audioPrompt: 'क, ख, त, म को सही चित्र से जोड़ो।',
    audioLang: 'hi-IN',
    pairs: [
      { id: 'p1', promptLabel: 'क', targetPictureId: 'pic-flower-lotus', targetCaption: 'कमल' },
      { id: 'p2', promptLabel: 'ख', targetPictureId: 'pic-anim-rabbit', targetCaption: 'खरगोश' },
      { id: 'p3', promptLabel: 'त', targetPictureId: 'pic-insect-butterfly', targetCaption: 'तितली' },
      { id: 'p4', promptLabel: 'म', targetPictureId: 'pic-alpha-f', targetCaption: 'मछली' },
    ],
  },
  {
    id: 'game-lkg-hin-2',
    kgClass: 'LKG',
    subject: 'hindi',
    gameType: 'sort_pictures',
    title: 'पशु और पक्षी अलग-अलग रखो',
    instruction: 'हर चित्र को पशु या पक्षी की सही टोकरी में डालो!',
    audioPrompt: 'पशु और पक्षियों को अलग टोकरी में रखो।',
    audioLang: 'hi-IN',
    sortingTask: {
      bucketA: { id: 'animals', label: 'पशु (Animals)', emoji: '🐄' },
      bucketB: { id: 'birds', label: 'पक्षी (Birds)', emoji: '🦚' },
      items: [
        { id: 's1', label: 'गाय', pictureId: 'pic-anim-cow', correctBucket: 'A' },
        { id: 's2', label: 'मोर', pictureId: 'pic-bird-peacock', correctBucket: 'B' },
        { id: 's3', label: 'खरगोश', pictureId: 'pic-anim-rabbit', correctBucket: 'A' },
        { id: 's4', label: 'कबूतर', pictureId: 'pic-bird-pigeon', correctBucket: 'B' },
      ],
    },
  },

  // --- HINDI UKG ---
  {
    id: 'game-ukg-hin-1',
    kgClass: 'UKG',
    subject: 'hindi',
    gameType: 'match_picture_name',
    title: 'तीन अक्षर शब्द और चित्र मिलाओ',
    instruction: 'शब्द पढ़कर सही चित्र के साथ जोड़ी बनाओ!',
    audioPrompt: 'बंदर, कबूतर और किताब को चित्र से मिलाओ।',
    audioLang: 'hi-IN',
    pairs: [
      { id: 'p1', promptLabel: 'बंदर', targetPictureId: 'pic-anim-monkey', targetCaption: 'बंदर' },
      { id: 'p2', promptLabel: 'कबूतर', targetPictureId: 'pic-bird-pigeon', targetCaption: 'कबूतर' },
      { id: 'p3', promptLabel: 'किताब', targetPictureId: 'pic-class-book', targetCaption: 'किताब' },
    ],
  },
  {
    id: 'game-ukg-hin-2',
    kgClass: 'UKG',
    subject: 'hindi',
    gameType: 'find_odd_picture',
    title: 'अलग चित्र पहचानो',
    instruction: 'इनमें से तीन फल हैं और एक सब्ज़ी है — अलग चित्र चुनो!',
    audioPrompt: 'तीन फलों में से अलग सब्ज़ी का चित्र चुनो।',
    audioLang: 'hi-IN',
    promptText: 'कौन-सा चित्र अलग (सब्ज़ी) है?',
    options: [
      { id: 'o1', label: 'अनार', pictureId: 'pic-fruit-pomegranate', isCorrect: false },
      { id: 'o2', label: 'आम', pictureId: 'pic-alpha-m', isCorrect: false },
      { id: 'o3', label: 'प्याज', pictureId: 'pic-veg-onion', isCorrect: true },
      { id: 'o4', label: 'केला', pictureId: 'pic-fruit-banana', isCorrect: false },
    ],
  },

  // --- EVS NURSERY ---
  {
    id: 'game-nur-evs-1',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    gameType: 'drag_drop_match',
    title: 'Match My Body Parts!',
    instruction: 'Match each body part word with its picture!',
    audioPrompt: 'Match Eyes, Ears, and Hands to their pictures.',
    audioLang: 'en-IN',
    pairs: [
      { id: 'p1', promptLabel: 'Eyes (See)', targetPictureId: 'pic-body-eyes', targetCaption: 'Eyes' },
      { id: 'p2', promptLabel: 'Ears (Hear)', targetPictureId: 'pic-body-ears', targetCaption: 'Ears' },
      { id: 'p3', promptLabel: 'Hands (Clap)', targetPictureId: 'pic-body-hands', targetCaption: 'Hands' },
    ],
  },
  {
    id: 'game-nur-evs-2',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    gameType: 'identify_image',
    title: 'Spot the Healthy Fruit!',
    instruction: 'Tap on the picture of a yellow Banana!',
    audioPrompt: 'Where is the yellow banana? Tap it!',
    audioLang: 'en-IN',
    promptText: 'Find the Banana fruit:',
    options: [
      { id: 'o1', label: 'Carrot', pictureId: 'pic-veg-carrot', isCorrect: false },
      { id: 'o2', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: true },
      { id: 'o3', label: 'Potato', pictureId: 'pic-veg-potato', isCorrect: false },
    ],
  },

  // --- EVS LKG ---
  {
    id: 'game-lkg-evs-1',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    gameType: 'sort_pictures',
    title: 'Sort Domestic vs Wild Animals',
    instruction: 'Place farm/pet animals in Domestic and forest animals in Wild!',
    audioPrompt: 'Sort the pictures into Domestic Animals and Wild Animals!',
    audioLang: 'en-IN',
    sortingTask: {
      bucketA: { id: 'domestic', label: 'Domestic Animals', emoji: '🏡' },
      bucketB: { id: 'wild', label: 'Wild Animals', emoji: '🌴' },
      items: [
        { id: 's1', label: 'Cow', pictureId: 'pic-anim-cow', correctBucket: 'A' },
        { id: 's2', label: 'Lion', pictureId: 'pic-alpha-l', correctBucket: 'B' },
        { id: 's3', label: 'Dog', pictureId: 'pic-alpha-d', correctBucket: 'A' },
        { id: 's4', label: 'Tiger', pictureId: 'pic-alpha-t', correctBucket: 'B' },
      ],
    },
  },
  {
    id: 'game-lkg-evs-2',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    gameType: 'match_helper_tool',
    title: 'Match Community Helpers',
    instruction: 'Match each helper role to the right helper picture!',
    audioPrompt: 'Match Doctor, Teacher, and Police Officer!',
    audioLang: 'en-IN',
    pairs: [
      { id: 'p1', promptLabel: 'Heals Sick People', targetPictureId: 'pic-helper-doctor', targetCaption: 'Doctor' },
      { id: 'p2', promptLabel: 'Teaches at School', targetPictureId: 'pic-helper-teacher', targetCaption: 'Teacher' },
      { id: 'p3', promptLabel: 'Keeps Roads Safe', targetPictureId: 'pic-helper-police', targetCaption: 'Police Officer' },
    ],
  },

  // --- EVS UKG ---
  {
    id: 'game-ukg-evs-1',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    gameType: 'match_animal_home',
    title: 'Match Animals with Their Homes',
    instruction: 'Match each animal or helper clue with its home or workplace!',
    audioPrompt: 'Where do Birds, Lions, and Students go? Match them!',
    audioLang: 'en-IN',
    pairs: [
      { id: 'p1', promptLabel: 'Bird', targetPictureId: 'pic-evs-nest', targetCaption: 'Nest' },
      { id: 'p2', promptLabel: 'Lion', targetPictureId: 'pic-evs-den', targetCaption: 'Den' },
      { id: 'p3', promptLabel: 'Student', targetPictureId: 'pic-evs-school', targetCaption: 'School' },
    ],
  },
  {
    id: 'game-ukg-evs-2',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    gameType: 'match_helper_tool',
    title: 'Helpers & Safety Signs Match',
    instruction: 'Connect each community clue to Farmer, Postman, or Traffic Light!',
    audioPrompt: 'Match crops, letters, and road safety signals!',
    audioLang: 'en-IN',
    pairs: [
      { id: 'p1', promptLabel: 'Grows Crops & Grains', targetPictureId: 'pic-helper-farmer', targetCaption: 'Farmer' },
      { id: 'p2', promptLabel: 'Delivers Letters', targetPictureId: 'pic-helper-postman', targetCaption: 'Postman' },
      { id: 'p3', promptLabel: 'Red Stop • Green Go', targetPictureId: 'pic-evs-traffic-light', targetCaption: 'Traffic Light' },
    ],
  },
  {
    id: 'game-ukg-evs-3',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    gameType: 'sort_pictures',
    title: 'Living vs Non-Living Things',
    instruction: 'Sort things that grow and breathe into Living, and others into Non-Living!',
    audioPrompt: 'Let us sort Living Things and Non-Living Things!',
    audioLang: 'en-IN',
    sortingTask: {
      bucketA: { id: 'living', label: 'Living Things', emoji: '🌱' },
      bucketB: { id: 'non_living', label: 'Non-Living Things', emoji: '🪨' },
      items: [
        { id: 's1', label: 'Mango Tree', pictureId: 'pic-tree-mango', correctBucket: 'A' },
        { id: 's2', label: 'Stone', pictureId: 'pic-evs-stone', correctBucket: 'B' },
        { id: 's3', label: 'Butterfly', pictureId: 'pic-insect-butterfly', correctBucket: 'A' },
        { id: 's4', label: 'Chair', pictureId: 'pic-house-chair', correctBucket: 'B' },
      ],
    },
  },
];

// ============================================================================
// 4. PRACTICE & ASSESSMENT VISUAL QUESTIONS
// ============================================================================

const PHASE2_QUESTIONS: KgPracticeOrAssessmentQuestion[] = [
  // --- MARATHI NURSERY ---
  {
    id: 'prac-nur-mar-1',
    kgClass: 'Nursery',
    subject: 'marathi',
    kind: 'practice',
    prompt: 'चित्र पहा आणि ओळखा: "आ" पासून कोणते फळ सुरू होते?',
    audioText: 'आ पासून कोणते फळ येते? आंबा की केळे?',
    audioLang: 'mr-IN',
    options: [
      { id: 'a', label: 'आंबा', pictureId: 'pic-alpha-m', isCorrect: true },
      { id: 'b', label: 'मांजर', pictureId: 'pic-alpha-c', isCorrect: false },
      { id: 'c', label: 'गुलाब', pictureId: 'pic-alpha-r', isCorrect: false },
    ],
    encouragement: 'शाब्बास! आ — आंबा!',
  },
  {
    id: 'assess-nur-mar-1',
    kgClass: 'Nursery',
    subject: 'marathi',
    kind: 'assessment',
    prompt: 'मराठी फुलाचे नाव निवडा: हे कोणते फूल आहे?',
    audioText: 'चित्रातील सुंदर कमळ निवडा.',
    audioLang: 'mr-IN',
    promptPictureId: 'pic-flower-lotus',
    options: [
      { id: 'a', label: 'कमळ', isCorrect: true },
      { id: 'b', label: 'केळे', isCorrect: false },
      { id: 'c', label: 'गाय', isCorrect: false },
    ],
    encouragement: 'बरोबर! हे कमळ आहे!',
  },

  // --- MARATHI LKG ---
  {
    id: 'prac-lkg-mar-1',
    kgClass: 'LKG',
    subject: 'marathi',
    kind: 'practice',
    prompt: 'ग — गाजर! गाजराचे चित्र कोठे आहे?',
    audioText: 'ग पासून गाजर. योग्य चित्र निवडा.',
    audioLang: 'mr-IN',
    options: [
      { id: 'a', label: 'टोमॅटो', pictureId: 'pic-veg-tomato', isCorrect: false },
      { id: 'b', label: 'गाजर', pictureId: 'pic-veg-carrot', isCorrect: true },
      { id: 'c', label: 'कांदा', pictureId: 'pic-veg-onion', isCorrect: false },
    ],
    encouragement: 'छान! ग पासून गाजर!',
  },
  {
    id: 'assess-lkg-mar-1',
    kgClass: 'LKG',
    subject: 'marathi',
    kind: 'assessment',
    prompt: 'दोन अक्षरी शब्द ओळखा: चित्र पाहून योग्य शब्द निवडा!',
    audioText: 'चित्रात काय आहे? कप, बस की पान?',
    audioLang: 'mr-IN',
    promptPictureId: 'pic-house-cup',
    options: [
      { id: 'a', label: 'कप', isCorrect: true },
      { id: 'b', label: 'बस', isCorrect: false },
      { id: 'c', label: 'पान', isCorrect: false },
    ],
    encouragement: 'खूप सुंदर! क-प कप!',
  },

  // --- MARATHI UKG ---
  {
    id: 'prac-ukg-mar-1',
    kgClass: 'UKG',
    subject: 'marathi',
    kind: 'practice',
    prompt: 'तीन अक्षरी शब्द "पतंग" कोणत्या चित्राचा आहे?',
    audioText: 'पतंग चित्र शोधा आणि टॅप करा.',
    audioLang: 'mr-IN',
    options: [
      { id: 'a', label: 'विमान', pictureId: 'pic-veh-plane', isCorrect: false },
      { id: 'b', label: 'पतंग', pictureId: 'pic-alpha-k', isCorrect: true },
      { id: 'c', label: 'बदक', pictureId: 'pic-bird-duck', isCorrect: false },
    ],
    encouragement: 'उत्तम! प-तं-ग पतंग!',
  },
  {
    id: 'assess-ukg-mar-1',
    kgClass: 'UKG',
    subject: 'marathi',
    kind: 'assessment',
    prompt: 'वाक्य पूर्ण करा: "तो हिरवा ____ आहे."',
    audioText: 'चित्र पहा आणि वाक्य पूर्ण करा: तो हिरवा कोण आहे?',
    audioLang: 'mr-IN',
    promptPictureId: 'pic-alpha-p',
    options: [
      { id: 'a', label: 'पोपट', isCorrect: true },
      { id: 'b', label: 'दप्तर', isCorrect: false },
      { id: 'c', label: 'आंबा', isCorrect: false },
    ],
    encouragement: 'वा! तो हिरवा पोपट आहे!',
  },

  // --- HINDI NURSERY ---
  {
    id: 'prac-nur-hin-1',
    kgClass: 'Nursery',
    subject: 'hindi',
    kind: 'practice',
    prompt: '"अ" से अनार का चित्र कौन-सा है?',
    audioText: 'अ से अनार का सही चित्र चुनो।',
    audioLang: 'hi-IN',
    options: [
      { id: 'a', label: 'अनार', pictureId: 'pic-fruit-pomegranate', isCorrect: true },
      { id: 'b', label: 'केला', pictureId: 'pic-fruit-banana', isCorrect: false },
      { id: 'c', label: 'गुलाब', pictureId: 'pic-alpha-r', isCorrect: false },
    ],
    encouragement: 'बहुत बढ़िया! अ से अनार!',
  },
  {
    id: 'assess-nur-hin-1',
    kgClass: 'Nursery',
    subject: 'hindi',
    kind: 'assessment',
    prompt: 'रंग और चित्र देखो: यह कौन-सा फूल है?',
    audioText: 'चित्र देखकर सही फूल का नाम चुनो।',
    audioLang: 'hi-IN',
    promptPictureId: 'pic-alpha-r',
    options: [
      { id: 'a', label: 'गुलाब', isCorrect: true },
      { id: 'b', label: 'आम', isCorrect: false },
      { id: 'c', label: 'तोता', isCorrect: false },
    ],
    encouragement: 'शाबाश! सुंदर लाल गुलाब!',
  },

  // --- HINDI LKG ---
  {
    id: 'prac-lkg-hin-1',
    kgClass: 'LKG',
    subject: 'hindi',
    kind: 'practice',
    prompt: 'व्यंजन "त" से तितली का चित्र चुनो:',
    audioText: 'त से तितली का चित्र पहचानो।',
    audioLang: 'hi-IN',
    options: [
      { id: 'a', label: 'मछली', pictureId: 'pic-alpha-f', isCorrect: false },
      { id: 'b', label: 'तितली', pictureId: 'pic-insect-butterfly', isCorrect: true },
      { id: 'c', label: 'खरगोश', pictureId: 'pic-anim-rabbit', isCorrect: false },
    ],
    encouragement: 'वाह! त से सुंदर तितली!',
  },
  {
    id: 'assess-lkg-hin-1',
    kgClass: 'LKG',
    subject: 'hindi',
    kind: 'assessment',
    prompt: 'चित्र देखकर दो अक्षर का शब्द चुनो:',
    audioText: 'चित्र देखकर सही हिंदी शब्द पर क्लिक करो।',
    audioLang: 'hi-IN',
    promptPictureId: 'pic-veh-bus',
    options: [
      { id: 'a', label: 'कप', isCorrect: false },
      { id: 'b', label: 'बस', isCorrect: true },
      { id: 'c', label: 'जग', isCorrect: false },
    ],
    encouragement: 'बिल्कुल सही! ब-स बस!',
  },

  // --- HINDI UKG ---
  {
    id: 'prac-ukg-hin-1',
    kgClass: 'UKG',
    subject: 'hindi',
    kind: 'practice',
    prompt: 'तीन अक्षर वाला शब्द "मटर" का चित्र चुनो:',
    audioText: 'मटर का चित्र ढूँढो।',
    audioLang: 'hi-IN',
    options: [
      { id: 'a', label: 'मटर', pictureId: 'pic-veg-peas', isCorrect: true },
      { id: 'b', label: 'आलू', pictureId: 'pic-veg-potato', isCorrect: false },
      { id: 'c', label: 'टमाटर', pictureId: 'pic-veg-tomato', isCorrect: false },
    ],
    encouragement: 'बहुत अच्छा! म-ट-र मटर!',
  },
  {
    id: 'assess-ukg-hin-1',
    kgClass: 'UKG',
    subject: 'hindi',
    kind: 'assessment',
    prompt: 'वाक्य पूरा करो: "मेरा ____ सुंदर है।"',
    audioText: 'चित्र देखो और सही शब्द से वाक्य पूरा करो।',
    audioLang: 'hi-IN',
    promptPictureId: 'pic-evs-school',
    options: [
      { id: 'a', label: 'स्कूल', isCorrect: true },
      { id: 'b', label: 'बंदर', isCorrect: false },
      { id: 'c', label: 'अनार', isCorrect: false },
    ],
    encouragement: 'शाबाश! मेरा स्कूल सुंदर है!',
  },

  // --- EVS NURSERY ---
  {
    id: 'prac-nur-evs-1',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    kind: 'practice',
    prompt: 'Which body part helps us SEE pictures?',
    audioText: 'Which body part helps us see bright pictures?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Eyes', pictureId: 'pic-body-eyes', isCorrect: true },
      { id: 'b', label: 'Ears', pictureId: 'pic-body-ears', isCorrect: false },
      { id: 'c', label: 'Feet', pictureId: 'pic-body-feet', isCorrect: false },
    ],
    encouragement: 'Great! We see with our Eyes!',
  },
  {
    id: 'assess-nur-evs-1',
    kgClass: 'Nursery',
    subject: 'environmental-studies',
    kind: 'assessment',
    prompt: 'Which animal gives us milk and says Moo?',
    audioText: 'Find the friendly farm animal that gives us milk!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: true },
      { id: 'b', label: 'Duck', pictureId: 'pic-bird-duck', isCorrect: false },
      { id: 'c', label: 'Dog', pictureId: 'pic-alpha-d', isCorrect: false },
    ],
    encouragement: 'Awesome! A Cow gives us fresh milk!',
  },

  // --- EVS LKG ---
  {
    id: 'prac-lkg-evs-1',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    kind: 'practice',
    prompt: 'Which of these is a WILD animal that lives in the forest?',
    audioText: 'Pick the wild animal that lives in the jungle!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: false },
      { id: 'b', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: true },
      { id: 'c', label: 'Rabbit', pictureId: 'pic-anim-rabbit', isCorrect: false },
    ],
    encouragement: 'Roar! Lion is a wild animal!',
  },
  {
    id: 'assess-lkg-evs-1',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    kind: 'assessment',
    prompt: 'Who helps us when we are sick?',
    audioText: 'Look at the picture and pick the helper who checks our health!',
    audioLang: 'en-IN',
    promptPictureId: 'pic-helper-doctor',
    options: [
      { id: 'a', label: 'Doctor', isCorrect: true },
      { id: 'b', label: 'Postman', isCorrect: false },
      { id: 'c', label: 'Farmer', isCorrect: false },
    ],
    encouragement: 'Yes! Our kind Doctor helps us feel better!',
  },

  // --- EVS UKG ---
  {
    id: 'prac-ukg-evs-1',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    kind: 'practice',
    prompt: 'Where does a Bird live and lay eggs?',
    audioText: 'Look at the cozy home. What is a bird home called?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-evs-nest',
    options: [
      { id: 'a', label: 'Nest', isCorrect: true },
      { id: 'b', label: 'Den', isCorrect: false },
      { id: 'c', label: 'School', isCorrect: false },
    ],
    encouragement: 'Well done! Birds live in a Nest!',
  },
  {
    id: 'assess-ukg-evs-1',
    kgClass: 'UKG',
    subject: 'environmental-studies',
    kind: 'assessment',
    prompt: 'Which of these is a NON-LIVING thing?',
    audioText: 'Remember: non-living things do not grow or breathe. Pick the non-living thing!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Mango Tree', pictureId: 'pic-tree-mango', isCorrect: false },
      { id: 'b', label: 'Stone', pictureId: 'pic-evs-stone', isCorrect: true },
      { id: 'c', label: 'Butterfly', pictureId: 'pic-insect-butterfly', isCorrect: false },
    ],
    encouragement: 'Super star! A Stone is a Non-Living thing!',
  },
];

export function getPhase2PracticeAndAssessmentQuestions(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  kind: 'practice' | 'assessment'
): KgPracticeOrAssessmentQuestion[] {
  return PHASE2_QUESTIONS.filter(
    (q) => q.kgClass === kgClass && q.subject === subject && q.kind === kind
  );
}
