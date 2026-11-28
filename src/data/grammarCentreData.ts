export type GrammarLanguageId = 'english' | 'marathi' | 'hindi';

export type GrammarTopicId =
  | 'parts_of_speech'
  | 'nouns_pronouns_verbs_adjectives'
  | 'tenses'
  | 'articles'
  | 'prepositions'
  | 'conjunctions'
  | 'adverbs'
  | 'subject_verb_agreement'
  | 'active_passive_voice'
  | 'direct_indirect_speech'
  | 'sentence_formation'
  | 'subject_and_predicate'
  | 'punctuation'
  | 'vocabulary'
  | 'synonyms_antonyms'
  | 'idioms_and_phrases'
  | 'homophones';

export interface GrammarExerciseItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarLanguageContent {
  topicHeading: string;
  summary: string;
  rules: { label: string; rule: string; example: string }[];
  exercises: GrammarExerciseItem[];
}

export interface GrammarTopicModule {
  id: GrammarTopicId;
  order: number;
  title: string;
  marathiTitle: string;
  hindiTitle: string;
  content: Record<GrammarLanguageId, GrammarLanguageContent>;
}

export const GRAMMAR_LANGUAGES: { id: GrammarLanguageId; label: string; nativeLabel: string }[] = [
  { id: 'english', label: 'English Grammar', nativeLabel: 'English' },
  { id: 'marathi', label: 'Marathi Vyakaran', nativeLabel: 'मराठी व्याकरण' },
  { id: 'hindi', label: 'Hindi Vyakaran', nativeLabel: 'हिन्दी व्याकरण' },
];

export const GRAMMAR_TOPICS: GrammarTopicModule[] = [
  {
    id: 'parts_of_speech',
    order: 1,
    title: 'Parts of Speech',
    marathiTitle: 'शब्दांच्या जाती',
    hindiTitle: 'शब्द भेद',
    content: {
      english: {
        topicHeading: 'Parts of Speech (8 Core Word Classes)',
        summary: 'Words are grouped into eight parts of speech based on the role they perform inside a sentence.',
        rules: [
          { label: 'Noun & Pronoun', rule: 'Noun names a person, place, animal, thing, or quality. Pronoun stands in place of a noun.', example: 'Aarav (Noun) carries his bag because he (Pronoun) walks to school.' },
          { label: 'Adjective & Verb', rule: 'Adjective describes a noun/pronoun; Verb states action or being.', example: 'The bright (Adjective) student solved (Verb) five sums quickly.' },
          { label: 'Adverb, Preposition, Conjunction, Interjection', rule: 'Adverb modifies verb/adj; Preposition shows relation; Conjunction joins words/clauses; Interjection shows emotion.', example: 'Hurrah! She ran swiftly across the track and won.' },
        ],
        exercises: [
          {
            id: 'pos-en-1',
            question: 'Identify the part of speech of the word "diligently" in: "Meera studied diligently for her exams."',
            options: ['Adjective', 'Adverb', 'Pronoun', 'Preposition'],
            correctIndex: 1,
            explanation: '"Diligently" tells us HOW Meera studied (modifies the verb "studied"), so it is an Adverb.',
          },
          {
            id: 'pos-en-2',
            question: 'Which word in "A bouquet of fresh flowers sat on the table" is a Collective Noun?',
            options: ['flowers', 'bouquet', 'fresh', 'table'],
            correctIndex: 1,
            explanation: '"Bouquet" names a collection of flowers considered as one unit, making it a Collective Noun.',
          },
        ],
      },
      marathi: {
        topicHeading: 'शब्दांच्या जाती (विकारी व अविकारी ८ प्रकार)',
        summary: 'मराठीत शब्दांच्या मुख्य ८ जाती आहेत: ४ विकारी (सव्यय) — नाम, सर्वनाम, विशेषण, क्रियापद आणि ४ अविकारी (अव्यय) — क्रियाविशेषण, शब्दयोगी, उभयान्वयी, केवलप्रयोगी.',
        rules: [
          { label: 'नाम व सर्वनाम (विकारी)', rule: 'व्यक्ती, वस्तू, ठिकाण वा गुणाच्या नावास नाम म्हणतात; नामाऐवजी येणाऱ्या शब्दास सर्वनाम म्हणतात.', example: 'पुणे (नाम) सुंदर शहर आहे; ते (सर्वनाम) शिक्षणाचे माहेरघर आहे.' },
          { label: 'विशेषण व क्रियापद (विकारी)', rule: 'नामाबद्दल विशेष माहिती सांगणारा शब्द विशेषण; वाक्याचा अर्थ पूर्ण करणारा शब्द क्रियापद.', example: 'हुशार (विशेषण) मुलगी अभ्यास करते (क्रियापद).' },
          { label: 'अव्यये (अविकारी)', rule: 'लिंग, वचन, विभक्तीप्रमाणे न बदलणारे शब्द (क्रियाविशेषण, शब्दयोगी, उभयान्वयी, केवलप्रयोगी).', example: 'शाबास! (केवलप्रयोगी) तू नेहमी (क्रियाविशेषण) वेळेवर येतोस.' },
        ],
        exercises: [
          {
            id: 'pos-mr-1',
            question: '"गोड आंबा" या शब्दसमूहात "गोड" ही शब्दाची कोणती जात आहे?',
            options: ['नाम', 'विशेषण', 'क्रियापद', 'सर्वनाम'],
            correctIndex: 1,
            explanation: '"गोड" हा शब्द "आंबा" या नामाबद्दल अधिक माहिती सांगतो, म्हणून ते गुणविशेषण आहे.',
          },
          {
            id: 'pos-mr-2',
            question: 'खालीलपैकी अविकारी (अव्यय) शब्द ओळखा: "पुस्तकावर", "ती", "पुस्तक", "लिहितो".',
            options: ['ती', 'पुस्तक', 'पुस्तकावर (शब्दयोगी)', 'लिहितो'],
            correctIndex: 2,
            explanation: '"वर" हे शब्दयोगी अव्यय नामास जोडून आल्यामुळे अविकारी आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'शब्द भेद (विकारी व अविकारी ८ प्रकार)',
        summary: 'प्रयोग के आधार पर शब्द के दो मुख्य वर्ग हैं: विकारी (संज्ञा, सर्वनाम, विशेषण, क्रिया) और अविकारी (क्रियाविशेषण, संबंधबोधक, समुच्चयबोधक, विस्मयादिबोधक).',
        rules: [
          { label: 'संज्ञा और सर्वनाम', rule: 'किसी प्राणी, स्थान, वस्तु या भाव के नाम को संज्ञा कहते हैं; संज्ञा के स्थान पर आने वाले शब्द सर्वनाम हैं.', example: 'रोहन (संज्ञा) बाज़ार गया और वह (सर्वनाम) किताब लाया.' },
          { label: 'विशेषण और क्रिया', rule: 'संज्ञा/सर्वनाम की विशेषता बताने वाले शब्द विशेषण तथा कार्य का बोध कराने वाले शब्द क्रिया कहलाते हैं.', example: 'मीठा (विशेषण) आम खाया (क्रिया).' },
          { label: 'अव्यय (अविकारी)', rule: 'जिन शब्दों के रूप लिंग, वचन या कारक से नहीं बदलते.', example: 'वाह! (विस्मयादिबोधक) उसने धीरे-धीरे (क्रियाविशेषण) सुंदर चित्र बनाया.' },
        ],
        exercises: [
          {
            id: 'pos-hi-1',
            question: '"ईमानदारी सबसे अच्छी नीति है" — इस वाक्य में "ईमानदारी" किस प्रकार की संज्ञा है?',
            options: ['व्यक्तिवाचक संज्ञा', 'जातिवाचक संज्ञा', 'भाववाचक संज्ञा', 'सर्वनाम'],
            correctIndex: 2,
            explanation: '"ईमानदारी" एक गुण या भाव का नाम है, अतः यह भाववाचक संज्ञा है.',
          },
          {
            id: 'pos-hi-2',
            question: '"बच्चे तेज़ दौड़ रहे हैं" — इसमें "तेज़" क्या है?',
            options: ['संज्ञा', 'क्रियाविशेषण', 'सर्वनाम', 'कारक'],
            correctIndex: 1,
            explanation: '"तेज़" शब्द "दौड़ रहे हैं" क्रिया की विशेषता (रीति) बताता है, इसलिए यह रीतिवाचक क्रियाविशेषण है.',
          },
        ],
      },
    },
  },
  {
    id: 'tenses',
    order: 2,
    title: 'Tenses',
    marathiTitle: 'काळ व प्रकार',
    hindiTitle: 'काल के भेद',
    content: {
      english: {
        topicHeading: 'All 12 English Tenses (Present, Past & Future)',
        summary: 'Tense shows both the TIME of action (Present, Past, Future) and its ASPECT (Simple, Continuous, Perfect, Perfect Continuous).',
        rules: [
          { label: 'Simple & Continuous', rule: 'Simple: V1 / V2 / will+V1. Continuous: is-am-are / was-were / will be + V-ing.', example: 'She reads daily. / She is reading right now.' },
          { label: 'Perfect Tenses', rule: 'has/have + V3 (Present) | had + V3 (Past) | will have + V3 (Future).', example: 'They had finished homework before dinner.' },
          { label: 'Perfect Continuous (since/for)', rule: 'has/have been + V-ing + since (point of time) / for (duration).', example: 'We have been practising Mathematics since 8 AM.' },
        ],
        exercises: [
          {
            id: 'tns-en-1',
            question: 'Choose the correct verb form: "Rohan _____ in Nagpur since 2019."',
            options: ['is living', 'has been living', 'was live', 'will lived'],
            correctIndex: 1,
            explanation: 'With "since + starting time" continuing into the present, use Present Perfect Continuous ("has been living").',
          },
          {
            id: 'tns-en-2',
            question: 'Identify the tense: "By tomorrow evening, we will have completed the science model."',
            options: ['Future Continuous', 'Future Perfect', 'Simple Future', 'Present Perfect'],
            correctIndex: 1,
            explanation: '"will have + V3 (completed)" indicates an action finished before a future moment — Future Perfect Tense.',
          },
        ],
      },
      marathi: {
        topicHeading: 'मराठी काळ (वर्तमानकाळ, भूतकाळ, भविष्यकाळ)',
        summary: 'क्रिया केव्हा घडली याचा बोध क्रियापदाच्या रूपावरून होतो, त्यास काळ म्हणतात. प्रत्येक मुख्य काळाचे साधा, अपूर्ण (चालू), पूर्ण व रीती असे ४ उपप्रकार आहेत.',
        rules: [
          { label: 'साधा काळ', rule: 'वर्तमान: खेळतो/खेळते | भूत: खेळलो/खेळली | भविष्य: खेळेल/खेळेन.', example: 'मी रोज सकाळी अभ्यास करतो (साधा वर्तमानकाळ).' },
          { label: 'अपूर्ण (चालू) व पूर्ण काळ', rule: 'अपूर्ण: करत आहे / करत होता | पूर्ण: केले आहे / केले होते.', example: 'पाऊस पडत आहे (अपूर्ण वर्तमान). / आम्ही निबंध लिहिला होता (पूर्ण भूतकाळ).' },
          { label: 'रीती काळ (सततची सवय)', rule: 'नेहमी घडणारी सवय दाखवण्यासाठी: वाचत असतो / वाचत असे / वाचत जाईल.', example: 'आजोबा रोज सकाळी वर्तमानपत्र वाचत असत (रीती भूतकाळ).' },
        ],
        exercises: [
          {
            id: 'tns-mr-1',
            question: '"सूर्य पूर्वेस उगवतो" — या वाक्याचा काळ कोणता?',
            options: ['पूर्ण वर्तमानकाळ', 'साधा वर्तमानकाळ', 'अपूर्ण भूतकाळ', 'भविष्यकाळ'],
            correctIndex: 1,
            explanation: 'त्रिकालाबाधित सत्य नेहमी साध्या वर्तमानकाळात असते.',
          },
          {
            id: 'tns-mr-2',
            question: '"मुले मैदानावर खेळत होती" — काळाचा उपप्रकार ओळखा.',
            options: ['पूर्ण भूतकाळ', 'अपूर्ण (चालू) भूतकाळ', 'साधा भूतकाळ', 'रीती वर्तमानकाळ'],
            correctIndex: 1,
            explanation: '"खेळत होती" यावरून क्रिया भूतकाळात अपूर्ण (चालू) होती हे कळते.',
          },
        ],
      },
      hindi: {
        topicHeading: 'हिन्दी काल (वर्तमान, भूत एवं भविष्यत् काल)',
        summary: 'क्रिया के होने के समय और उसकी पूर्णता/अपूर्णता के बोध को काल कहते हैं.',
        rules: [
          { label: 'वर्तमान काल (३ मुख्य भेद)', rule: 'सामान्य (पढ़ता है), अपूर्ण (पढ़ रहा है), संदिग्ध (पढ़ता होगा).', example: 'किसान खेत जोत रहा है (अपूर्ण वर्तमान काल).' },
          { label: 'भूतकाल (६ भेद)', rule: 'सामान्य, आसन्न (अभी हुआ), पूर्ण (चुका था), अपूर्ण (रहा था), संदिग्ध, हेतुहेतुमद् (यदि आता तो जाता).', example: 'गाड़ी जा चुकी थी (पूर्ण भूतकाल).' },
          { label: 'भविष्यत् काल', rule: 'सामान्य (पढ़ेगा), संभाव्य (शायद आए), हेतुहेतुमद्.', example: 'यदि परिश्रम करोगे तो अवश्य सफल होगे.' },
        ],
        exercises: [
          {
            id: 'tns-hi-1',
            question: '"शायद आज शाम को वर्षा हो" — यह किस काल का उदाहरण है?',
            options: ['सामान्य वर्तमान काल', 'पूर्ण भूतकाल', 'संभाव्य भविष्यत् काल', 'अपूर्ण भूतकाल'],
            correctIndex: 2,
            explanation: 'भविष्य में किसी कार्य के होने की संभावना प्रकट हो रही है, अतः यह संभाव्य भविष्यत् काल है.',
          },
          {
            id: 'tns-hi-2',
            question: '"मीरा ने पुस्तक पढ़ ली थी" — काल पहचानें.',
            options: ['सामान्य भूतकाल', 'पूर्ण भूतकाल', 'आसन्न भूतकाल', 'अपूर्ण वर्तमान'],
            correctIndex: 1,
            explanation: 'कार्य भूतकाल में बहुत पहले पूर्ण हो चुका था ("पढ़ ली थी"), अतः पूर्ण भूतकाल है.',
          },
        ],
      },
    },
  },
  {
    id: 'articles',
    order: 3,
    title: 'Articles',
    marathiTitle: 'उपपदे (Articles व निश्चयक)',
    hindiTitle: 'उपपद (Articles एवं निर्धारक)',
    content: {
      english: {
        topicHeading: 'Definite (The) & Indefinite (A / An) Articles',
        summary: 'Use A/An by initial SOUND (vowel sound vs consonant sound), not mere spelling letter.',
        rules: [
          { label: 'A vs An (Sound Rule)', rule: '"An" precedes vowel SOUNDS (a, e, i, o, u sound); "A" precedes consonant sounds even when spelled with a vowel.', example: 'an honest person (silent h), an M.A. degree | a university ("yu" consonant sound), a one-rupee coin ("wa").' },
          { label: 'Definite Article "The"', rule: 'Used for specific/known nouns, unique bodies, superlatives, holy books, mountain ranges, and rivers.', example: 'the Sun, the Himalayas, the Godavari, the best essay.' },
          { label: 'Zero Article', rule: 'Do not use "the" before proper names of people, languages, meals, or abstract nouns used generally.', example: 'Honesty is the best policy. / She speaks Marathi fluently.' },
        ],
        exercises: [
          {
            id: 'art-en-1',
            question: 'Fill in the blank: "It took us _____ hour to climb the fort."',
            options: ['a', 'an', 'the', 'no article'],
            correctIndex: 1,
            explanation: '"Hour" starts with a silent "h" and a vowel sound (/aʊər/), so "an" is required.',
          },
          {
            id: 'art-en-2',
            question: 'Fill in the blank: "He is studying at _____ European university."',
            options: ['an', 'a', 'the', 'no article'],
            correctIndex: 1,
            explanation: '"European" begins with the /y/ ("yoo") consonant sound, so use "a".',
          },
        ],
      },
      marathi: {
        topicHeading: 'उपपदे व निश्चयक शब्द (A / An / The चे मराठी भाषांतर व वापर)',
        summary: 'मराठीत स्वतंत्र Article नसले तरी "एक / कोणीतरी" (अनिश्चित) व "तो-ती-ते / हा-ही-हे / निश्चित" (निश्चित दर्शक) यांचा उपयोग इंग्रजी उपपदांच्या अचूक अर्थासाठी होतो.',
        rules: [
          { label: 'A / An चा मराठी अर्थ', rule: 'एकवचनी सामान्य नामापूर्वी "एक" असा अनिश्चित अर्थ दाखवण्यासाठी (a book = एक पुस्तक).', example: 'मला एक सफरचंद (an apple) आणि एक पेन (a pen) हवे आहे.' },
          { label: 'The चा निश्चित अर्थ', rule: 'वाक्यात पूर्वी उल्लेखलेल्या किंवा विशिष्ट गोष्टीचा निर्देश करताना (तो/ती/ते/विशिष्ट).', example: 'मी एक पक्षी पाहिला. तो पक्षी (The bird) निळ्या रंगाचा होता.' },
          { label: 'भाषेतील तुलनात्मक टीप', rule: 'इंग्रजीत नद्या, डोंगर, वर्तमानपत्रे व सूर्य-चंद्रापूर्वी "The" लावणे आवश्यक आहे; मराठीत ते नामाच्या संदर्भातून कळते.', example: 'The Ganga = पवित्र गंगा नदी | The Moon = चंद्र.' },
        ],
        exercises: [
          {
            id: 'art-mr-1',
            question: 'इंग्रजी भाषांतर अचूक निवडा: "तिने एक प्रामाणिक उत्तर दिले."',
            options: ['She gave a honest answer.', 'She gave an honest answer.', 'She gave the honest answer.', 'She gave honest answer.'],
            correctIndex: 1,
            explanation: '"Honest" चा उच्चार "ऑनेस्ट" (स्वरयुक्त) असल्यामुळे "an" वापरतात.',
          },
          {
            id: 'art-mr-2',
            question: 'पुढील वाक्यात अनिश्चित दर्शक शब्द कोणता? "बागेत एक सुंदर फुलपाखरू बसले होते."',
            options: ['बागेत', 'एक', 'सुंदर', 'बसले'],
            correctIndex: 1,
            explanation: '"एक" हा अनिश्चित एकवचनी संख्येचा निश्चयक (indefinite article equivalent) आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'उपपद (Articles: A, An, The) एवं हिन्दी प्रयोग',
        summary: 'हिन्दी में स्वतंत्र Articles नहीं होते, बल्कि "एक / कोई" (अनिश्चित) और "वह / विशेष" (निश्चित) निर्धारकों से भाव स्पष्ट किया जाता है; द्विभाषी परीक्षाओं में इनके अनुवाद के नियम अत्यंत महत्वपूर्ण हैं.',
        rules: [
          { label: 'A / An (अनिश्चित उपपद)', rule: 'हिन्दी स्वर ध्वनि (अ, आ, इ, ई, उ, ऊ, ए, ऐ, ओ, औ) से शुरू उच्चारण पर "An", तथा व्यंजन ध्वनि पर "A" लगाएँ.', example: 'एक घंटा = an hour ("आवर" - स्वर) | एक विश्वविद्यालय = a university ("यूनिवर्सिटी" - य व्यंजन).' },
          { label: 'The (निश्चित उपपद)', rule: 'किसी विशेष व्यक्ति/वस्तु, नदियों, पर्वतों, महासागरों व महान ग्रंथों के पहले आता है.', example: 'हिमालय भारत के उत्तर में है = The Himalayas lie to the north of India.' },
          { label: 'सामान्य नियम', rule: 'किसी भाषा या विषय (Hindi, Mathematics) के नाम के आगे सामान्यतः "the" नहीं लगाते.', example: 'मैं हिन्दी पढ़ता हूँ = I study Hindi.' },
        ],
        exercises: [
          {
            id: 'art-hi-1',
            question: '"वह एक ईमानदार अधिकारी है" का सही अंग्रेज़ी रूप चुनें:',
            options: ['He is a honest officer.', 'He is an honest officer.', 'He is the honest officer.', 'He is honest an officer.'],
            correctIndex: 1,
            explanation: '"Honest" का प्रारंभिक उच्चारण "ऑ" (स्वर) होने से "an" उपपद लगेगा.',
          },
          {
            id: 'art-hi-2',
            question: '"एक भारतीय पर्वत हिमालय" के लिए शुद्ध अंग्रेजी प्रयोग कौन-सा है?',
            options: ['a Himalayas', 'an Himalayas', 'the Himalayas', 'Himalayas only'],
            correctIndex: 2,
            explanation: 'पर्वत श्रृंखलाओं के नाम के साथ सदैव निश्चित उपपद "the" आता है.',
          },
        ],
      },
    },
  },
  {
    id: 'prepositions',
    order: 4,
    title: 'Prepositions',
    marathiTitle: 'शब्दयोगी अव्यये',
    hindiTitle: 'संबंधबोधक अव्यय व कारक',
    content: {
      english: {
        topicHeading: 'Prepositions of Time, Place & Direction',
        summary: 'Show the spatial, temporal, or logical relationship between a noun/pronoun and the rest of the sentence.',
        rules: [
          { label: 'At / On / In (Time & Place)', rule: 'AT = exact clock time or small point | ON = days, dates, surfaces | IN = months, years, enclosed spaces.', example: 'at 7:30 AM, on Monday, in June, in Pune.' },
          { label: 'Between vs Among', rule: 'Between for TWO distinct items; Among for THREE or more.', example: 'Share the notes between Riya and Kabir. / Distribute sweets among all classmates.' },
          { label: 'Beside vs Besides', rule: 'Beside = next to; Besides = in addition to.', example: 'Sit beside me. / Besides Science, she enjoys Music.' },
        ],
        exercises: [
          {
            id: 'prep-en-1',
            question: 'Fill in the blank: "Our annual sports day falls _____ 15th January."',
            options: ['at', 'in', 'on', 'by'],
            correctIndex: 2,
            explanation: 'Specific calendar dates and days always take "on".',
          },
          {
            id: 'prep-en-2',
            question: 'Fill in the blank: "The cat jumped _____ the quiet pond."',
            options: ['in', 'into', 'on', 'among'],
            correctIndex: 1,
            explanation: '"Into" expresses inward motion from outside to inside.',
          },
        ],
      },
      marathi: {
        topicHeading: 'शब्दयोगी अव्यये (वर, खाली, पुढे, मागे, जवळ, मध्ये)',
        summary: 'जे अविकारी शब्द नामांना किंवा सर्वनामांना जोडून येतात व वाक्यातील दुसऱ्या शब्दांशी संबंध दाखवतात, त्यांना शब्दयोगी अव्यये म्हणतात.',
        rules: [
          { label: 'स्थलवाचक व कालवाचक', rule: 'जवळ, समोर, आत, बाहेर, पूर्वी, नंतर, पर्यंत.', example: 'शाळेजवळ मोठे क्रीडांगण आहे. / परीक्षेनंतर सहल निघेल.' },
          { label: 'लेखनाचा महत्त्वाचा नियम', rule: 'मराठीत शब्दयोगी अव्यये नेहमी पूर्वीच्या शब्दास (सामान्यरूपास) जोडून लिहिली जातात.', example: '"झाड च्या खाली" अयोग्य — "झाडाखाली" योग्य.' },
          { label: 'शुद्ध शब्दयोगी अव्यय ओळख', rule: 'काहीवेळा "च, ना, ही, पण" ही शुद्ध शब्दयोगी अव्यये म्हणून वापरली जातात.', example: 'तोच मुलगा काल आला होता.' },
        ],
        exercises: [
          {
            id: 'prep-mr-1',
            question: '"माझ्या घरासमोर एक सुंदर बाग आहे" — या वाक्यातील शब्दयोगी अव्यय ओळखा.',
            options: ['माझ्या', 'समोर (घरासमोर)', 'सुंदर', 'बाग'],
            correctIndex: 1,
            explanation: '"समोर" हे "घर" या नामास जोडून आलेले स्थलवाचक शब्दयोगी अव्यय आहे.',
          },
          {
            id: 'prep-mr-2',
            question: 'व्याकरणदृष्ट्या योग्य रूप निवडा:',
            options: ['टेबला वर', 'टेबलावर', 'टेबल चा वर', 'टेबलेवर'],
            correctIndex: 1,
            explanation: 'सामान्यरूप "टेबला" + शब्दयोगी अव्यय "वर" जोडून "टेबलावर" लिहिले जाते.',
          },
        ],
      },
      hindi: {
        topicHeading: 'संबंधबोधक अव्यय (के पास, के ऊपर, के बिना, के साथ)',
        summary: 'वे अव्यय शब्द जो संज्ञा या सर्वनाम के साथ लगकर उनका संबंध वाक्य के अन्य शब्दों से जोड़ते हैं, संबंधबोधक कहलाते हैं.',
        rules: [
          { label: 'स्थान व दिशा बोधक', rule: 'के ऊपर, के नीचे, के सामने, के पीछे, के भीतर, के पास.', example: 'मेरे विद्यालय के सामने एक पुस्तकालय है.' },
          { label: 'काल, साधन व कारण बोधक', rule: 'के पहले, के बाद, के द्वारा, के कारण, के बिना.', example: 'परिश्रम के बिना सफलता नहीं मिलती.' },
          { label: 'क्रियाविशेषण से अंतर', rule: 'यदि शब्द क्रिया से पहले स्वतंत्र आए तो क्रियाविशेषण ("अंदर आओ"); संज्ञा के साथ संबंध जोड़े तो संबंधबोधक ("कमरे के अंदर आओ").', example: 'अध्यापक कक्षा के बाहर खड़े हैं.' },
        ],
        exercises: [
          {
            id: 'prep-hi-1',
            question: '"धन के बिना कोई काम नहीं होता" — इसमें संबंधबोधक अव्यय क्या है?',
            options: ['धन', 'के बिना', 'कोई', 'काम'],
            correctIndex: 1,
            explanation: '"के बिना" शब्द "धन" का संबंध वाक्य के शेष भाग से जोड़ रहा है.',
          },
          {
            id: 'prep-hi-2',
            question: '"पेड़ के नीचे यात्री आराम कर रहे हैं" — "के नीचे" किस भेद का अव्यय है?',
            options: ['क्रियाविशेषण', 'समुच्चयबोधक', 'संबंधबोधक अव्यय', 'विस्मयादिबोधक'],
            correctIndex: 2,
            explanation: '"के नीचे" संज्ञा ("पेड़") के बाद जुड़कर स्थान का संबंध दिखा रहा है.',
          },
        ],
      },
    },
  },
  {
    id: 'conjunctions',
    order: 5,
    title: 'Conjunctions',
    marathiTitle: 'उभयान्वयी अव्यये',
    hindiTitle: 'समुच्चयबोधक अव्यय',
    content: {
      english: {
        topicHeading: 'Coordinating, Subordinating & Correlative Conjunctions',
        summary: 'Join words, phrases, or clauses smoothly to express addition, contrast, cause, or condition.',
        rules: [
          { label: 'Coordinating (FANBOYS)', rule: 'For, And, Nor, But, Or, Yet, So join clauses of equal grammatical rank.', example: 'He worked hard, so he topped the class.' },
          { label: 'Subordinating Conjunctions', rule: 'because, although, unless, until, if, since, when join dependent clauses to main clauses.', example: 'Unless you revise daily, you may forget formulas.' },
          { label: 'Correlative Pairs', rule: 'either...or, neither...nor, not only...but also, both...and.', example: 'Not only Priya but also Arjun won gold medals.' },
        ],
        exercises: [
          {
            id: 'conj-en-1',
            question: 'Choose the right pair: "_____ you leave early, you will miss the morning train."',
            options: ['Because', 'Unless', 'Although', 'So'],
            correctIndex: 1,
            explanation: '"Unless" means "if not" — if you do not leave early, you will miss the train.',
          },
          {
            id: 'conj-en-2',
            question: 'Complete: "Although it rained heavily, _____."',
            options: ['but the match continued', 'the match continued on schedule', 'yet so the match continued', 'or the match stopped'],
            correctIndex: 1,
            explanation: 'Never use "but" after "Although / Though" in English; pair it directly with the main clause (or optional "yet").',
          },
        ],
      },
      marathi: {
        topicHeading: 'उभयान्वयी अव्यये (प्रधानत्वसूचक व गौणत्वसूचक)',
        summary: 'दोन किंवा अधिक शब्द अथवा वाक्ये यांना जोडणाऱ्या अविकारी शब्दांस उभयान्वयी अव्यय म्हणतात.',
        rules: [
          { label: 'प्रधानत्वसूचक (समान दर्जाची वाक्ये)', rule: 'समुच्चयबोधक (आणि, व, शिवाय), विकल्पबोधक (किंवा, अथवा, वा), न्यूनत्वबोधक (पण, परंतु, किंतु), परिणामबोधक (म्हणून, सबब).', example: 'आभाळ भरून आले आणि पाऊस पडू लागला.' },
          { label: 'गौणत्वसूचक (एक मुख्य व एक गौण वाक्य)', rule: 'कारणबोधक (कारण, की), उद्देशबोधक (म्हणून, यास्तव), संकेतबोधक (जर...तर, जरी...तरी), स्वरूपबोधक (म्हणजे, की).', example: 'जर पाऊस चांगला पडला, तर पिके बहरतील.' },
        ],
        exercises: [
          {
            id: 'conj-mr-1',
            question: '"चहा घेणार की कॉफी?" — "की" हे कोणते उभयान्वयी अव्यय आहे?',
            options: ['समुच्चयबोधक', 'विकल्पबोधक', 'कारणबोधक', 'न्यूनत्वबोधक'],
            correctIndex: 1,
            explanation: 'दोन पर्यायांपैकी एक निवड दाखवणारे "की / किंवा" हे विकल्पबोधक उभयान्वयी अव्यय असते.',
          },
          {
            id: 'conj-mr-2',
            question: '"त्याने खूप मेहनत केली, परंतु त्याला यश उशिरा मिळाले" — "परंतु" कोणत्या प्रकारचे अव्यय आहे?',
            options: ['न्यूनत्वबोधक', 'समुच्चयबोधक', 'उद्देशबोधक', 'संकेतबोधक'],
            correctIndex: 0,
            explanation: '"पण / परंतु / किंतु" हे पहिल्या वाक्यातील उणीव किंवा विरोधाभास दाखवणारे न्यूनत्वबोधक अव्यय आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'समुच्चयबोधक अव्यय (समानाधिकरण व व्यधिकरण)',
        summary: 'दो शब्दों, वाक्यांशों या वाक्यों को परस्पर जोड़ने वाले अविकारी शब्द समुच्चयबोधक कहलाते हैं.',
        rules: [
          { label: 'समानाधिकरण (समान वाक्य जोड़ने वाले)', rule: 'संयोजक (और, एवं, तथा), विकल्पक (या, अथवा), विरोधवाचक (परंतु, लेकिन, किंतु), परिणामवाचक (इसलिए, अतः).', example: 'सुनीता और मीना दोनों चित्र बनाती हैं.' },
          { label: 'व्यधिकरण (आश्रित उपवाक्य जोड़ने वाले)', rule: 'कारणवाचक (क्योंकि), संकेतवाचक (यदि...तो), उद्देश्यवाचक (ताकि), स्वरूपवाचक (अर्थात).', example: 'वह आज नहीं आ सका क्योंकि वह अस्वस्थ था.' },
        ],
        exercises: [
          {
            id: 'conj-hi-1',
            question: '"समय पर स्टेशन जाओ ताकि गाड़ी न छूटे" — इसमें "ताकि" कौन-सा समुच्चयबोधक है?',
            options: ['विकल्पक', 'उद्देश्यवाचक व्यधिकरण', 'विरोधवाचक', 'संयोजक'],
            correctIndex: 1,
            explanation: '"ताकि" शब्द कार्य करने का उद्देश्य प्रकट करता है, अतः यह उद्देश्यवाचक व्यधिकरण अव्यय है.',
          },
          {
            id: 'conj-hi-2',
            question: 'नीचे दिए वाक्यों में समानाधिकरण संयोजक चुनें:',
            options: ['यदि तुम पढ़ोगे तो उत्तीर्ण होगे', 'राम तथा श्याम मित्र हैं', 'वह चुप रहा क्योंकि वह जानता था', 'जब सूरज निकला तब पक्षी चहके'],
            correctIndex: 1,
            explanation: '"तथा / और" दो समान पदों को जोड़ने वाला समानाधिकरण संयोजक है.',
          },
        ],
      },
    },
  },
  {
    id: 'subject_verb_agreement',
    order: 6,
    title: 'Subject–Verb Agreement',
    marathiTitle: 'कर्ता–क्रियापद मेळ (लिंग, वचन व पुरुष)',
    hindiTitle: 'कर्ता–क्रिया अन्विति (वचन-लिंग नियम)',
    content: {
      english: {
        topicHeading: 'Subject–Verb Agreement Golden Rules',
        summary: 'A singular subject takes a singular verb (is/was/has/V-s); a plural subject takes a plural verb (are/were/have/V).',
        rules: [
          { label: 'Indefinite Pronouns & "Each / Every"', rule: 'Each, everyone, anybody, neither, either always take a SINGULAR verb.', example: 'Each of the players has received a certificate.' },
          { label: 'As well as / Along with vs Either...or', rule: '"Along with / as well as" agrees with the FIRST subject; "Either...or / Neither...nor" agrees with the NEARER subject.', example: 'The captain, along with the teammates, is arriving. / Neither the teacher nor the students were late.' },
          { label: 'Uncountable & Collective Nouns', rule: 'News, mathematics, physics, furniture take singular verbs; collective noun as one unit is singular.', example: 'The jury has announced its unanimous verdict.' },
        ],
        exercises: [
          {
            id: 'sva-en-1',
            question: 'Choose the correct verb: "Neither the coach nor the players _____ happy with the rain delay."',
            options: ['is', 'was', 'were', 'has been'],
            correctIndex: 2,
            explanation: 'With "Neither...nor", the verb agrees with the nearer subject ("players" — plural), so use "were".',
          },
          {
            id: 'sva-en-2',
            question: 'Choose the correct verb: "Every student in all five classes _____ a library card."',
            options: ['have', 'has', 'are having', 'were'],
            correctIndex: 1,
            explanation: 'The subject begins with singular "Every student", requiring singular verb "has".',
          },
        ],
      },
      marathi: {
        topicHeading: 'कर्ता–क्रियापद मेळ (लिंग, वचन व पुरुष अन्वय)',
        summary: 'मराठीत कर्तरी प्रयोगात क्रियापदाचे रूप कर्त्याच्या लिंग, वचन आणि पुरुषाप्रमाणे बदलते; कर्मणी प्रयोगात ते कर्माप्रमाणे राहते.',
        rules: [
          { label: 'एकवचन व अनेकवचन मेळ', rule: 'कर्ता एकवचनी असल्यास क्रियापद एकवचनी; कर्ता अनेकवचनी असल्यास अनेकवचनी.', example: 'मुलगा अभ्यास करतो. | मुले अभ्यास करतात.' },
          { label: 'प्रथम, द्वितीय व तृतीय पुरुष', rule: 'मी (करतो/करते), आम्ही (करतो), तू (करतोस/करतेस), तुम्ही (करता), ते (करतात).', example: 'आम्ही सर्व मिळून शाळा स्वच्छ करतो.' },
          { label: 'संयुक्त कर्ते (आदरार्थी बहुवचन)', rule: 'वडील, शिक्षक यांसारख्या आदरार्थी नामांसाठी क्रियापद अनेकवचनी असते.', example: 'गुरुजी वर्गात आले (आला नव्हे).' },
        ],
        exercises: [
          {
            id: 'sva-mr-1',
            question: 'व्याकरणदृष्ट्या अचूक वाक्य निवडा:',
            options: ['मुख्याध्यापक सभेत भाषण दिला.', 'मुख्याध्यापकांनी सभेत सुंदर भाषण दिले.', 'मुख्याध्यापक भाषण देतोत.', 'मुख्याध्यापक सभेत भाषण दिल्या.'],
            correctIndex: 1,
            explanation: 'आदरार्थी कर्ता ("मुख्याध्यापकांनी") व नपुंसकलिंगी कर्म ("भाषण") यांनुसार "दिले" हे अचूक रूप येते.',
          },
          {
            id: 'sva-mr-2',
            question: '"सर्व विद्यार्थी शांतपणे _____" — योग्य क्रियापद भरा.',
            options: ['ऐकत होता', 'ऐकत होते', 'ऐकत होतीस', 'ऐकतो'],
            correctIndex: 1,
            explanation: '"सर्व विद्यार्थी" हे अनेकवचनी नाम असल्यामुळे "ऐकत होते" हे बहुवचनी रूप योग्य आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'कर्ता–क्रिया अन्विति (लिंग, वचन और पुरुष का सामंजस्य)',
        summary: 'वाक्य में कर्ता के लिंग, वचन व पुरुष के अनुसार क्रिया का रूप निर्धारित होता है (यदि कर्ता के साथ "ने" न लगा हो).',
        rules: [
          { label: 'विभक्ति रहित कर्ता', rule: 'जब कर्ता बिना किसी परसर्ग (ने/को) के हो, तो क्रिया सीधे कर्ता के लिंग-वचन से चलती है.', example: 'लड़की किताब पढ़ती है. / लड़के मैदान में खेलते हैं.' },
          { label: 'आदरार्थक बहुवचन', rule: 'एकवचन आदरणीय व्यक्ति (पिताजी, गुरुजी, माताजी) के लिए क्रिया बहुवचन होती है.', example: 'प्रधानमंत्री आज भाषण देंगे.' },
          { label: '"ने" परसर्ग का विशेष नियम', rule: 'भूतकाल में कर्ता के साथ "ने" लगने पर क्रिया कर्म के लिंग-वचन के अनुसार बदलती है.', example: 'राम ने रोटी (स्त्री.) खाई. / राम ने आम (पु.) खाया.' },
        ],
        exercises: [
          {
            id: 'sva-hi-1',
            question: 'शुद्ध वाक्य चुनिए ("ने" के साथ कर्म के अनुसार क्रिया):',
            options: ['सीता ने एक सुंदर पत्र लिखी।', 'सीता ने एक सुंदर पत्र लिखा।', 'सीता ने एक सुंदर पत्र लिखें।', 'सीता ने पत्र लिखती है।'],
            correctIndex: 1,
            explanation: 'कर्ता के साथ "ने" लगा है और कर्म "पत्र" पुल्लिंग एकवचन है, इसलिए क्रिया "लिखा" होगी.',
          },
          {
            id: 'sva-hi-2',
            question: 'आदरार्थक वाक्य पूरा करें: "अध्यापक जी कक्षा में _____"।',
            options: ['पढ़ा रहा है', 'पढ़ा रहे हैं', 'पढ़ा रही हो', 'पढ़ता था'],
            correctIndex: 1,
            explanation: 'आदर प्रकट करने के लिए बहुवचन क्रिया "पढ़ा रहे हैं" का प्रयोग होता है.',
          },
        ],
      },
    },
  },
  {
    id: 'active_passive_voice',
    order: 7,
    title: 'Active & Passive Voice',
    marathiTitle: 'प्रयोग (कर्तरी, कर्मणी व भावे)',
    hindiTitle: 'वाच्य (कर्तृवाच्य, कर्मवाच्य, भाववाच्य)',
    content: {
      english: {
        topicHeading: 'Active Voice vs Passive Voice Transformation',
        summary: 'Active emphasises the DOER (Subject performs action); Passive emphasises the RECEIVER (Object becomes grammatical Subject + be + V3).',
        rules: [
          { label: 'Core Conversion Formula', rule: 'Object becomes Subject + suitable helping verb (is/was/has been/will be) + Past Participle (V3) + by + Agent.', example: 'Active: Aryabhatta discovered zero. → Passive: Zero was discovered by Aryabhatta.' },
          { label: 'Continuous Tense ("being")', rule: 'Active is/was + V-ing → Passive is/was + being + V3.', example: 'Students are planting saplings → Saplings are being planted by students.' },
          { label: 'Imperative Sentences', rule: 'Start with "Let + Object + be + V3".', example: 'Keep the classroom clean → Let the classroom be kept clean.' },
        ],
        exercises: [
          {
            id: 'voice-en-1',
            question: 'Convert to Passive Voice: "The scientist wrote a detailed report."',
            options: ['A detailed report is written by the scientist.', 'A detailed report was written by the scientist.', 'A detailed report has written by the scientist.', 'The scientist was written a report.'],
            correctIndex: 1,
            explanation: 'Simple Past ("wrote") changes to "was/were + V3" → "was written".',
          },
          {
            id: 'voice-en-2',
            question: 'Convert to Active Voice: "Solar energy is used by many villages."',
            options: ['Many villages used solar energy.', 'Many villages are using solar energy.', 'Many villages use solar energy.', 'Solar energy uses many villages.'],
            correctIndex: 2,
            explanation: '"is used" is Simple Present Passive, so Active Voice uses Simple Present "use".',
          },
        ],
      },
      marathi: {
        topicHeading: 'मराठी प्रयोग (कर्तरी, कर्मणी व भावे प्रयोग)',
        summary: 'वाक्यातील कर्ता, कर्म आणि क्रियापद यांच्या परस्पर संबंधास "प्रयोग" म्हणतात.',
        rules: [
          { label: 'कर्तरी प्रयोग', rule: 'क्रियापदाचे रूप कर्त्याच्या लिंग-वचनाप्रमाणे बदलते; कर्त्यास सहसा प्रत्यय नसतो.', example: 'मुलगी आंबा खाते. (कर्ता बदलल्यास: मुलगा आंबा खातो).' },
          { label: 'कर्मणी प्रयोग', rule: 'क्रियापद कर्माच्या लिंग-वचनाप्रमाणे बदलते; कर्त्यास तृतीयेचा प्रत्यय (ने/नी) असतो.', example: 'रामाने आंबा खाल्ला. / रामाने चिंच खाल्ली.' },
          { label: 'भावे प्रयोग', rule: 'कर्ता व कर्म दोन्हींना प्रत्यय असल्यास क्रियापद स्वतंत्र (तृतीयपुरुषी, नपुंसकलिंगी, एकवचनी) राहते.', example: 'पोलिसांनी चोरास पकडले.' },
        ],
        exercises: [
          {
            id: 'voice-mr-1',
            question: '"शिक्षकांनी विद्यार्थ्यांना शिकवले" — प्रयोग ओळखा.',
            options: ['सकर्मक कर्तरी प्रयोग', 'कर्मणी प्रयोग', 'सकर्मक भावे प्रयोग', 'अकर्मक कर्तरी'],
            correctIndex: 2,
            explanation: 'येथे कर्ता ("शिक्षकांनी") व कर्म ("विद्यार्थ्यांना") दोघांनाही विभक्ती प्रत्यय असून क्रियापद "शिकवले" स्थिर आहे, म्हणून सकर्मक भावे प्रयोग आहे.',
          },
          {
            id: 'voice-mr-2',
            question: '"सलीमने सुंदर कविता गायली" — हा कोणता प्रयोग आहे?',
            options: ['कर्तरी प्रयोग', 'कर्मणी प्रयोग', 'भावे प्रयोग', 'समापन कर्मणी'],
            correctIndex: 1,
            explanation: 'क्रियापद ("गायली") हे "कविता" या स्त्रीलिंगी कर्माच्या लिंग-वचनाप्रमाणे बदलले आहे, म्हणून कर्मणी प्रयोग आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'वाच्य के भेद (कर्तृवाच्य, कर्मवाच्य एवं भाववाच्य)',
        summary: 'क्रिया के जिस रूप से यह ज्ञात हो कि वाक्य में कर्ता, कर्म या भाव में से किसकी प्रधानता है, उसे वाच्य कहते हैं.',
        rules: [
          { label: 'कर्तृवाच्य', rule: 'कर्ता की प्रधानता; क्रिया कर्ता के लिंग-वचन के अनुसार.', example: 'बच्चे पतंग उड़ाते हैं.' },
          { label: 'कर्मवाच्य', rule: 'केवल सकर्मक क्रिया में संभव; "के द्वारा / से" के साथ कर्म की प्रधानता.', example: 'बच्चों द्वारा पतंग उड़ाई जाती है.' },
          { label: 'भाववाच्य', rule: 'प्रायः अकर्मक क्रिया व असमर्थता भाव ("मुझसे चला नहीं जाता"), क्रिया सदैव पुल्लिंग एकवचन अन्य पुरुष.', example: 'दादाजी से अब तेज़ चला नहीं जाता.' },
        ],
        exercises: [
          {
            id: 'voice-hi-1',
            question: '"पक्षी आकाश में उड़ते हैं" — इसका भाववाच्य रूप कौन-सा होगा?',
            options: ['पक्षी से आकाश में उड़ा जाता है।', 'पक्षियों से आकाश में उड़ा जाता है।', 'आकाश पक्षी द्वारा उड़ा जाता है।', 'पक्षी ने आकाश में उड़ना शुरू किया।'],
            correctIndex: 1,
            explanation: 'भाववाच्य में कर्ता के साथ "से" और क्रिया एकवचन पुल्लिंग ("उड़ा जाता है") में रहती है.',
          },
          {
            id: 'voice-hi-2',
            question: '"कवि द्वारा सुंदर कविता लिखी गई" — यह कौन-सा वाच्य है?',
            options: ['कर्तृवाच्य', 'कर्मवाच्य', 'भाववाच्य', 'मिश्र वाक्य'],
            correctIndex: 1,
            explanation: '"द्वारा" के साथ सकर्मक क्रिया कर्म ("कविता") के अनुसार स्त्रीलिंग है, अतः कर्मवाच्य है.',
          },
        ],
      },
    },
  },
  {
    id: 'direct_indirect_speech',
    order: 8,
    title: 'Direct & Indirect Speech',
    marathiTitle: 'प्रत्यक्ष व अप्रत्यक्ष कथन',
    hindiTitle: 'प्रत्यक्ष एवं अप्रत्यक्ष कथन',
    content: {
      english: {
        topicHeading: 'Direct & Indirect (Reported) Speech Rules',
        summary: 'Report exact spoken words ("Direct") or convey the speaker’s message in past-shifted reported form ("Indirect").',
        rules: [
          { label: 'Reporting Verb & Tense Backshift', rule: 'When reporting verb is Past ("said"), Simple Present → Simple Past; Present Continuous → Past Continuous; will → would; can → could.', example: 'Asha said, "I am ready." → Asha said that she was ready.' },
          { label: 'Time & Place Markers', rule: 'now → then | today → that day | yesterday → the previous day | tomorrow → the next day | here → there.', example: 'He said, "I will return tomorrow." → He said that he would return the next day.' },
          { label: 'Universal Truth Exception', rule: 'Do NOT backshift universal scientific truths or habitual facts.', example: 'Teacher said, "The Earth revolves around the Sun." → Teacher said that the Earth revolves around the Sun.' },
        ],
        exercises: [
          {
            id: 'dis-en-1',
            question: 'Convert to Indirect Speech: Neha said, "I have completed my project today."',
            options: ['Neha said that she completed her project today.', 'Neha said that she had completed her project that day.', 'Neha says that she had completed her project that day.', 'Neha said that I had completed my project yesterday.'],
            correctIndex: 1,
            explanation: '"have completed" shifts to Past Perfect ("had completed"), "I/my" to "she/her", and "today" to "that day".',
          },
          {
            id: 'dis-en-2',
            question: 'Convert question: The librarian asked, "Where is the atlas?"',
            options: ['The librarian asked where was the atlas.', 'The librarian asked that where the atlas was.', 'The librarian asked where the atlas was.', 'The librarian told where is the atlas.'],
            correctIndex: 2,
            explanation: 'Reported wh-questions drop "that" and use normal statement word order (Subject + Verb: "the atlas was").',
          },
        ],
      },
      marathi: {
        topicHeading: 'प्रत्यक्ष कथन व अप्रत्यक्ष कथन रूपांतरण',
        summary: 'बोलणाऱ्याचे शब्द जसेच्या तसे अवतरण चिन्हात मांडणे म्हणजे प्रत्यक्ष कथन; त्यांचा सारांश "की" जोडून सांगणे म्हणजे अप्रत्यक्ष कथन.',
        rules: [
          { label: 'अवतरण चिन्हे काढणे व "की" जोडणे', rule: 'प्रत्यक्ष कथनातील एकेरी/दुहेरी अवतरण चिन्हे ("...") काढून मुख्य वाक्यानंतर "की" लावले जाते.', example: 'प्रत्यक्ष: आई म्हणाली, "अभ्यास पूर्ण कर." → अप्रत्यक्ष: आई म्हणाली की अभ्यास पूर्ण करावा.' },
          { label: 'सर्वनामांतील बदल', rule: 'प्रथम पुरुष (मी/आम्ही) हा बोलणाऱ्यानुसार तृतीय पुरुषात (तो/ती/ते) बदलतो.', example: 'राजू म्हणाला, "मी उद्या गावाला जाईन." → राजू म्हणाला की तो दुसऱ्या दिवशी गावाला जाईल.' },
          { label: 'कालदर्शक शब्दांचे बदल', rule: 'आज → त्या दिवशी | उद्या → दुसऱ्या दिवशी | येथे → तेथे.', example: 'शिक्षकांनी सांगितले की नियमित वाचन करावे.' },
        ],
        exercises: [
          {
            id: 'dis-mr-1',
            question: 'अप्रत्यक्ष कथन निवडा: समीर म्हणाला, "मी आज चित्र काढणार आहे."',
            options: ['समीर म्हणाला की मी आज चित्र काढणार आहे.', 'समीर म्हणाला की तो त्या दिवशी चित्र काढणार होता.', 'समीर म्हणतो की मी उद्या चित्र काढीन.', 'समीर म्हणाला "तो चित्र काढतो."'],
            correctIndex: 1,
            explanation: '"मी" चे "तो", "आज" चे "त्या दिवशी" व भूतकाळी निवेदनात "आहे" चे "होता" होते.',
          },
          {
            id: 'dis-mr-2',
            question: 'कोणत्या कथनात दुहेरी अवतरण चिन्ह ("...") वापरले जाते?',
            options: ['अप्रत्यक्ष कथन', 'प्रत्यक्ष कथन', 'केवल प्रयोगी कथन', 'आज्ञार्थी मिश्र वाक्य'],
            correctIndex: 1,
            explanation: 'बोलणाऱ्याचे नेमके शब्द जसेच्या तसे लिहिताना प्रत्यक्ष कथनात अवतरण चिन्ह वापरतात.',
          },
        ],
      },
      hindi: {
        topicHeading: 'प्रत्यक्ष कथन एवं अप्रत्यक्ष कथन के नियम',
        summary: 'वक्ता के कहे शब्दों को ज्यों-का-त्यों उद्धरण चिह्न ("...") में लिखना प्रत्यक्ष कथन है, और "कि" योजक से अपने शब्दों में बताना अप्रत्यक्ष कथन है.',
        rules: [
          { label: 'उद्धरण चिह्न हटाना और "कि" लगाना', rule: 'अल्पविराम और उद्धरण चिह्न ("...") हटाकर "कि" जोड़ दिया जाता है.', example: 'प्रत्यक्ष: गुरुजी ने कहा, "सदा सत्य बोलो।" → अप्रत्यक्ष: गुरुजी ने कहा कि सदा सत्य बोलना चाहिए।' },
          { label: 'सर्वनाम व समय परिवर्तन', rule: 'उत्तम पुरुष ("मैं/हम") वक्ता के अनुसार ("वह/वे") में तथा "आज/कल" क्रमशः "उस दिन/अगले दिन" में बदलते हैं.', example: 'मोहन ने कहा कि वह उस दिन विद्यालय जाएगा।' },
          { label: 'अटल सत्य का नियम', rule: 'यदि कथन सार्वभौमिक सत्य हो, तो काल में परिवर्तन नहीं किया जाता.', example: 'अध्यापक ने कहा कि पृथ्वी सूर्य की परिक्रमा करती है।' },
        ],
        exercises: [
          {
            id: 'dis-hi-1',
            question: 'अप्रत्यक्ष कथन में बदलें: अनीता ने कहा, "मैं आज नई किताब पढ़ रही हूँ।"',
            options: ['अनीता ने कहा कि मैं आज किताब पढ़ रही हूँ।', 'अनीता ने कहा कि वह उस दिन नई किताब पढ़ रही थी।', 'अनीता कहती है वह किताब पढ़ेगी।', 'अनीता ने कहा कि तुम किताब पढ़ो।'],
            correctIndex: 1,
            explanation: '"मैं" → "वह", "आज" → "उस दिन" तथा "रही हूँ" → "रही थी" में रूपांतरित होता है.',
          },
          {
            id: 'dis-hi-2',
            question: 'प्रत्यक्ष कथन में वक्ता की बात को किस चिह्न के भीतर रखा जाता है?',
            options: ['अर्धविराम', 'दोहरा उद्धरण चिह्न ("...")', 'विस्मयादिबोधक', 'कोष्ठक'],
            correctIndex: 1,
            explanation: 'किसी के मूल शब्दों को उद्धृत करने हेतु दोहरा उद्धरण चिह्न ("...") प्रयोग होता है.',
          },
        ],
      },
    },
  },
  {
    id: 'sentence_formation',
    order: 9,
    title: 'Sentence Formation',
    marathiTitle: 'वाक्यरचना व वाक्याचे प्रकार',
    hindiTitle: 'वाक्य रचना एवं वाक्य के भेद',
    content: {
      english: {
        topicHeading: 'Sentence Structure & 4 Kinds of Sentences',
        summary: 'Standard English follows Subject + Verb + Object (SVO) order and classifies sentences by structure (Simple, Compound, Complex) and function.',
        rules: [
          { label: 'Declarative, Interrogative, Imperative, Exclamatory', rule: 'Statement (.), Question (?), Command/Request (.), Strong Feeling (!).', example: 'What a clear diagram! (Exclamatory) | Always double-check units. (Imperative)' },
          { label: 'Simple vs Compound vs Complex', rule: 'Simple = 1 finite verb; Compound = 2 independent clauses (FANBOYS); Complex = Main clause + Subordinate clause.', example: 'When the bell rang (Subordinate), the students assembled quietly (Main) — Complex.' },
        ],
        exercises: [
          {
            id: 'sent-en-1',
            question: 'Identify sentence type: "Although it was chilly, they completed the morning run."',
            options: ['Simple Sentence', 'Compound Sentence', 'Complex Sentence', 'Imperative Sentence'],
            correctIndex: 2,
            explanation: 'It contains one subordinate clause ("Although it was chilly") and one main clause ("they completed..."), making it Complex.',
          },
          {
            id: 'sent-en-2',
            question: 'Choose a grammatically complete Declarative sentence:',
            options: ['Running quickly towards the gate.', 'Where did you place the compass box?', 'The science exhibition opens at ten o clock.', 'How colourful the rangoli looks!'],
            correctIndex: 2,
            explanation: 'Only option C is a complete statement ending in a full stop with both subject and finite verb.',
          },
        ],
      },
      marathi: {
        topicHeading: 'मराठी वाक्यरचना (SOV क्रम व केवल-मिश्र-संयुक्त प्रकार)',
        summary: 'मराठी वाक्याची नैसर्गिक मांडणी कर्ता + कर्म + क्रियापद (SOV) अशी असते. रचनेनुसार केवल, मिश्र व संयुक्त असे तीन प्रकार आहेत.',
        rules: [
          { label: 'अर्थानुसार वाक्यांचे प्रकार', rule: 'विधानार्थी, प्रश्नार्थी, उद्गारार्थी, आज्ञार्थी, होकारार्थी व नकारार्थी.', example: 'किती सुंदर निसर्ग आहे हा! (उद्गारार्थी)' },
          { label: 'रचनेनुसार केवल, मिश्र व संयुक्त', rule: 'केवल: एकच मुख्य क्रियापद | मिश्र: एक प्रधान + एक गौण वाक्य (जर-तर, जे-ते) | संयुक्त: दोन प्रधान वाक्ये (आणि, परंतु).', example: 'जे चकाकते ते सर्वच सोने नसते (मिश्र वाक्य).' },
        ],
        exercises: [
          {
            id: 'sent-mr-1',
            question: '"पाऊस आला आणि मोर नाचू लागला" — रचनेनुसार हा कोणता वाक्यप्रकार आहे?',
            options: ['केवल वाक्य', 'मिश्र वाक्य', 'संयुक्त वाक्य', 'उद्गारार्थी वाक्य'],
            correctIndex: 2,
            explanation: '"आणि" या प्रधानत्वसूचक अव्ययाने दोन स्वतंत्र वाक्ये जोडली असल्यामुळे हे संयुक्त वाक्य आहे.',
          },
          {
            id: 'sent-mr-2',
            question: '"रोज व्यायाम करा." — अर्थानुसार वाक्याचा प्रकार ओळखा.',
            options: ['प्रश्नार्थी', 'आज्ञार्थी', 'उद्गारार्थी', 'नकारार्थी'],
            correctIndex: 1,
            explanation: 'या वाक्यातून सल्ला किंवा आज्ञा व्यक्त होत असल्यामुळे ते आज्ञार्थी वाक्य आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'वाक्य रचना (अर्थ व रचना के आधार पर वाक्य भेद)',
        summary: 'हिन्दी में पदक्रम कर्ता + कर्म + क्रिया होता है. रचना के अनुसार सरल, संयुक्त व मिश्र तीन भेद होते हैं.',
        rules: [
          { label: 'रचना के आधार पर (३ भेद)', rule: 'सरल (एक उद्देश्य व एक विधेय), संयुक्त (दो स्वतंत्र उपवाक्य और/किंतु से जुड़े), मिश्र (एक प्रधान + एक आश्रित उपवाक्य).', example: 'परिश्रमी छात्र सफल होते हैं (सरल) | जो परिश्रम करते हैं वे सफल होते हैं (मिश्र).' },
          { label: 'अर्थ के आधार पर (८ भेद)', rule: 'विधानवाचक, निषेधवाचक, प्रश्नवाचक, विस्मयादिबोधक, आज्ञावाचक, इच्छावाचक, संदेहवाचक, संकेतवाचक.', example: 'आपकी यात्रा मंगलमय हो! (इच्छावाचक)' },
        ],
        exercises: [
          {
            id: 'sent-hi-1',
            question: '"अध्यापक ने कहा कि कल विद्यालय बंद रहेगा" — रचना के अनुसार कौन-सा वाक्य है?',
            options: ['सरल वाक्य', 'संयुक्त वाक्य', 'मिश्र वाक्य', 'आज्ञावाचक वाक्य'],
            correctIndex: 2,
            explanation: 'प्रधान उपवाक्य के साथ "कि" द्वारा आश्रित संज्ञा उपवाक्य जुड़ा है, अतः यह मिश्र वाक्य है.',
          },
          {
            id: 'sent-hi-2',
            question: '"वाह! कितना सुंदर दृश्य है" — अर्थ की दृष्टि से वाक्य पहचानें.',
            options: ['विधानवाचक', 'विस्मयादिबोधक', 'संदेहवाचक', 'निषेधवाचक'],
            correctIndex: 1,
            explanation: 'आश्चर्य/हर्ष का भाव और विस्मयादिबोधक चिह्न होने से यह विस्मयादिबोधक वाक्य है.',
          },
        ],
      },
    },
  },
  {
    id: 'punctuation',
    order: 10,
    title: 'Punctuation',
    marathiTitle: 'विरामचिन्हे',
    hindiTitle: 'विराम चिह्न',
    content: {
      english: {
        topicHeading: 'Essential English Punctuation Marks',
        summary: 'Punctuation marks clarify pauses, boundaries, possession, lists, and direct speech so meaning stays unambiguous.',
        rules: [
          { label: 'Full Stop (.), Comma (,) & Semicolon (;)', rule: 'Full stop ends statements; Comma separates list items/clauses; Semicolon links closely related independent clauses.', example: 'We packed notebooks, pens, rulers, and geometry sets.' },
          { label: 'Apostrophe (’)', rule: 'Shows possession (Riya’s book, girls’ hostel) or contractions (don’t = do not). Never use it in "its" for possession!', example: 'The dog wagged its tail. / It’s (It is) sunny today.' },
          { label: 'Quotation Marks (“ ”), Colon (:) & Hyphen (-)', rule: 'Quotation marks enclose spoken words; Colon introduces lists/explanations; Hyphen joins compound modifiers.', example: 'Well-prepared students always read questions twice.' },
        ],
        exercises: [
          {
            id: 'punc-en-1',
            question: 'Select the correctly punctuated sentence:',
            options: ['The bird cleaned it’s wings before flying.', 'Its raining heavily outside today.', 'The team celebrated its victory happily.', 'Whose going to bring the charts!'],
            correctIndex: 2,
            explanation: 'Possessive "its" takes NO apostrophe; "it’s" means "it is".',
          },
          {
            id: 'punc-en-2',
            question: 'Where does a Question Mark belong?',
            options: ['After an indirect question like "He asked where I lived"', 'At the end of "Could you pass the atlas"', 'After a direct command', 'In the middle of every noun'],
            correctIndex: 1,
            explanation: 'Direct questions require a question mark ("Could you pass the atlas?").',
          },
        ],
      },
      marathi: {
        topicHeading: 'मराठीतील मुख्य ९ विरामचिन्हे',
        summary: 'वाचताना कोठे किती वेळ थांबावे व वाक्याचा नेमका भाव काय आहे हे समजण्यासाठी विरामचिन्हांचा वापर होतो.',
        rules: [
          { label: 'पूर्णविराम (.), अर्धविराम (;), स्वल्पविराम (,)', rule: 'पूर्णविराम वाक्य पूर्ण झाल्यावर | अर्धविराम दोन छोटी वाक्ये जोडताना | स्वल्पविराम एकाच जातीचे अनेक शब्द लागोपाठ आल्यास.', example: 'आंबा, चिकू, पेरू व सफरचंद ही फळे आहेत.' },
          { label: 'प्रश्नचिन्ह (?) व उद्गारचिन्ह (!)', rule: 'प्रश्न विचारल्यावर प्रश्नचिन्ह; मनातील उत्कट भावना व्यक्त झाल्यावर उद्गारचिन्ह.', example: 'शाळा केव्हा भरणार? / बापरे! किती मोठा साप!' },
          { label: 'अवतरण चिन्हे (‘...’ / “...”) व अपूर्णविराम (:)', rule: 'पुढे तपशील देताना अपूर्णविराम (:); तोंडचे शब्द दाखवताना दुहेरी अवतरण व एखाद्या शब्दावर भर देण्यास एकेरी अवतरण.', example: 'वाचन कौशल्ये पुढीलप्रमाणे: स्पष्ट उच्चार, योग्य विराम व अचूक आकलन.' },
        ],
        exercises: [
          {
            id: 'punc-mr-1',
            question: 'एकाच जातीचे अनेक शब्द लागोपाठ येतात तेव्हा कोणते विरामचिन्ह वापरतात?',
            options: ['अर्धविराम (;)', 'स्वल्पविराम (,)', 'अपूर्णविराम (:)', 'उद्गारचिन्ह (!)'],
            correctIndex: 1,
            explanation: 'यादीतील एकाच जातीचे शब्द अलग दाखवण्यासाठी स्वल्पविराम (,) देतात.',
          },
          {
            id: 'punc-mr-2',
            question: '"अरेरे! त्याचे नुकसान झाले" — येथे "अरेरे" नंतर कोणते चिन्ह येईल?',
            options: ['स्वल्पविराम', 'पूर्णविराम', 'उद्गारचिन्ह (!)', 'प्रश्नचिन्ह (?)'],
            correctIndex: 2,
            explanation: 'दुःख किंवा शोक व्यक्त करणाऱ्या केवलप्रयोगी अव्ययानंतर उद्गारचिन्ह (!) देतात.',
          },
        ],
      },
      hindi: {
        topicHeading: 'हिन्दी व्याकरण के प्रमुख विराम चिह्न',
        summary: 'लेखन में ठहराव और भाव-स्पष्टता लाने के लिए पूर्ण विराम (।), अल्पविराम (,), योजक (-), प्रश्नवाचक (?) आदि का उपयोग होता है.',
        rules: [
          { label: 'पूर्ण विराम (।) व अल्पविराम (,)', rule: 'हिन्दी में वाक्य समाप्ति पर खड़ी पाई "।" लगाई जाती है (अंग्रेजी के बिंदु "." की जगह); थोड़ी देर रुकने पर अल्पविराम (,).', example: 'हमने विज्ञान, गणित और हिन्दी का अभ्यास किया।' },
          { label: 'योजक (-) व लाघव चिह्न (०)', rule: 'द्वंद्व समास व युग्म शब्दों में योजक चिह्न (माता-पिता, धीरे-धीरे); संक्षिप्त रूप के लिए लाघव चिह्न (डॉ०, पं०).', example: 'रात-दिन मेहनत करने से सफलता मिलती है।' },
          { label: 'उद्धरण ("...") व विवरण (:-)', rule: 'कथन के लिए दोहरा उद्धरण तथा आगे किसी विषय की सूची देने के लिए विवरण चिह्न (:-).', example: 'पर्यावरण संरक्षण के मुख्य उपाय:- वृक्षारोपण, जल संचयन।' },
        ],
        exercises: [
          {
            id: 'punc-hi-1',
            question: 'हिन्दी वाक्य के अंत में प्रश्न न होने पर किस चिह्न का प्रयोग किया जाता है?',
            options: ['अंग्रेजी डॉट (.)', 'पूर्ण विराम (।)', 'अर्धविराम (;)', 'लाघव चिह्न (०)'],
            correctIndex: 1,
            explanation: 'देवनागरी हिन्दी में साधारण वाक्य के अंत में सदैव खड़ी पाई पूर्ण विराम (।) लगता है.',
          },
          {
            id: 'punc-hi-2',
            question: '"सुख-दुःख" शब्दों के बीच लगा (-) चिह्न क्या कहलाता है?',
            options: ['निर्देशक चिह्न', 'योजक चिह्न', 'विवरण चिह्न', 'कोष्ठक'],
            correctIndex: 1,
            explanation: 'विपरीतार्थक या युग्म शब्दों को जोड़ने वाले छोटे डैश को योजक चिह्न कहते हैं.',
          },
        ],
      },
    },
  },
  {
    id: 'vocabulary',
    order: 11,
    title: 'Vocabulary',
    marathiTitle: 'शब्दसंग्रह, वाक्प्रचार व म्हणी',
    hindiTitle: 'शब्द-भंडार, मुहावरे व वाक्यांश',
    content: {
      english: {
        topicHeading: 'Prefixes, Suffixes, One-Word Substitutes & Idioms',
        summary: 'Grow precision in reading and writing using root words, affixes (un-, re-, -less, -ful), one-word substitutes, and standard idioms.',
        rules: [
          { label: 'Prefixes & Suffixes', rule: 'Prefix modifies meaning at start (unhappy, incorrect, rewrite); Suffix changes part of speech at end (careful, kindness).', example: 'help → helpful (adj) → helpfully (adv) → helpless (adj).' },
          { label: 'One-Word Substitutions', rule: 'Concise terms replacing longer phrases in essays & comprehensions.', example: 'Biography = life story written by another | Manuscript = handwritten document |Herbivore = plant-eating animal.' },
          { label: 'Common Academic Idioms', rule: 'A blessing in disguise, once in a blue moon, burn the midnight oil (study late), hit the nail on the head.', example: 'She burned the midnight oil before the board exam and scored well.' },
        ],
        exercises: [
          {
            id: 'voc-en-1',
            question: 'One-word substitution for "a list of books on a specific subject kept in a library":',
            options: ['Biography', 'Catalogue', 'Autobiography', 'Encyclopaedia'],
            correctIndex: 1,
            explanation: 'A Catalogue is a systematic descriptive list of books or items.',
          },
          {
            id: 'voc-en-2',
            question: 'What does the idiom "to hit the nail on the head" mean?',
            options: ['To damage furniture', 'To say or diagnose the exact right point', 'To postpone an assignment', 'To argue loudly'],
            correctIndex: 1,
            explanation: 'It means identifying or expressing the exact truth clearly.',
          },
        ],
      },
      marathi: {
        topicHeading: 'शब्दसमूहाबद्दल एक शब्द व मराठी वाक्प्रचार',
        summary: 'योग्य वेळी मोजक्या व अर्थपूर्ण शब्दांची निवड केल्यास निबंध, पत्र व उत्तरे अधिक प्रभावी होतात.',
        rules: [
          { label: 'शब्दसमूहाबद्दल एक शब्द', rule: 'मोठे वाक्य एका अर्थपूर्ण शब्दात व्यक्त करणे.', example: 'केलेले उपकार जाणणारा = कृतज्ञ | केलेले उपकार विसरणारा = कृतघ्न | दररोज प्रसिद्ध होणारे = दैनिक.' },
          { label: 'निवडक वाक्प्रचार व अर्थ', rule: 'कंबर कसणे = निश्चय करणे | आनंदाने गगनात न मावणे = खूप आनंद होणे | डोळ्यात तेल घालून राहणे = अत्यंत सावध राहणे.', example: 'परीक्षेत यश मिळवण्यासाठी विद्यार्थ्यांनी कंबर कसली.' },
          { label: 'शुद्ध शब्दलेखन टीप', rule: 'ई, ऊ, अनुस्वार व जोडाक्षरे यांची शुद्ध मांडणी लक्षात ठेवा.', example: 'आशीर्वाद (योग्य), आशिर्वाद (अयोग्य); पारितोषिक (योग्य).' },
        ],
        exercises: [
          {
            id: 'voc-mr-1',
            question: '"देवावर विश्वास नसणारा" — या शब्दसमूहाबद्दल अचूक एक शब्द कोणता?',
            options: ['आस्तिक', 'नास्तिक', 'कृतज्ञ', 'विद्वान'],
            correctIndex: 1,
            explanation: 'देवावर विश्वास ठेवणारा "आस्तिक" व विश्वास न ठेवणारा "नास्तिक" असतो.',
          },
          {
            id: 'voc-mr-2',
            question: '"पायाखालील जमीन सरकणे" या वाक्प्रचाराचा योग्य अर्थ ओळखा:',
            options: ['भूकंप होणे', 'अत्यंत घाबरणे / धक्का बसणे', 'गावी निघून जाणे', 'आनंदित होणे'],
            correctIndex: 1,
            explanation: 'अपेक्षित नसलेली गंभीर घटना कळताच तीव्र धक्का बसणे किंवा घाबरणे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'अनेक शब्दों के लिए एक शब्द, उपसर्ग-प्रत्यय व मुहावरे',
        summary: 'उपसर्ग, प्रत्यय, वाक्यांशों के लिए एक शब्द और सटीक मुहावरों के प्रयोग से भाषा प्रभावशाली बनती है.',
        rules: [
          { label: 'वाक्यांश के लिए एक शब्द', rule: 'कम शब्दों में सटीक भाव प्रकट करना.', example: 'जो दिखाई न दे = अदृश्य | जिसे जीता न जा सके = अजेय | वर्ष में एक बार होने वाला = वार्षिक.' },
          { label: 'उपसर्ग व प्रत्यय', rule: 'शब्द के आरंभ में जुड़ने वाले शब्दांश उपसर्ग (अ + धर्म = अधर्म) व अंत में जुड़ने वाले प्रत्यय (समाज + इक = सामाजिक).', example: 'विज्ञान में "वि" उपसर्ग तथा "इक" जोड़कर "वैज्ञानिक" बनता है.' },
          { label: 'प्रमुख मुहावरे', rule: 'ईद का चाँद होना (बहुत दिनों बाद मिलना) | दाँतों तले उँगली दबाना (आश्चर्यचकित होना) | आँखों का तारा (अत्यंत प्रिय).', example: 'अभिनव अपनी माता-पिता की आँखों का तारा है.' },
        ],
        exercises: [
          {
            id: 'voc-hi-1',
            question: '"जो सब कुछ जानता हो" — इसके लिए एक शब्द क्या होगा?',
            options: ['अल्पज्ञ', 'सर्वज्ञ', 'अज्ञ', 'विद्वान'],
            correctIndex: 1,
            explanation: 'सब कुछ जानने वाला "सर्वज्ञ" और कम जानने वाला "अल्पज्ञ" कहलाता है.',
          },
          {
            id: 'voc-hi-2',
            question: '"नौ दो ग्यारह होना" मुहावरे का सही अर्थ चुनें:',
            options: ['गणित जोड़ना', 'गायब या भाग जाना', 'बहुत परिश्रम करना', 'मित्रता करना'],
            correctIndex: 1,
            explanation: 'अचानक चुपचाप भाग जाना या गायब हो जाना.',
          },
        ],
      },
    },
  },
  {
    id: 'synonyms_antonyms',
    order: 12,
    title: 'Synonyms & Antonyms',
    marathiTitle: 'समानार्थी व विरुद्धार्थी शब्द',
    hindiTitle: 'पर्यायवाची एवं विलोम शब्द',
    content: {
      english: {
        topicHeading: 'Synonyms (Same Meaning) & Antonyms (Opposite Meaning)',
        summary: 'Synonyms avoid repetition in writing while antonyms express contrast clearly.',
        rules: [
          { label: 'High-Frequency Synonyms', rule: 'Diligent = hardworking | Ancient = archaic | Fragile = delicate | Tranquil = peaceful | Abundant = plentiful.', example: 'The calm (tranquil) lake reflected the morning sky.' },
          { label: 'High-Frequency Antonyms', rule: 'Optimistic × Pessimistic | Generous × Stingy | Brave × Timid | Permanent × Temporary | Victory × Defeat.', example: 'Stay optimistic even when facing a difficult chapter.' },
        ],
        exercises: [
          {
            id: 'syn-en-1',
            question: 'Choose the closest SYNONYM of "Benevolent":',
            options: ['Cruel', 'Kind-hearted', 'Angry', 'Selfish'],
            correctIndex: 1,
            explanation: '"Benevolent" means well-meaning and kind-hearted.',
          },
          {
            id: 'syn-en-2',
            question: 'Choose the exact ANTONYM of "Scarce":',
            options: ['Rare', 'Limited', 'Abundant', 'Tiny'],
            correctIndex: 2,
            explanation: '"Scarce" means very little/insufficient; its opposite is "Abundant" (plentiful).',
          },
        ],
      },
      marathi: {
        topicHeading: 'मराठी समानार्थी (=) व विरुद्धार्थी (×) शब्दसंग्रह',
        summary: 'अर्थ एकच असणारे शब्द समानार्थी आणि उलट अर्थ असणारे शब्द विरुद्धार्थी असतात.',
        rules: [
          { label: 'निवडक समानार्थी शब्द (=)', rule: 'सूर्य = रवी, भास्कर, आदित्य | चंद्र = शशी, सोम, इंदू | पाणी = जल, नीर, उदक | पर्वत = डोंगर, गिरी, अचल | वारा = पवन, वायू, समीर.', example: 'नदी = सरिता, तटिनी; जमीन = धरती, वसुंधरा, भू.' },
          { label: 'निवडक विरुद्धार्थी शब्द (×)', rule: 'आशा × निराशा | प्राचीन × अर्वाचीन | कृतज्ञ × कृतघ्न | सद्गुण × दुर्गुण | साक्षर × निरक्षर | स्तुती × निंदा.', example: 'चांगल्या पुस्तकांमुळे अज्ञान (× ज्ञान) दूर होते.' },
        ],
        exercises: [
          {
            id: 'syn-mr-1',
            question: '"प्राचीन" या शब्दाचा योग्य विरुद्धार्थी शब्द कोणता?',
            options: ['जुना', 'अर्वाचीन (आधुनिक)', 'पौराणिक', 'कठीण'],
            correctIndex: 1,
            explanation: '"प्राचीन" (जुना काळ) चा विरुद्धार्थी शब्द "अर्वाचीन" (नवा/आधुनिक) असतो.',
          },
          {
            id: 'syn-mr-2',
            question: 'खालीलपैकी "वारा" या शब्दाचा समानार्थी नसलेला शब्द कोणता?',
            options: ['पवन', 'समीर', 'वायूसुत / वायू', 'अनल'],
            correctIndex: 3,
            explanation: '"अनल" म्हणजे अग्नी (आग), तर पवन, समीर, वायू हे वाऱ्याचे समानार्थी शब्द आहेत.',
          },
        ],
      },
      hindi: {
        topicHeading: 'पर्यायवाची (समानार्थी) एवं विलोम (विपरीतार्थक) शब्द',
        summary: 'समान अर्थ देने वाले शब्द पर्यायवाची तथा ठीक उल्टा अर्थ देने वाले शब्द विलोम कहलाते हैं.',
        rules: [
          { label: 'प्रमुख पर्यायवाची शब्द', rule: 'कमल = पंकज, नीरज, जलज | बादल = मेघ, जलद, नीरद | सूर्य = दिनकर, दिवाकर, भास्कर | पृथ्वी = धरा, वसुधा, भूमि | घर = गृह, आलय, सदन.', example: 'पानी (जल, नीर) में "ज" जोड़ने पर कमल व "द" जोड़ने पर बादल के पर्याय बनते हैं!' },
          { label: 'प्रमुख विलोम शब्द', rule: 'आस्तिक × नास्तिक | उदय × अस्त | अनुराग × विराग | आदान × प्रदान | साक्षर × निरक्षर | सजीव × निर्जीव | सार्थक × निरर्थक.', example: 'हमें सदा सार्थक संवाद करना चाहिए.' },
        ],
        exercises: [
          {
            id: 'syn-hi-1',
            question: '"उत्थान" शब्द का सटीक विलोम शब्द चुनिए:',
            options: ['उन्नति', 'पतन', 'प्रगति', 'ऊँचाई'],
            correctIndex: 1,
            explanation: '"उत्थान" (ऊपर उठना) का विलोम "पतन" (नीचे गिरना) होता है.',
          },
          {
            id: 'syn-hi-2',
            question: 'निम्न में से कौन-सा शब्द "पृथ्वी" का पर्यायवाची नहीं है?',
            options: ['वसुधा', 'धरा', 'मही', 'गगन'],
            correctIndex: 3,
            explanation: '"गगन" आकाश का पर्यायवाची है, जबकि वसुधा, धरा और मही पृथ्वी के पर्याय हैं.',
          },
        ],
      },
    },
  },
  {
    id: 'homophones',
    order: 13,
    title: 'Homophones',
    marathiTitle: 'समध्वनी / उच्चारसमान भिन्नार्थक शब्द',
    hindiTitle: 'श्रुतिसम भिन्नार्थक शब्द',
    content: {
      english: {
        topicHeading: 'Commonly Confused Homophones (Sound Alike, Different Meaning/Spelling)',
        summary: 'Words that sound identical when spoken aloud but carry distinct spellings and meanings.',
        rules: [
          { label: 'Principal vs Principle', rule: 'Principal = school head or main sum | Principle = fundamental moral rule or scientific law.', example: 'Our school Principal explained Archimedes’ Principle.' },
          { label: 'Stationary vs Stationery', rule: 'Stationary = not moving (a = at rest) | Stationery = pens, paper, notebooks (e = envelope).', example: 'The stationary bus stopped outside the stationery shop.' },
          { label: 'Accept/Except & Their/There/They’re', rule: 'Accept = receive | Except = excluding | Their = possessive | There = place | They’re = they are.', example: 'All students except one brought their notebooks there.' },
        ],
        exercises: [
          {
            id: 'hom-en-1',
            question: 'Fill in the blank: "Please buy two notebooks from the _____ shop."',
            options: ['stationary', 'stationery', 'stational', 'stationed'],
            correctIndex: 1,
            explanation: 'Paper, pens, and office/school supplies are spelled "stationery" (with -ery).',
          },
          {
            id: 'hom-en-2',
            question: 'Fill in the blank: "Everyone agreed to the plan _____ Kabir, who suggested a better route."',
            options: ['accept', 'except', 'expect', 'aspect'],
            correctIndex: 1,
            explanation: '"Except" means excluding / apart from.',
          },
        ],
      },
      marathi: {
        topicHeading: 'समध्वनी व हृस्व-दीर्घ भिन्नार्थक शब्द',
        summary: 'उच्चाराने सारखे पण हृस्व-दीर्घ स्वर किंवा लहान लेखनभेदाने वेगळा अर्थ देणारे मराठी शब्द.',
        rules: [
          { label: 'दिन × दीन  |  रवि × रवी', rule: 'दिन (हृस्व) = दिवस × दीन (दीर्घ) = गरीब | पाणी (दीर्घ) = जल × पाणि (हृस्व) = हात.', example: 'प्रजासत्ताक दिन (दिवस) उत्साहाने साजरा झाला. | दीन (गरीब) लोकांना मदत करा.' },
          { label: 'सुत × सूत  |  कुल × कूल', rule: 'सुत = मुलगा × सूत = धागा | कुल = वंश/एकूण × कूल = नदीकाठ किंवा थंड | नाव = नौका / नाम.', example: 'कापसापासून सूत कातले जाते.' },
        ],
        exercises: [
          {
            id: 'hom-mr-1',
            question: '"पाणिग्रहण" या शब्दात "पाणि" चा योग्य अर्थ कोणता?',
            options: ['पिण्याचे पाणी', 'हात (कर)', 'नदीचा किनारा', 'दिवस'],
            correctIndex: 1,
            explanation: 'हृस्व "पाणि" म्हणजे हात, तर दीर्घ "पाणी" म्हणजे जल.',
          },
          {
            id: 'hom-mr-2',
            question: 'योग्य अर्थजोडी ओळखा: "सुर — सूर"',
            options: ['सुर = देव, सूर = संगीत/आवाज', 'सुर = नदी, सूर = पर्वत', 'सुर = धागा, सूर = दिवस', 'दोन्हींचा अर्थ एकच'],
            correctIndex: 0,
            explanation: 'हृस्व "सुर" म्हणजे देव (अमर) आणि दीर्घ "सूर" म्हणजे संगीताचा स्वर.',
          },
        ],
      },
      hindi: {
        topicHeading: 'श्रुतिसम भिन्नार्थक शब्द (सुनने में समान, अर्थ भिन्न)',
        summary: 'वे शब्द जो सुनने व पढ़ने में लगभग समान लगते हैं परंतु मात्रा या वर्तनी के सूक्ष्म अंतर से भिन्न अर्थ देते हैं.',
        rules: [
          { label: 'अनल × अनिल  |  दिन × दीन', rule: 'अनल = आग × अनिल = हवा/पवन | दिन = दिवस × दीन = गरीब/दुखी.', example: 'तेज़ अनिल (हवा) से जंगल का अनल (आग) फैल गया.' },
          { label: 'कुल × कूल  |  अंश × अंस', rule: 'कुल = संपूर्ण / वंश × कूल = किनारा (तट) | अंश = हिस्सा (भाग) × अंस = कंधा | गृह = घर × ग्रह = आकाशीय पिंड.', example: 'नदी के कूल (किनारे) पर कुल (सब) पांच वृक्ष हैं.' },
        ],
        exercises: [
          {
            id: 'hom-hi-1',
            question: '"अंबुज — अंबुद" श्रुतिसम शब्द-युग्म का सही अर्थ भेद चुनें:',
            options: ['कमल — बादल', 'बादल — समुद्र', 'सूरज — चाँद', 'पानी — आग'],
            correctIndex: 0,
            explanation: '"ज" (जन्म लेने वाला) → अंबुज = कमल; "द" (देने वाला) → अंबुद = बादल.',
          },
          {
            id: 'hom-hi-2',
            question: 'रिक्त स्थान में उचित शब्द चुनें: "पृथ्वी एक _____ है, और मेरा _____ सुंदर है।"',
            options: ['गृह — ग्रह', 'ग्रह — गृह', 'कुल — कूल', 'अनल — अनिल'],
            correctIndex: 1,
            explanation: '"ग्रह" का अर्थ आकाशीय पिंड (Planet) और "गृह" का अर्थ घर (Home) होता है.',
          },
        ],
      },
    },
  },
  {
    id: 'nouns_pronouns_verbs_adjectives',
    order: 14,
    title: 'Nouns, Pronouns, Verbs & Adjectives',
    marathiTitle: 'नाम, सर्वनाम, विशेषण व क्रियापद (सविस्तर)',
    hindiTitle: 'संज्ञा, सर्वनाम, विशेषण एवं क्रिया (विस्तार से)',
    content: {
      english: {
        topicHeading: 'Deep Dive: Nouns, Pronouns, Verbs & Adjectives',
        summary: 'Master the four foundational content word classes—their subtypes, forms, and agreement across Classes 1–10.',
        rules: [
          {
            label: 'Types of Nouns (Proper, Common, Collective, Abstract, Material)',
            rule: 'Proper names specific entities (Pune, Ganga); Common names general items (city, river); Collective names groups (flock, team); Abstract names qualities/ideas (honesty, bravery); Material names substances (gold, cotton).',
            example: 'A jury (Collective) praised Riya (Proper) for her honesty (Abstract).',
          },
          {
            label: 'Pronouns (Personal, Possessive, Reflexive, Relative, Demonstrative)',
            rule: 'Subject pronouns (I, we, he, she, they), Object pronouns (me, us, him, her, them), Reflexive (myself, themselves), Relative (who, which, that).',
            example: 'The boy who (Relative) solved the puzzle thanked her (Object) himself (Reflexive).',
          },
          {
            label: 'Verbs (Main vs Auxiliary, Transitive vs Intransitive) & Adjectives (Quality, Quantity, Number)',
            rule: 'Transitive verbs take a direct object ("She kicked the ball"); Intransitive verbs do not ("The baby slept"). Adjectives describe quality (brave), quantity (some water), or number (five books).',
            example: 'Three (Adj of Number) diligent (Adj of Quality) students wrote (Transitive Verb) essays.',
          },
        ],
        exercises: [
          {
            id: 'npva-en-1',
            question: 'Identify the Abstract Noun and Transitive Verb in: "Wisdom guides every leader."',
            options: [
              'Abstract Noun: leader | Transitive Verb: guides',
              'Abstract Noun: Wisdom | Transitive Verb: guides',
              'Abstract Noun: every | Transitive Verb: leader',
              'Abstract Noun: Wisdom | Intransitive Verb: every',
            ],
            correctIndex: 1,
            explanation: '"Wisdom" names an intangible quality (Abstract Noun), and "guides" acts on the direct object "every leader" (Transitive Verb).',
          },
          {
            id: 'npva-en-2',
            question: 'Which sentence uses a Relative Pronoun and an Adjective of Quality correctly?',
            options: [
              'This is the honest student which won the prize.',
              'This is the honest student who won the prize.',
              'Him is the honest student whom won.',
              'Themselves won the honest prize.',
            ],
            correctIndex: 1,
            explanation: '"honest" is an Adjective of Quality and "who" is the Relative Pronoun used for persons.',
          },
        ],
      },
      marathi: {
        topicHeading: 'नाम, सर्वनाम, विशेषण व क्रियापद (सविस्तर प्रकार व उदाहरणे)',
        summary: 'वाक्याचा कणा असणाऱ्या चारही सव्यय (विकारी) शब्दजातींचे उपप्रकार व ओळखण्याची अचूक पद्धत.',
        rules: [
          {
            label: 'नामाचे मुख्य ३ प्रकार (सामान्यनाम, विशेषनाम, भाववाचक नाम)',
            rule: 'सामान्यनाम एकाच जातीच्या सर्व वस्तूंना (मुलगा, नदी, पर्वत); विशेषनाम विशिष्ट व्यक्ती/स्थळाला (सह्याद्री, गोदावरी); भाववाचक नाम गुण किंवा धर्माला (प्रामाणिकपणा, सौंदर्य, धैर्य).',
            example: 'हिमालय (विशेषनाम) हा उंच पर्वत (सामान्यनाम) असून त्याची भव्यता (भाववाचक नाम) थक्क करते.',
          },
          {
            label: 'सर्वनाम व विशेषणाचे प्रकार',
            rule: 'सर्वनामे: पुरुषवाचक (मी, तू, तो), दर्शक (हा, तो), संबंधी (जो-तो), प्रश्नार्थक (कोण, काय). विशेषणे: गुणविशेषण (हुशार), संख्याविशेषण (पाच, दुप्पट), सार्वनामिक विशेषण (माझे घर).',
            example: 'जो (संबंधी सर्वनाम) प्रामाणिक (गुणविशेषण) असतो, तो यशस्वी होतो.',
          },
          {
            label: 'सकर्मक व अकर्मक क्रियापद',
            rule: 'ज्या वाक्यात क्रिया पूर्ण होण्यासाठी कर्माची गरज असते ते सकर्मक क्रियापद (रामाने आंबा खाल्ला); कर्माची गरज नसल्यास अकर्मक क्रियापद (बाळ शांत झोपले).',
            example: 'मीनाने चित्र रंगवले (सकर्मक) | पक्षी आकाशात उडाला (अकर्मक).',
          },
        ],
        exercises: [
          {
            id: 'npva-mr-1',
            question: 'खालीलपैकी "भाववाचक नाम" असलेला पर्याय ओळखा:',
            options: ['गोदावरी', 'पुस्तक', 'शहाणपणा / नम्रता', 'सैनिक'],
            correctIndex: 2,
            explanation: '"शहाणपणा" आणि "नम्रता" हे गुण दाखवणारे शब्द असल्याने ते भाववाचक नाम आहेत.',
          },
          {
            id: 'npva-mr-2',
            question: '"शेतकऱ्याने शेतात ज्वारी पेरली." या वाक्यातील क्रियापदाचा प्रकार कोणता?',
            options: ['अकर्मक क्रियापद', 'सकर्मक क्रियापद', 'उभयान्वयी अव्यय', 'केवलप्रयोगी अव्यय'],
            correctIndex: 1,
            explanation: 'पेरण्याची क्रिया "ज्वारी" या कर्मावर घडते, म्हणून "पेरली" हे सकर्मक क्रियापद आहे.',
          },
        ],
      },
      hindi: {
        topicHeading: 'संज्ञा, सर्वनाम, विशेषण और क्रिया के भेद एवं प्रयोग',
        summary: 'हिन्दी व्याकरण के चार विकारी शब्द-भेद: लिंग, वचन और कारक के अनुसार इनके रूप व प्रमुख उपभेद.',
        rules: [
          {
            label: 'संज्ञा के भेद (व्यक्तिवाचक, जातिवाचक, भाववाचक, समूहवाचक, द्रव्यवाचक)',
            rule: 'व्यक्तिवाचक: विशेष नाम (गंगा, भारत); जातिवाचक: संपूर्ण जाति (नदी, देश); भाववाचक: गुण/दशा (बचपन, मिठास, ईमानदारी).',
            example: 'गंगा (व्यक्तिवाचक) एक पवित्र नदी (जातिवाचक) है जिसकी पवित्रता (भाववाचक) प्रसिद्ध है।',
          },
          {
            label: 'सर्वनाम के ६ भेद एवं विशेषण के ४ भेद',
            rule: 'सर्वनाम: पुरुषवाचक, निश्चयवाचक, अनिश्चयवाचक, संबंधवाचक, प्रश्नवाचक, निजवाचक। विशेषण: गुणवाचक, संख्यावाचक, परिमाणवाचक (दो लीटर दूध), सार्वनामिक।',
            example: 'मैं अपने-आप (निजवाचक सर्वनाम) दो किलो (परिमाणवाचक विशेषण) सेब लाया।',
          },
          {
            label: 'सकर्मक और अकर्मक क्रिया',
            rule: 'क्रिया के साथ "क्या" या "किसे" प्रश्न पूछने पर उत्तर मिले तो सकर्मक क्रिया (मोहन पत्र लिखता है); उत्तर न मिले तो अकर्मक क्रिया (बच्चा हँसता है).',
            example: 'सीमा ने गीत गाया (सकर्मक क्रिया) | मोर नाचता है (अकर्मक क्रिया).',
          },
        ],
        exercises: [
          {
            id: 'npva-hi-1',
            question: '"मिठास" और "मित्रता" किस प्रकार की संज्ञा हैं?',
            options: ['व्यक्तिवाचक संज्ञा', 'जातिवाचक संज्ञा', 'भाववाचक संज्ञा', 'द्रव्यवाचक संज्ञा'],
            correctIndex: 2,
            explanation: 'ये दोनों गुण या भाव का बोध कराते हैं, अतः भाववाचक संज्ञा हैं.',
          },
          {
            id: 'npva-hi-2',
            question: '"माँ ने बाज़ार से दो लीटर दूध खरीदा।" — इसमें "दो लीटर" कौन-सा विशेषण है?',
            options: ['गुणवाचक विशेषण', 'निश्चित परिमाणवाचक विशेषण', 'सार्वनामिक विशेषण', 'प्रश्नवाचक सर्वनाम'],
            correctIndex: 1,
            explanation: 'दूध मापने-तौलने वाली वस्तु है और "दो लीटर" उसकी निश्चित मात्रा बताता है, अतः निश्चित परिमाणवाचक विशेषण है.',
          },
        ],
      },
    },
  },
  {
    id: 'adverbs',
    order: 15,
    title: 'Adverbs',
    marathiTitle: 'क्रियाविशेषण अव्यय',
    hindiTitle: 'क्रियाविशेषण (अविकारी शब्द)',
    content: {
      english: {
        topicHeading: 'Adverbs: Manner, Time, Place, Frequency & Degree',
        summary: 'An adverb modifies a verb, an adjective, or another adverb by answering How, When, Where, How often, or To what extent.',
        rules: [
          {
            label: 'Adverbs of Manner (How?) & Place (Where?)',
            rule: 'Manner shows how an action happens (neatly, bravely, fast, well); Place shows where (here, outside, upstairs, everywhere).',
            example: 'She explained the theorem clearly (Manner) while standing there (Place).',
          },
          {
            label: 'Adverbs of Time (When?) & Frequency (How often?)',
            rule: 'Time tells when (today, yesterday, soon, early); Frequency tells how often (always, usually, seldom, never).',
            example: 'We always (Frequency) revise our formulas early (Time).',
          },
          {
            label: 'Adverbs of Degree & Comparison of Adverbs',
            rule: 'Degree shows intensity (very, quite, almost, extremely). Short adverbs add -er/-est (fast → faster → fastest); -ly adverbs use more/most (carefully → more carefully).',
            example: 'Arjun ran faster than yesterday and solved the paper extremely carefully.',
          },
        ],
        exercises: [
          {
            id: 'adv-en-1',
            question: 'Identify the kind of adverb in: "Our school bus arrives punctually every morning."',
            options: ['Adverb of Place', 'Adverb of Manner', 'Adverb of Degree', 'Interrogative Adverb'],
            correctIndex: 1,
            explanation: '"punctually" answers "How does the bus arrive?", so it is an Adverb of Manner.',
          },
          {
            id: 'adv-en-2',
            question: 'Choose the correct comparative form of the adverb: "Rिया speaks _____ than before."',
            options: ['more confidently', 'confidentlyer', 'most confident', 'confidentlier'],
            correctIndex: 0,
            explanation: 'Adverbs ending in -ly form their comparative degree with "more" ("more confidently").',
          },
        ],
      },
      marathi: {
        topicHeading: 'क्रियाविशेषण अव्यय व त्याचे प्रमुख प्रकार',
        summary: 'क्रियापदाबद्दल विशेष माहिती सांगून जे शब्द अविकारी राहतात, त्यांना क्रियाविशेषण अव्यय म्हणतात.',
        rules: [
          {
            label: 'कालवाचक व स्थलवाचक क्रियाविशेषण अव्यय',
            rule: 'कालवाचक (केव्हा?): आज, काल, उद्या, नेहमी, वारंवार. स्थलवाचक (कोठे?): येथे, तेथे, वर, खाली, समोर, पलीकडे.',
            example: 'तो दररोज (कालवाचक) सकाळी मैदानावर (स्थलवाचक) धावतो.',
          },
          {
            label: 'रीतिवाचक व परिमाणवाचक (संख्यावाचक) क्रियाविशेषण अव्यय',
            rule: 'रीतिवाचक (कसे?): हळू, जलद, सावकाश, आपोआप, टपटप. परिमाणवाचक (किती?): किंचित, भरपूर, अतिशय, मोजके.',
            example: 'गोगलगाय सावकाश (रीतिवाचक) चालते | त्याने भरपूर (परिमाणवाचक) अभ्यास केला.',
          },
        ],
        exercises: [
          {
            id: 'adv-mr-1',
            question: '"पाऊस टपटप पडत होता." — या वाक्यातील "टपटप" हे कोणत्या प्रकारचे क्रियाविशेषण अव्यय आहे?',
            options: ['कालवाचक', 'स्थलवाचक', 'रीतिवाचक (अनुकरणदर्शक)', 'परिमाणवाचक'],
            correctIndex: 2,
            explanation: 'पाऊस कसा पडत होता (क्रियेची रीत/पद्धत) हे "टपटप" शब्दाने समजते, म्हणून ते रीतिवाचक क्रियाविशेषण अव्यय आहे.',
          },
          {
            id: 'adv-mr-2',
            question: 'खालीलपैकी "कालवाचक क्रियाविशेषण अव्यय" कोणते?',
            options: ['पलीकडे', 'नेहमी / वारंवार', 'सावकाश', 'भरपूर'],
            correctIndex: 1,
            explanation: '"नेहमी" आणि "वारंवार" हे शब्द क्रिया घडण्याची वेळ किंवा सातत्य दाखवतात.',
          },
        ],
      },
      hindi: {
        topicHeading: 'क्रियाविशेषण (कालवाचक, स्थानवाचक, रीतिवाचक व परिमाणवाचक)',
        summary: 'जो अविकारी शब्द क्रिया की विशेषता (कब, कहाँ, कैसे, कितना) बताते हैं, उन्हें क्रियाविशेषण कहते हैं.',
        rules: [
          {
            label: 'कालवाचक (कब?) एवं स्थानवाचक (कहाँ?) क्रियाविशेषण',
            rule: 'कालवाचक: आज, कल, प्रतिदिन, अभी, सदा। स्थानवाचक: यहाँ, वहाँ, ऊपर, नीचे, बाहर, भीतर।',
            example: 'दादाजी प्रतिदिन (कालवाचक) बाहर (स्थानवाचक) टहलते हैं।',
          },
          {
            label: 'रीतिवाचक (कैसे?) एवं परिमाणवाचक (कितना?) क्रियाविशेषण',
            rule: 'रीतिवाचक: धीरे-धीरे, ध्यानपूर्वक, अचानक, तेज़। परिमाणवाचक: कम, अधिक, पर्याप्त, थोड़ा, उतना।',
            example: 'छात्र ध्यानपूर्वक (रीतिवाचक) सुनते हैं और कम (परिमाणवाचक) बोलते हैं।',
          },
        ],
        exercises: [
          {
            id: 'adv-hi-1',
            question: '"कछुआ धीरे-धीरे चलता है।" — इसमें "धीरे-धीरे" कौन-सा क्रियाविशेषण है?',
            options: ['कालवाचक', 'स्थानवाचक', 'रीतिवाचक', 'परिमाणवाचक'],
            correctIndex: 2,
            explanation: '"धीरे-धीरे" चलने की रीति (तरीका) बता रहा है, अतः यह रीतिवाचक क्रियाविशेषण है.',
          },
          {
            id: 'adv-hi-2',
            question: '"उतना खाओ जितना पच सके।" — रेखांकित शब्द किस भेद के अंतर्गत आते हैं?',
            options: ['परिमाणवाचक क्रियाविशेषण', 'स्थानवाचक क्रियाविशेषण', 'रीतिवाचक क्रियाविशेषण', 'संबंधबोधक'],
            correctIndex: 0,
            explanation: '"उतना" और "जितना" क्रिया की मात्रा (परिमाण) दर्शाते हैं.',
          },
        ],
      },
    },
  },
  {
    id: 'subject_and_predicate',
    order: 16,
    title: 'Subject & Predicate',
    marathiTitle: 'उद्देश्य आणि विधेय (वाक्यपृथक्करण)',
    hindiTitle: 'उद्देश्य और विधेय (वाक्य के अंग)',
    content: {
      english: {
        topicHeading: 'Subject & Predicate (The Two Pillars of Every Sentence)',
        summary: 'Every complete sentence consists of a Subject (who or what the sentence is about) and a Predicate (what is said about the subject).',
        rules: [
          {
            label: 'Finding the Subject & Predicate',
            rule: 'Ask "Who?" or "What?" before the verb to find the Subject. Everything else—including the verb, objects, and modifiers—forms the Predicate.',
            example: 'The young scientist in the blue coat (Complete Subject) | demonstrated a solar water filter (Complete Predicate).',
          },
          {
            label: 'Subject in Imperative & Interrogative Sentences',
            rule: 'In commands (Imperative), the subject "You" is understood: "(You) Open page twelve." In questions, transpose to a statement first to spot the subject easily.',
            example: '"Keep your desk neat." → Subject: (You - implied) | Predicate: "Keep your desk neat."',
          },
        ],
        exercises: [
          {
            id: 'sp-en-1',
            question: 'Identify the Complete Subject in: "The old banyan tree near our school gate gives cool shade."',
            options: [
              'gives cool shade',
              'The old banyan tree near our school gate',
              'our school gate',
              'cool shade',
            ],
            correctIndex: 1,
            explanation: 'What gives cool shade? "The old banyan tree near our school gate" is the Complete Subject; "gives cool shade" is the Predicate.',
          },
          {
            id: 'sp-en-2',
            question: 'What is the subject in the imperative sentence: "Please switch off the classroom fan before leaving."?',
            options: ['the classroom fan', 'Please', 'You (understood/implied)', 'leaving'],
            correctIndex: 2,
            explanation: 'Imperative sentences address the listener directly, so the subject is always an implied "You".',
          },
        ],
      },
      marathi: {
        topicHeading: 'उद्देश्य आणि विधेय (वाक्यपृथक्करण)',
        summary: 'वाक्यात ज्याच्याविषयी माहिती सांगितली जाते त्याला "उद्देश्य" (कर्ता) म्हणतात आणि उद्देश्याविषयी जे सांगितले जाते त्याला "विधेय" म्हणतात.',
        rules: [
          {
            label: 'उद्देश्य (Subject) व उद्देश्यविस्तार',
            rule: 'वाक्यातील मूळ कर्ता म्हणजे उद्देश्य. कर्त्याबद्दल अधिक माहिती सांगणारे आधीचे विशेषण/शब्द म्हणजे उद्देश्यविस्तार.',
            example: '"आमचा प्रामाणिक कुत्रा घराचे रक्षण करतो." → उद्देश्य: कुत्रा | उद्देश्यविस्तार: आमचा प्रामाणिक.',
          },
          {
            label: 'विधेय (Predicate) व विधेयविस्तार',
            rule: 'वाक्यातील मुख्य क्रियापद म्हणजे विधेय. कर्म व क्रियाविशेषणे मिळून विधेय विभाग पूर्ण होतो.',
            example: 'वरील वाक्यात — कर्म: घराचे रक्षण | मूळ विधेय: करतो.',
          },
        ],
        exercises: [
          {
            id: 'sp-mr-1',
            question: '"हुशार विद्यार्थी दररोज नियमित अभ्यास करतात." या वाक्यातील मुख्य "उद्देश्य" कोणते?',
            options: ['हुशार', 'विद्यार्थी', 'दररोज नियमित', 'अभ्यास करतात'],
            correctIndex: 1,
            explanation: '"विद्यार्थी" हा मुख्य कर्ता (उद्देश्य) आहे आणि "हुशार" हा त्याचा उद्देश्यविस्तार आहे.',
          },
          {
            id: 'sp-mr-2',
            question: 'वाक्यात उद्देश्याविषयी जे काही विधान केलेले असते त्या भागाला काय म्हणतात?',
            options: ['उद्देश्यविस्तार', 'विधेय विभाग', 'सर्वनाम', 'केवलप्रयोगी'],
            correctIndex: 1,
            explanation: 'कर्त्याविषयी (उद्देश्याविषयी) जे सांगितले जाते त्याला विधेय विभाग म्हणतात.',
          },
        ],
      },
      hindi: {
        topicHeading: 'वाक्य के दो प्रमुख अंग: उद्देश्य और विधेय',
        summary: 'वाक्य में जिसके विषय में कुछ कहा जाए उसे "उद्देश्य" कहते हैं और उद्देश्य के विषय में जो कुछ कहा जाए उसे "विधेय" कहते हैं.',
        rules: [
          {
            label: 'उद्देश्य और उद्देश्य का विस्तार',
            rule: 'वाक्य का कर्ता "उद्देश्य" होता है। कर्ता की विशेषता बताने वाले शब्द "उद्देश्य का विस्तार" कहलाते हैं।',
            example: '"परिश्रमी छात्र सदैव प्रथम आते हैं।" → उद्देश्य का विस्तार: परिश्रमी | उद्देश्य: छात्र।',
          },
          {
            label: 'विधेय और विधेय का विस्तार',
            rule: 'कर्ता के अतिरिक्त कर्म, पूरक, क्रिया और क्रियाविशेषण मिलकर "विधेय" बनाते हैं।',
            example: '"सदैव प्रथम आते हैं" — यह संपूर्ण भाग विधेय है।',
          },
        ],
        exercises: [
          {
            id: 'sp-hi-1',
            question: '"हिमालय से निकलने वाली गंगा पवित्र नदी है।" — इस वाक्य में मुख्य उद्देश्य क्या है?',
            options: ['पवित्र नदी है', 'हिमालय से', 'गंगा', 'निकलने वाली'],
            correctIndex: 2,
            explanation: 'यहाँ "गंगा" के विषय में बात कही जा रही है, अतः "गंगा" उद्देश्य है और "हिमालय से निकलने वाली" उद्देश्य का विस्तार है.',
          },
          {
            id: 'sp-hi-2',
            question: '"भारतीय सैनिक वीरतापूर्वक देश की रक्षा करते हैं।" — इसमें विधेय भाग चुनिए:',
            options: ['भारतीय सैनिक', 'भारतीय', 'वीरतापूर्वक देश की रक्षा करते हैं।', 'सैनिक'],
            correctIndex: 2,
            explanation: 'उद्देश्य ("भारतीय सैनिक") को छोड़कर शेष संपूर्ण कथन ("वीरतापूर्वक देश की रक्षा करते हैं") विधेय है.',
          },
        ],
      },
    },
  },
  {
    id: 'idioms_and_phrases',
    order: 17,
    title: 'Idioms, Phrases & Proverbs',
    marathiTitle: 'वाक्प्रचार आणि म्हणी (अर्थ व वाक्यात उपयोग)',
    hindiTitle: 'मुहावरे और लोकोक्तियाँ (अर्थ एवं प्रयोग)',
    content: {
      english: {
        topicHeading: 'Idioms, Phrasal Expressions & Proverbs in Academic Writing',
        summary: 'Idioms carry figurative meanings beyond individual words, while proverbs express timeless truths in a memorable sentence.',
        rules: [
          {
            label: 'Essential Academic Idioms',
            rule: 'Turn over a new leaf (begin afresh positively) | At the eleventh hour (at the last possible moment) | In black and white (in written proof) | Through thick and thin (in all circumstances).',
            example: 'Instead of rushing at the eleventh hour, revise one chapter daily.',
          },
          {
            label: 'Classic Proverbs & Their Meanings',
            rule: 'A stitch in time saves nine (timely action prevents bigger trouble) | Actions speak louder than words | Practice makes perfect | Where there is a will, there is a way.',
            example: 'Repairing the bicycle brake early proved that a stitch in time saves nine.',
          },
        ],
        exercises: [
          {
            id: 'idp-en-1',
            question: 'What is the meaning of the idiom "to turn over a new leaf"?',
            options: [
              'To press dry leaves in a herbarium',
              'To change one’s habits and make a fresh positive start',
              'To tear a page from a notebook',
              'To read a book backwards',
            ],
            correctIndex: 1,
            explanation: '"To turn over a new leaf" means adopting better behaviour or starting afresh.',
          },
          {
            id: 'idp-en-2',
            question: 'Which proverb means "Fixing a small problem immediately prevents it from becoming huge later"?',
            options: [
              'Too many cooks spoil the broth',
              'A stitch in time saves nine',
              'All that glitters is not gold',
              'Look before you leap',
            ],
            correctIndex: 1,
            explanation: '"A stitch in time saves nine" highlights timely care.',
          },
        ],
      },
      marathi: {
        topicHeading: 'निवडक मराठी वाक्प्रचार आणि म्हणी',
        summary: 'शब्दांच्या वाच्यार्थापेक्षा वेगळा विशिष्ट अर्थ व्यक्त करणाऱ्या शब्दसमूहाला वाक्प्रचार म्हणतात, तर अनुभवाचे सार मांडणाऱ्या छोट्या वाक्याला म्हण म्हणतात.',
        rules: [
          {
            label: 'महत्त्वाचे वाक्प्रचार व वाक्यात उपयोग',
            rule: '१) जिवाचे रान करणे = खूप कष्ट करणे | २) सोने होणे = सार्थक होणे | ३) कानाडोळा करणे = दुर्लक्ष करणे | ४) अंगावर मूठभर मांस चढणे = अभिमानाने धन्य वाटणे.',
            example: 'मुलाचे परीक्षेतील यश पाहून आई-वडिलांच्या अंगावर मूठभर मांस चढले.',
          },
          {
            label: 'प्रसिद्ध मराठी म्हणी व अर्थ',
            rule: '१) थेंबे थेंबे तळे साचे = छोट्या बचतीतून मोठा संग्रह होतो | २) प्रयत्नांती परमेश्वर = कष्टाने अशक्य गोष्टही साध्य होते | ३) नाव मोठे लक्षण खोटे = भपका मोठा पण प्रत्यक्ष गुण नाही.',
            example: 'दररोज दोन नवीन शब्द शिकल्याने वर्षभरात मोठा शब्दसंग्रह तयार होतो; यालाच म्हणतात थेंबे थेंबे तळे साचे!',
          },
        ],
        exercises: [
          {
            id: 'idp-mr-1',
            question: '"जिवाचे रान करणे" या वाक्प्रचाराचा योग्य अर्थ कोणता?',
            options: ['जंगलात फिरायला जाणे', 'खूप परिश्रम / अतोनात कष्ट करणे', 'घाबरून पळून जाणे', 'दुर्लक्ष करणे'],
            correctIndex: 1,
            explanation: '"जिवाचे रान करणे" म्हणजे एखादे ध्येय गाठण्यासाठी अतोनात कष्ट करणे.',
          },
          {
            id: 'idp-mr-2',
            question: '"दिसायला मोठा दिखावा पण प्रत्यक्षात गुण नसणे" या अर्थाची म्हण ओळखा:',
            options: [
              'अंथरूण पाहून पाय पसरावे',
              'नाव मोठे लक्षण खोटे',
              'थेंबे थेंबे तळे साचे',
              'इकडे आड तिकडे विहीर',
            ],
            correctIndex: 1,
            explanation: 'बाहेरून मोठेपणाचा आव आणणे पण प्रत्यक्षात कृती शून्य असणे म्हणजे "नाव मोठे लक्षण खोटे".',
          },
        ],
      },
      hindi: {
        topicHeading: 'प्रमुख हिन्दी मुहावरे और लोकोक्तियाँ (कहावतें)',
        summary: 'मुहावरा वाक्यांश होता है जो लाक्षणिक अर्थ देता है, जबकि लोकोक्ति संपूर्ण स्वतंत्र वाक्य होती है जो लोक-अनुभव व्यक्त करती है.',
        rules: [
          {
            label: 'परीक्षापयोगी प्रमुख मुहावरे',
            rule: '१) आकाश-पाताल एक करना = अत्यधिक परिश्रम करना | २) गागर में सागर भरना = थोड़े शब्दों में बहुत गहरी बात कहना | ३) घी के दीये जलाना = अत्यंत प्रसन्न होना / उत्सव मनाना.',
            example: 'कबीरदास जी ने अपने दोहों में गागर में सागर भर दिया है।',
          },
          {
            label: 'प्रसिद्ध लोकोक्तियाँ (कहावतें)',
            rule: '१) अधजल गगरी छलकत जाए = कम ज्ञानी द्वारा अधिक दिखावा करना | २) एक पंथ दो काज = एक प्रयास से दो काम पूरे होना | ३) होनहार बिरवान के होत चीकने पात = प्रतिभाशाली के गुण बचपन में ही दिख जाते हैं।',
            example: 'पुस्तकालय जाने से पुस्तक भी मिल गई और मित्र से भेंट भी हो गई—इसे कहते हैं एक पंथ दो काज।',
          },
        ],
        exercises: [
          {
            id: 'idp-hi-1',
            question: '"गागर में सागर भरना" मुहावरे का सही अर्थ क्या है?',
            options: [
              'घड़े में समुद्र का पानी भरना',
              'थोड़े शब्दों में बहुत गहरी और व्यापक बात कहना',
              'व्यर्थ की बातें करना',
              'बहुत तेज़ दौड़ना',
            ],
            correctIndex: 1,
            explanation: 'कम शब्दों में सारगर्भित और बड़ा भाव व्यक्त करना ही "गागर में सागर भरना" है.',
          },
          {
            id: 'idp-hi-2',
            question: '"कम ज्ञान होने पर अधिक दिखावा करना" — इस अर्थ के लिए उपयुक्त लोकोक्ति चुनिए:',
            options: [
              'अधजल गगरी छलकत जाए',
              'नाच न जाने आँगन टेढ़ा',
              'एक अनार सौ बीमार',
              'आम के आम गुठलियों के दाम',
            ],
            correctIndex: 0,
            explanation: '"अधजल गगरी छलकत जाए" का अर्थ है अधूरा ज्ञान रखने वाले का अधिक शेखी बघारना.',
          },
        ],
      },
    },
  },
];

export type GrammarDifficultyLevel = 'Foundation' | 'Standard' | 'Advanced';

export interface GrammarTopicClassMeta {
  topicId: GrammarTopicId;
  minClass: number;
  maxClass: number;
  difficulty: GrammarDifficultyLevel;
  boards: ('Maharashtra' | 'CBSE' | 'ICSE')[];
  diagramNodes: string[];
  teacherClassroomTip: string;
}

export const GRAMMAR_TOPIC_CLASS_METADATA: Record<GrammarTopicId, GrammarTopicClassMeta> = {
  parts_of_speech: {
    topicId: 'parts_of_speech',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Noun & Pronoun', 'Verb & Adverb', 'Adjective', 'Preposition, Conjunction & Interjection'],
    teacherClassroomTip: 'Use colour-coded flash cards on the blackboard (Blue = Noun, Red = Verb, Green = Adjective) so students visually classify words inside a live sentence.',
  },
  nouns_pronouns_verbs_adjectives: {
    topicId: 'nouns_pronouns_verbs_adjectives',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Noun (Naming)', 'Pronoun (Replacing)', 'Adjective (Describing)', 'Verb (Action / State)'],
    teacherClassroomTip: 'For Classes 1–4 focus on Proper vs Common nouns and simple action verbs; for Classes 5–10 introduce Abstract nouns, Relative pronouns, and Transitive vs Intransitive verbs.',
  },
  tenses: {
    topicId: 'tenses',
    minClass: 2,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Past Tense (Completed)', 'Present Tense (Now / Habit)', 'Future Tense (Upcoming)', 'Simple · Continuous · Perfect'],
    teacherClassroomTip: 'Draw a horizontal timeline on the board (Yesterday ← Today → Tomorrow) and transform a single sentence across all 12 aspect slots.',
  },
  articles: {
    topicId: 'articles',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Indefinite "a" (Consonant Sound)', 'Indefinite "an" (Vowel Sound)', 'Definite "the" (Specific / Unique)', 'Zero Article (Proper / Abstract)'],
    teacherClassroomTip: 'Emphasize vowel SOUND rather than vowel letter using pairs like "an hour" vs "a university", and explain Marathi/Hindi equivalents via gender/case markers.',
  },
  prepositions: {
    topicId: 'prepositions',
    minClass: 2,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Time (at / on / in)', 'Place (in / on / under / between)', 'Direction (to / into / across)', 'Marathi/Hindi Postpositions (त, वर, में, पर)'],
    teacherClassroomTip: 'Demonstrate spatial prepositions physically with a duster and chalk box (on, in, above, beside, between) before moving to time prepositions.',
  },
  conjunctions: {
    topicId: 'conjunctions',
    minClass: 3,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Coordinating (and, but, or, so)', 'Subordinating (because, although, if)', 'Correlative (either...or, not only...but also)', 'Clause Linker'],
    teacherClassroomTip: 'Give students two short simple sentences on slips of paper and ask them to join them using contrasting conjunctions ("and" vs "but" vs "because").',
  },
  adverbs: {
    topicId: 'adverbs',
    minClass: 3,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Manner (How?)', 'Time (When?)', 'Place (Where?)', 'Frequency & Degree (How often / How much?)'],
    teacherClassroomTip: 'Ask one student to walk or read in different styles (slowly, cheerfully, softly) so the class guesses the Adverb of Manner in all three languages.',
  },
  subject_and_predicate: {
    topicId: 'subject_and_predicate',
    minClass: 2,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Complete Subject (Who / What)', 'Subject Attribute (उद्देश्यविस्तार)', 'Main Verb (मूळ विधेय)', 'Object & Modifiers (विधेयविस्तार)'],
    teacherClassroomTip: 'Teach the vertical slash technique ("The diligent girl / solved all ten equations") so learners separate उद्देश्य and विधेय before parsing clauses.',
  },
  subject_verb_agreement: {
    topicId: 'subject_verb_agreement',
    minClass: 4,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Singular Subject → Singular Verb', 'Plural Subject → Plural Verb', 'Either/Neither & Each Rules', 'कर्तरी · कर्मणी · भावे प्रयोग'],
    teacherClassroomTip: 'Highlight the distance trap where a prepositional phrase sits between subject and verb ("The basket of apples IS heavy"), and link Marathi/Hindi प्रयोग.',
  },
  active_passive_voice: {
    topicId: 'active_passive_voice',
    minClass: 6,
    maxClass: 10,
    difficulty: 'Advanced',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Active: Subject → Verb → Object', 'Passive: Object → be + V3 → by Subject', 'Tense Preservation Rule', 'कर्तृवाच्य → कर्मवाच्य → भाववाच्य'],
    teacherClassroomTip: 'Reserved for Classes 6–10 core grammar: enforce the 3-step swap arrow diagram (Subject ↔ Object, insert appropriate "to be" form, convert verb to Past Participle V3).',
  },
  direct_indirect_speech: {
    topicId: 'direct_indirect_speech',
    minClass: 6,
    maxClass: 10,
    difficulty: 'Advanced',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Reporting Verb (said / told / asked)', 'Conjunction (that / if / wh-word / की / कि)', 'Pronoun & Tense Backshift', 'Time & Place Marker Shift'],
    teacherClassroomTip: 'Reserved for Classes 6–10: use two students in role-play (Speaker A makes a statement, Speaker B reports it to the class) to make pronoun & tense shifts intuitive.',
  },
  sentence_formation: {
    topicId: 'sentence_formation',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Declarative & Interrogative', 'Imperative & Exclamatory', 'Simple (केवल / सरल)', 'Compound & Complex (संयुक्त व मिश्र)'],
    teacherClassroomTip: 'For Classes 1–4 focus on word order (SVO in English vs SOV in Marathi/Hindi) and the 4 sentence functions; for Classes 5–10 teach Simple, Compound, and Complex clause synthesis.',
  },
  punctuation: {
    topicId: 'punctuation',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Full Stop / पूर्णविराम (. / ।)', 'Comma & Semicolon (, / ;)', 'Question & Exclamation (? / !)', 'Quotation Marks & Apostrophe (“ ” / ’)'],
    teacherClassroomTip: 'Write an unpunctuated paragraph on the board and let students hear how reading without pauses changes meaning ("Let’s eat, Grandma!" vs "Let’s eat Grandma!").',
  },
  vocabulary: {
    topicId: 'vocabulary',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Root Word', 'Prefixes (उपसर्ग: un-, अ-, सु-)', 'Suffixes (प्रत्यय: -ful, -इक, -दार)', 'One-Word Substitutions'],
    teacherClassroomTip: 'Maintain a weekly class word-wall where students build 4 word-family derivatives from a single root word across English, Marathi, and Hindi.',
  },
  synonyms_antonyms: {
    topicId: 'synonyms_antonyms',
    minClass: 1,
    maxClass: 10,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Target Word', 'Synonyms (= समानार्थी / पर्यायवाची)', 'Antonyms (× विरुद्धार्थी / विलोम)', 'Contextual Sentence Usage'],
    teacherClassroomTip: 'Pair every new textbook reading passage with a 3-column notebook drill: Word → Synonym (=) → Antonym (×).',
  },
  idioms_and_phrases: {
    topicId: 'idioms_and_phrases',
    minClass: 3,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Literal Phrase', 'Figurative Meaning (वाक्प्रचार / मुहावरा)', 'Proverbial Wisdom (म्हण / लोकोक्ति)', 'Board Exam Sentence Application'],
    teacherClassroomTip: 'Remind students that in Marathi and Hindi board exams, after writing the meaning of a वाक्प्रचार/मुहावरा, the original idiom (not its meaning) must be used inside the sample sentence.',
  },
  homophones: {
    topicId: 'homophones',
    minClass: 2,
    maxClass: 10,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramNodes: ['Identical Pronunciation', 'Spelling Contrast (e.g., Stationary vs Stationery)', 'हृस्व-दीर्घ भेद (दिन × दीन)', 'Paired Sentence Verification'],
    teacherClassroomTip: 'Use memory anchors like "stationERY = papER" and "दीन (दीर्घ ई) = गरीब" so students never confuse look-alike words under exam pressure.',
  },
};

export function parseClassNumberFromLabel(classLabel?: string): number {
  if (!classLabel) return 8;
  const match = classLabel.match(/\d+/);
  if (!match) return 8;
  const num = parseInt(match[0], 10);
  return Number.isFinite(num) && num >= 1 && num <= 12 ? num : 8;
}

