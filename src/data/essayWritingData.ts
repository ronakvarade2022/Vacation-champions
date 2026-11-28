export type WritingFormatId =
  | 'essay'
  | 'paragraph'
  | 'letter'
  | 'application'
  | 'story'
  | 'picture_composition'
  | 'dialogue'
  | 'notice'
  | 'report'
  | 'speech'
  | 'diary'
  | 'creative_writing'
  | 'comprehension'
  | 'precis_summary';

export type WritingClassTier = 'Classes 1–3' | 'Classes 4–6' | 'Classes 7–8' | 'Classes 9–10';

export type WritingLanguageId = 'english' | 'marathi' | 'hindi';

export interface WritingPracticeExercise {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WritingGuideEntry {
  id: string;
  format: WritingFormatId;
  classTier: WritingClassTier;
  language: WritingLanguageId;
  title: string;
  outlineStructure: string[];
  formatTips: string[];
  vocabularySupport: string[];
  modelComposition: string;
  practiceExercises?: WritingPracticeExercise[];
}

export const WRITING_FORMATS: { id: WritingFormatId; label: string; marathi: string; hindi: string; minClass: number; maxClass: number }[] = [
  { id: 'essay', label: 'Essay Writing', marathi: 'निबंध लेखन', hindi: 'निबंध लेखन', minClass: 1, maxClass: 10 },
  { id: 'paragraph', label: 'Paragraph Writing', marathi: 'परिच्छेद लेखन', hindi: 'अनुच्छेद लेखन', minClass: 1, maxClass: 10 },
  { id: 'letter', label: 'Letter Writing (Formal & Informal)', marathi: 'पत्रलेखन', hindi: 'पत्र लेखन', minClass: 3, maxClass: 10 },
  { id: 'application', label: 'Application Writing', marathi: 'अर्ज लेखन', hindi: 'प्रार्थना-पत्र', minClass: 3, maxClass: 10 },
  { id: 'story', label: 'Story Writing', marathi: 'कथा लेखन', hindi: 'कहानी लेखन', minClass: 1, maxClass: 10 },
  { id: 'picture_composition', label: 'Picture Composition', marathi: 'चित्रवर्णन', hindi: 'चित्र वर्णन', minClass: 1, maxClass: 6 },
  { id: 'dialogue', label: 'Dialogue Writing', marathi: 'संवाद लेखन', hindi: 'संवाद लेखन', minClass: 2, maxClass: 10 },
  { id: 'notice', label: 'Notice Writing', marathi: 'सूचना फलक', hindi: 'सूचना लेखन', minClass: 5, maxClass: 10 },
  { id: 'report', label: 'Report Writing', marathi: 'वृत्तांत लेखन', hindi: 'प्रतिवेदन लेखन', minClass: 6, maxClass: 10 },
  { id: 'speech', label: 'Speech Writing', marathi: 'भाषण लेखन', hindi: 'भाषण लेखन', minClass: 4, maxClass: 10 },
  { id: 'diary', label: 'Diary Writing', marathi: 'रोजनिशी लेखन', hindi: 'डायरी लेखन', minClass: 4, maxClass: 10 },
  { id: 'creative_writing', label: 'Creative Writing & Poetry Explanation', marathi: 'सृजनात्मक लेखन व पद्य रसग्रहण', hindi: 'सृजनात्मक लेखन व पद्य भावार्थ', minClass: 1, maxClass: 10 },
  { id: 'comprehension', label: 'Reading Comprehension', marathi: 'उतारा आकलन', hindi: 'अपठित गद्यांश', minClass: 1, maxClass: 10 },
  { id: 'precis_summary', label: 'Precis & Summary Writing', marathi: 'सारांश लेखन', hindi: 'सार / संक्षेपण लेखन', minClass: 7, maxClass: 10 },
];

export const WRITING_CLASS_TIERS: WritingClassTier[] = [
  'Classes 1–3',
  'Classes 4–6',
  'Classes 7–8',
  'Classes 9–10',
];

export const WRITING_GUIDE_ENTRIES: WritingGuideEntry[] = [
  // ================= 1. ESSAY =================
  {
    id: 'wr-essay-en-13',
    format: 'essay',
    classTier: 'Classes 1–3',
    language: 'english',
    title: 'My School Garden',
    outlineStructure: ['Introduction: Where the garden is', 'What plants & flowers grow there', 'Who waters it', 'Why I love it'],
    formatTips: ['Write 6–8 clear simple sentences.', 'Keep every sentence focused on the topic.'],
    vocabularySupport: ['marigold', 'sunlight', 'water', 'butterflies', 'peaceful'],
    modelComposition:
      'Our school has a lovely green garden near the front gate. It has red roses, yellow marigolds, and tall neem trees. Every morning, bright butterflies visit the fresh flowers. Our gardener uncle waters the plants, and students help keep the paths clean. During lunch break, we sit under the cool shade of trees with our friends. Our school garden teaches us to care for nature every day.',
  },
  {
    id: 'wr-essay-en-46',
    format: 'essay',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'Importance of Reading Books',
    outlineStructure: ['Introduction: Books as true friends', 'Knowledge & vocabulary growth', 'Focus & screen-free calm', 'Conclusion: Daily reading habit'],
    formatTips: ['Organize into 3 neat paragraphs: Introduction, Body, Conclusion.', 'Avoid repeating the same adjective twice in one paragraph.'],
    vocabularySupport: ['imagination', 'vocabulary', 'concentration', 'compassion', 'lifelong'],
    modelComposition:
      'Books are among the wisest friends a student can ever choose. Opening a storybook or an encyclopaedia introduces us to distant lands, brave scientists, and thoughtful ideas without leaving our desk.\n\nReading for even twenty minutes every evening improves spelling, sharpens focus, and widens our vocabulary naturally. Unlike fast mobile screens that tire our eyes, printed pages calm the mind and build patience.\n\nWhether we read biographies, fables, or science magazines, every good book leaves us a little wiser than before. Making daily reading a lifelong habit unlocks success in every subject.',
  },
  {
    id: 'wr-essay-en-78',
    format: 'essay',
    classTier: 'Classes 7–8',
    language: 'english',
    title: 'Solar Energy & Clean Future for Villages',
    outlineStructure: ['Rising energy needs', 'Why solar power fits India’s climate', 'Benefits in schools, farms & health clinics', 'Conclusion: Sustainable progress'],
    formatTips: ['Support arguments with concrete real-world examples.', 'Maintain formal academic tone throughout.'],
    vocabularySupport: ['renewable', 'photovoltaic', 'sustainable', 'emission-free', 'self-reliant'],
    modelComposition:
      'Clean and reliable electricity is essential for schools, farms, and small businesses. Because India receives abundant sunshine across most months of the year, solar energy offers a dependable path toward clean progress.\n\nSolar rooftop panels allow village schools to power fans, lights, and digital learning boards even during grid outages. Solar water pumps help farmers irrigate crops during daytime without spending heavily on diesel fuel, reducing smoke and lowering farming expenses.\n\nWhen communities maintain solar micro-grids together, energy becomes emission-free and self-reliant. Investing in clean solar energy today safeguards fresh air and bright opportunities for future generations.',
  },
  {
    id: 'wr-essay-en-910',
    format: 'essay',
    classTier: 'Classes 9–10',
    language: 'english',
    title: 'Water Conservation: Every Drop Counts',
    outlineStructure: ['Global freshwater scarcity', 'Urban & agricultural wastage', 'Practical remedies (rainwater harvesting, drip irrigation)', 'Civic duty & conclusion'],
    formatTips: ['Aim for 220–260 structured words with smooth paragraph transitions.', 'Include measurable civic solutions rather than vague slogans.'],
    vocabularySupport: ['aquifer', 'percolation', 'drip irrigation', 'stewardship', 'sustainability'],
    modelComposition:
      'Although nearly three-quarters of Earth’s surface is covered with water, less than one percent is readily accessible fresh water for drinking and farming. Rapid urbanisation, concrete pavements that block natural rainwater seepage, and wasteful habits have placed severe pressure on rivers and underground aquifers.\n\nEffective conservation demands coordinated action across homes, schools, and farms. Installing rooftop rainwater harvesting pits channels monsoon runoff directly back into recharge wells. In agriculture, adopting drip irrigation and sprinklers delivers water straight to plant roots, cutting evaporation losses substantially.\n\nAt the household level, repairing leaking taps promptly, reusing RO reject water for cleaning, and cultivating native drought-hardy plants create measurable savings. Water is not an infinite commodity; practising mindful stewardship today guarantees life and prosperity tomorrow.',
  },
  {
    id: 'wr-essay-mr',
    format: 'essay',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'पाणी अडवा, पाणी जिरवा (जलसंवर्धन)',
    outlineStructure: ['प्रस्तावना: पाण्याचे जीवनातील स्थान', 'पाणीटंचाईची कारणे', 'रेन वॉटर हार्वेस्टिंग व शेततळी उपाय', 'समारोप'],
    formatTips: ['शुद्ध मराठी लेखन, योग्य विरामचिन्हे व तीन सुटसुटीत परिच्छेद वापरा.', 'वाक्प्रचार व समर्पक सुविचारांचा वापर प्रभावी ठरतो.'],
    vocabularySupport: ['जलसंवर्धन', 'भूजल पातळी', 'रेन वॉटर हार्वेस्टिंग', 'सुजलाम सुफलाम', 'जबाबदारी'],
    modelComposition:
      '"जल हेच जीवन आहे" असे म्हटले जाते, कारण पाण्याशिवाय सजीवसृष्टीचे अस्तित्वच अशक्य आहे. वाढत्या लोकसंख्येमुळे व अनियंत्रित वृक्षतोडीमुळे आज अनेक गावांना व शहरांना उन्हाळ्यात तीव्र पाणीटंचाईचा सामना करावा लागत आहे.\n\nही समस्या सोडवण्यासाठी पावसाच्या पाण्याचा प्रत्येक थेंब अडवून जमिनीत मुरवणे आवश्यक आहे. इमारतींच्या छतावरील पाणी नळाद्वारे जमिनीतील शोषखड्ड्यांत सोडल्यास भूजल पातळी वाढते. ग्रामीण भागात शेततळी, वनराई बंधारे व ठिबक सिंचन पद्धतीचा वापर केल्यास शेतीला शाश्वत पाणी मिळू शकते.\n\nदैनंदिन जीवनात नळ गळती थांबवणे व पाण्याचा काटकसरीने वापर करणे ही आपल्या प्रत्येकाची जबाबदारी आहे. आपण आज पाण्याचे रक्षण केले, तरच उद्याची पिढी समृद्ध राहील.',
  },
  {
    id: 'wr-essay-hi',
    format: 'essay',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'पर्यावरण संरक्षण और हमारा कर्तव्य',
    outlineStructure: ['प्रस्तावना: प्रकृति और मानव का संबंध', 'प्रदूषण के प्रमुख कारण', 'वृक्षारोपण व प्लास्टिक त्याग जैसे उपाय', 'उपसंहार'],
    formatTips: ['निबंध की शुरुआत सूक्ति या स्पष्ट परिभाषा से करें.', 'खड़ी पाई (।) और शुद्ध वर्तनी का विशेष ध्यान रखें.'],
    vocabularySupport: ['पर्यावरण', 'पारिस्थितिकी', 'वृक्षारोपण', 'नवीकरणीय', 'संतुलन'],
    modelComposition:
      'हमारे चारों ओर फैला वायुमंडल, जल, मिट्टी, पेड़-पौधे और जीव-जंतु मिलकर पर्यावरण का निर्माण करते हैं। स्वस्थ जीवन के लिए प्रकृति के इन सभी अंगों में संतुलन रहना अत्यंत आवश्यक है।\n\nअत्यधिक औद्योगीकरण, वाहनों के धुएँ, प्लास्टिक कचरे और वनों की कटाई के कारण आज वायु और जल प्रदूषण गंभीर संकट बन चुके हैं। इसका सीधा प्रभाव हमारी ऋतुओं, खेती और स्वास्थ्य पर पड़ रहा है।\n\nपर्यावरण की रक्षा के लिए प्रत्येक विद्यार्थी को वर्ष में कम-से-कम दो पौधे लगाकर उनकी देखभाल करनी चाहिए। कपड़े के थैले का उपयोग करना, बिजली-पानी बचाना और कचरे को अलग-अलग डिब्बों में डालना छोटे किंतु प्रभावी कदम हैं। स्वच्छ प्रकृति ही उज्ज्वल भविष्य की सच्ची धरोहर है।',
  },

  // ================= 2. PARAGRAPH =================
  {
    id: 'wr-para-en',
    format: 'paragraph',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'A Morning Walk in My Neighbourhood',
    outlineStructure: ['Topic Sentence (Main Idea)', 'Sensory details (breeze, birds, joggers)', 'Closing reflection on freshness'],
    formatTips: ['A single unified paragraph (no line breaks inside).', 'Stick strictly to 90–120 words focused on one scene.'],
    vocabularySupport: ['dew-kissed', 'horizon', 'chirping', 'energetic', 'tranquil'],
    modelComposition:
      'Stepping out for a morning walk at six o’clock fills the entire day with quiet energy. Cool, dust-free air drifts gently across empty lanes as the eastern sky glows pale gold. Sparrows and koels chirp from neem branches while early risers jog steadily along the park track. Tiny drops of dew shimmer on green grass blades, and fresh flowers spread a mild natural scent everywhere. Returning home after thirty brisk minutes clears drowsiness, strengthens stamina, and prepares the mind calmly for school lessons.',
  },
  {
    id: 'wr-para-mr',
    format: 'paragraph',
    classTier: 'Classes 4–6',
    language: 'marathi',
    title: 'माझी आवडती शाळेची ग्रंथालय भेट',
    outlineStructure: ['मुख्य विषयवाक्य', 'ग्रंथालयातील शांत वातावरण व पुस्तके', 'अनुभवाचा निष्कर्ष'],
    formatTips: ['परिच्छेद एका सलग भागात ८ ते १० ओळींत लिहा.'],
    vocabularySupport: ['ज्ञानभांडार', 'शिस्तबद्ध', 'चित्तवेधक', 'संदर्भग्रंथ'],
    modelComposition:
      'आमच्या शाळेतील ग्रंथालय हे माझे सर्वात आवडते शांत ठिकाण आहे. दर शुक्रवारी दुपारी आमचा वर्ग ग्रंथालयातील लाकडी कपाटांमधील नवनवीन पुस्तके वाचण्यासाठी जातो. येथे गोष्टींची पुस्तके, थोर व्यक्तींची चरित्रे, विज्ञान मासिके आणि विश्वकोश अत्यंत शिस्तबद्ध रीतीने मांडलेले आहेत. प्रत्येक विद्यार्थी कोणताही आवाज न करता एकाग्रतेने वाचन करतो. ग्रंथालयातील या एका तासामुळे माझी शब्दसंपत्ती वाढली असून विचार करण्याची क्षमता अधिक प्रगल्भ झाली आहे.',
  },
  {
    id: 'wr-para-hi',
    format: 'paragraph',
    classTier: 'Classes 4–6',
    language: 'hindi',
    title: 'समय का सदुपयोग',
    outlineStructure: ['मुख्य विचार', 'समय न लौटने का महत्व', 'दैनिक समय-सारिणी से लाभ'],
    formatTips: ['अनुच्छेद एक ही पैराग्राफ में सारगर्भित व संतुलित होना चाहिए.'],
    vocabularySupport: ['अमूल्य', 'अनुशासन', 'समय-सारिणी', 'सफलता'],
    modelComposition:
      'समय संसार की सबसे अमूल्य संपत्ति है क्योंकि खोया हुआ धन तो पुनः कमाया जा सकता है, पर बीता हुआ एक पल भी कभी वापस नहीं आता। जो विद्यार्थी अपना प्रत्येक कार्य समय पर पूरा करते हैं, वे परीक्षा के समय घबराते नहीं हैं। प्रतिदिन पढ़ाई, खेल और विश्राम के लिए एक निश्चित समय-सारिणी बनाने से कार्य कुशलता और आत्मविश्वास दोनों बढ़ते हैं। सचमुच, समय का सम्मान करने वाले व्यक्ति ही जीवन में महान लक्ष्य प्राप्त करते हैं।',
  },

  // ================= 3. LETTER (FORMAL & INFORMAL) =================
  {
    id: 'wr-letter-en-formal',
    format: 'letter',
    classTier: 'Classes 7–8',
    language: 'english',
    title: 'Formal Letter: Request for Clean Drinking Water Filter in School',
    outlineStructure: ['Sender’s Address & Date', 'Receiver’s Designation & School Address', 'Subject Line', 'Salutation, Body (Problem + Request), Sign-off'],
    formatTips: ['Always left-align every block in modern board exams.', 'Keep the Subject line concise (under 10 words).'],
    vocabularySupport: ['Respectfully', 'purifier', 'hygienic', 'consideration', 'Yours faithfully'],
    modelComposition:
      'Ananya Kulkarni\nClass VIII-A, Roll No. 14\nVidya Mandir High School, Nashik\n\n24th November 2026\n\nTo,\nThe Principal,\nVidya Mandir High School,\nNashik – 422001\n\nSubject: Request for installation of an additional water purifier on the second floor.\n\nRespected Madam,\n\nI am writing on behalf of the students of Classes VII and VIII located on the second floor. Currently, the single drinking water station near the ground floor staircase becomes very crowded during recess, making it difficult for students to drink water and return to class on time.\n\nWe kindly request you to arrange for a clean drinking water purifier near the second-floor corridor. This will save recess time and promote good health among all students.\n\nThank you for your kind consideration.\n\nYours obediently,\nAnanya Kulkarni',
  },
  {
    id: 'wr-letter-en-informal',
    format: 'letter',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'Informal Letter: Inviting Your Cousin to Your School Science Fair',
    outlineStructure: ['Sender’s Address & Date', 'Warm Greeting (Dear...)', 'Event details & excitement', 'Affectionate Closing'],
    formatTips: ['No Subject line in an informal letter!', 'Use warm, natural personal tone.'],
    vocabularySupport: ['thrilled', 'working model', 'exhibition', 'affectionately'],
    modelComposition:
      '18, Shantinagar Colony,\nPune – 411009\n\n24th November 2026\n\nDear Rohan,\n\nI hope you, Uncle, and Aunt are doing wonderfully well. I am thrilled to share that our school is hosting its Annual Science and Innovation Exhibition next Saturday from 9:30 AM to 3:00 PM.\n\nOur team has built a working solar-powered rainwater alarm that rings whenever a rooftop storage tank gets full. There will also be Vedic Maths puzzle stalls and robotics demonstrations by senior students.\n\nDo come over Friday evening so we can visit the exhibition together the next morning. Give my warm regards to Uncle and Aunt.\n\nYours affectionately,\nSiddharth',
  },
  {
    id: 'wr-letter-mr',
    format: 'letter',
    classTier: 'Classes 9–10',
    language: 'marathi',
    title: 'औपचारिक पत्र: ग्रंथालयासाठी पुस्तकांची मागणी (ई-मेल / ब्लॉक फॉरमॅट)',
    outlineStructure: ['दिनांक व प्रति (ग्रंथपाल)', 'विषय व महोदय', 'पुस्तकांची यादी व विनंती', 'आपला नम्र व स्वाक्षरी'],
    formatTips: ['नवीन बोर्ड पॅटर्ननुसार सर्व मजकूर डाव्या बाजूला एका रेषेत लिहा.'],
    vocabularySupport: ['सप्रेम नमस्कार', 'विनंती अर्ज', 'संदर्भपुस्तके', 'सवलतीच्या दरात'],
    modelComposition:
      'दिनांक: २४ नोव्हेंबर २०२६\n\nप्रति,\nमाननीय व्यवस्थापक,\nसरस्वती पुस्तक भांडार,\nपुणे – ४११००२\n\nविषय: शालेय ग्रंथालयासाठी विज्ञान व व्याकरण पुस्तकांची मागणी.\n\nमहोदय,\n\nमी नवोदय विद्यालयाचा विद्यार्थी प्रतिनिधी या नात्याने आमच्या शालेय ग्रंथालयासाठी खालील पुस्तके पाठवण्याची विनंती करत आहे:\n१) मराठी सुगम व्याकरण (इ. ९ वी व १० वी) — १० प्रती\n२) भारतीय वैज्ञानिकांची चरित्रे — १० प्रती\n३) गणित सूत्रसंग्रह व कोडी — १५ प्रती\n\nकृपया शालेय सवलतीसह सदर पुस्तके शाळेच्या पत्त्यावर पाठवावीत. पुस्तके मिळताच धनादेशाद्वारे रक्कम अदा केली जाईल.\n\nआपला नम्र,\nओंकार देशमुख\n(विद्यार्थी प्रतिनिधी, नवोदय विद्यालय)',
  },
  {
    id: 'wr-letter-hi',
    format: 'letter',
    classTier: 'Classes 9–10',
    language: 'hindi',
    title: 'अनौपचारिक पत्र: छोटे भाई को परीक्षा की तैयारी हेतु मार्गदर्शन',
    outlineStructure: ['प्रेषक पता व दिनांक', 'स्नेहपूर्ण संबोधन', 'समय प्रबंधन व पुनरावृत्ति की सलाह', 'शुभाशीष व समापन'],
    formatTips: ['बड़ों को "सादर प्रणाम" और छोटों को "सस्नेह आशीर्वाद" लिखें.'],
    vocabularySupport: ['सस्नेह', 'नियमित अभ्यास', 'स्वास्थ्य', 'शुभाशीर्वाद'],
    modelComposition:
      '४२, विद्या विहार कॉलोनी,\nइंदौर (म.प्र.)\n\nदिनांक: २४ नवंबर २०२६\n\nप्रिय अनुज आयुष,\nसस्नेह आशीर्वाद!\n\nकल माताजी के पत्र से ज्ञात हुआ कि अगले माह से तुम्हारी वार्षिक परीक्षाएँ आरंभ हो रही हैं। आशा है तुम स्वस्थ और प्रसन्न होंगे।\n\nमैं तुम्हें यही सुझाव दूँगा कि अंतिम दिनों के लिए पाठ न टालकर प्रतिदिन दो घंटे गणित व विज्ञान का लिखित अभ्यास करो। कठिन सूत्रों को एक छोटी डायरी में लिखकर सुबह दोहराओ। पढ़ाई के साथ पर्याप्त नींद और पौष्टिक आहार भी उतना ही आवश्यक है।\n\nमन लगाकर परिश्रम करो, सफलता अवश्य मिलेगी।\n\nतुम्हारा बड़ा भाई,\nविवेक',
  },

  // ================= 4. STORY =================
  {
    id: 'wr-story-en',
    format: 'story',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'The Honest Sparrow and the Lost Seed Pouch',
    outlineStructure: ['Setting & Characters', 'Inciting Problem (lost pouch)', 'Honest action & decision', 'Rewarding Ending + Clear Moral'],
    formatTips: ['Always give a fitting TITLE at the top and a 1-line MORAL at the end.', 'Narrate events consistently in the Past Tense.'],
    vocabularySupport: ['granary', 'fluttered', 'hesitation', 'integrity', 'prospered'],
    modelComposition:
      'Title: The Honest Sparrow and the Lost Seed Pouch\n\nOnce upon a time, at the edge of a quiet village, lived a young sparrow named Chirpy. Winter was approaching, and all the birds were gathering grains carefully.\n\nOne breezy afternoon, while flying over the farmer’s cart, Chirpy spotted a small cloth pouch lying in the dusty lane. It was heavy and packed with golden millet seeds—enough to last her an entire season! For a moment she felt tempted, yet she remembered her mother’s words: what belongs to someone else must be returned.\n\nWith great effort, Chirpy tugged the pouch along a fence and dropped it safely onto Farmer Hari’s porch, chirping loudly until he stepped outside. Hari smiled warmly when he saw his seed pouch intact. Every morning throughout winter, Hari left an extra bowl of grains on his windowsill for his honest little neighbour.\n\nMoral: Honesty earns trust that lasts far longer than any temporary gain.',
  },
  {
    id: 'wr-story-mr',
    format: 'story',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'कष्टाचे गोड फळ (कथा लेखन)',
    outlineStructure: ['शीर्षक', 'आरंभ व समस्या', 'प्रयत्न व वळणबिंदू', 'निष्कर्ष व तात्पर्य'],
    formatTips: ['कथा भूतकाळात लिहा; शीर्षक व शेवटी तात्पर्य आवश्यक लिहा.'],
    vocabularySupport: ['परिश्रम', 'आत्मविश्वास', 'प्रेरणा', 'तात्पर्य'],
    modelComposition:
      'शीर्षक: कष्टाचे गोड फळ\n\nरामपूर गावात तन्मय नावाचा एक गरीब पण होतकरू विद्यार्थी राहात होता. त्याचे अक्षर थोडे अस्ताव्यस्त होते आणि गणितातही त्याला भीती वाटायची. एकदा शाळेत सुंदर हस्ताक्षर व जलद गणित स्पर्धा जाहीर झाली.\n\nसुरुवातीला तन्मयला वाटले की आपण ही स्पर्धा जिंकू शकणार नाही; पण त्याच्या गुरुजींनी त्याला रोज फक्त पंधरा मिनिटे न चुकता सराव करण्याचा मंत्र दिला. तन्मयने रोज सकाळी पाटीवर गिरवून अक्षर सुधारले आणि पाढे पाठ केले.\n\nदोन महिन्यांनंतर झालेल्या स्पर्धेत तन्मयने सर्वांना चकित करत प्रथम क्रमांक पटकावला. सर्व विद्यार्थ्यांनी टाळ्यांच्या गजरात त्याचे कौतुक केले.\n\nतात्पर्य: सातत्यपूर्ण परिश्रमापुढे कोणतीही गोष्ट अशक्य नाही.',
  },
  {
    id: 'wr-story-hi',
    format: 'story',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'एकता में शक्ति — पाँच मित्रों का पुल',
    outlineStructure: ['शीर्षक', 'प्रारंभ व संकट', 'मिलजुल कर समाधान', 'सीख / नैतिक शिक्षा'],
    formatTips: ['छोटे संवाद जोड़ने से कहानी सजीव बनती है.'],
    vocabularySupport: ['सहयोग', 'संकट', 'युक्ति', 'एकता'],
    modelComposition:
      'शीर्षक: एकता में शक्ति\n\nबरसात के दिनों में एक गाँव की छोटी नहर उफान पर थी। नहर के दूसरी ओर जाने वाला लकड़ी का पुराना पटरिया टूट गया था, जिससे बच्चों का विद्यालय जाना रुक गया।\n\nगाँव के पाँच मित्रों—आरव, मीरा, कबीर, सना और देव—ने तय किया कि वे हार नहीं मानेंगे। अकेले कोई भी भारी बल्ली नहीं उठा सकता था, इसलिए पाँचों ने अपने माता-पिता और बढ़ई काका की सहायता लेकर रस्सियों और मजबूत बाँस से सुरक्षित अस्थायी पुल तैयार किया।\n\nदो ही दिनों में सभी बच्चे सुरक्षित पार जाने लगे। प्रधानाध्यापक ने प्रार्थना सभा में उन पाँचों मित्रों को सम्मानित किया।\n\nसीख: जहाँ सहयोग और एकता होती है, वहाँ बड़ी से बड़ी बाधा भी सरल हो जाती है।',
  },

  // ================= 5. NOTICE =================
  {
    id: 'wr-notice-en',
    format: 'notice',
    classTier: 'Classes 7–8',
    language: 'english',
    title: 'Notice: Inter-School Vedic Maths & Quiz Competition',
    outlineStructure: ['School / Institution Name & Word "NOTICE"', 'Date of Issue', 'Catchy Subject Heading', 'Body with Date, Time, Venue & Eligibility', 'Name & Designation inside a neat box'],
    formatTips: ['Always enclose a Notice inside a crisp rectangular border.', 'Stick strictly to 50–60 words covering What, When, Where, Who.'],
    vocabularySupport: ['hereby informed', 'venue', 'auditorium', 'undersigned', 'latest by'],
    modelComposition:
      'BRIGHT HORIZON PUBLIC SCHOOL, NAGPUR\nNOTICE\n\n24th November 2026\n\nINTER-SCHOOL VEDIC MATHS & QUIZ COMPETITION\n\nAll students of Classes V to IX are hereby informed that the school Mathematics Club is organising an Inter-School Vedic Maths & Mental Quiz Competition on 5th December 2026 from 10:00 AM to 1:00 PM in the Main Auditorium. Interested participants may submit their names to the undersigned latest by 29th November 2026.\n\nKavita Deshmukh\nSecretary, Mathematics Club',
  },
  {
    id: 'wr-notice-mr',
    format: 'notice',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'सूचना फलक: शालेय स्वच्छता व वृक्षारोपण मोहीम',
    outlineStructure: ['संस्थेचे नाव व "सूचना"', 'दिनांक', 'ठिकाण, वेळ व आवाहन', 'सही / जबाबदार पदनाम'],
    formatTips: ['मजकूर चौकोनात व मोजक्या, स्पष्ट शब्दांत मांडा.'],
    vocabularySupport: ['सुचित करण्यात येते की', 'प्रमुख उपस्थिती', 'सभागृह', 'सहभाग'],
    modelComposition:
      'सन्मती विद्यालय, सातारा\nसूचना फलक\n\nदिनांक: २४ नोव्हेंबर २०२६\n\nशालेय हरित सेना — वृक्षारोपण मोहीम\n\nइयत्ता ५ वी ते १० वी मधील सर्व विद्यार्थ्यांना कळविण्यात येते की, शनिवार दि. २८ नोव्हेंबर २०२६ रोजी सकाळी ८:०० ते १०:३० या वेळेत शाळेच्या मैदानाभोवती ५० देशी रोपांची लागवड करण्यात येणार आहे. सर्व विद्यार्थ्यांनी शालेय गणवेशात मैदानावर वेळेवर उपस्थित राहावे.\n\nसंयोजक,\nशालेय हरित सेना विभाग',
  },
  {
    id: 'wr-notice-hi',
    format: 'notice',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'सूचना लेखन: विद्यालय में निःशुल्क नेत्र जाँच शिविर',
    outlineStructure: ['विद्यालय का नाम व "सूचना"', 'दिनांक एवं शीर्षक', 'तिथि, समय, स्थान व विवरण', 'प्रधानाचार्य / संयोजक हस्ताक्षर'],
    formatTips: ['सूचना को बॉक्स के अंदर लिखें और ५० शब्दों से अधिक न बढ़ाएँ.'],
    vocabularySupport: ['सूचित किया जाता है', 'शिविर', 'लाभ उठाएँ', 'संयोजक'],
    modelComposition:
      'आदर्श उच्चतर माध्यमिक विद्यालय, भोपाल\nसूचना\n\nदिनांक: २४ नवंबर २०२६\n\nनिःशुल्क नेत्र जाँच शिविर\n\nसभी विद्यार्थियों को सूचित किया जाता है कि विद्यालय के स्वास्थ्य क्लब द्वारा दिनांक १ दिसंबर २०२६ को प्रातः ९:३० बजे से दोपहर २:०० बजे तक विद्यालय सभागार में निःशुल्क नेत्र जाँच शिविर का आयोजन किया जा रहा है। सभी छात्र अपने कक्षा-अध्यापक के माध्यम से २८ नवंबर तक नाम दर्ज कराएँ।\n\nडॉ. राजेश वर्मा\nसंयोजक, स्वास्थ्य क्लब',
  },

  // ================= 6. SPEECH =================
  {
    id: 'wr-speech-en',
    format: 'speech',
    classTier: 'Classes 9–10',
    language: 'english',
    title: 'Morning Assembly Speech: Power of Discipline and Kindness',
    outlineStructure: ['Formal Salutation (Principal, Teachers, Friends)', 'Opening hook / quote', '2–3 clear points with relatable example', 'Thank-you conclusion'],
    formatTips: ['Address the audience directly in first and second person ("we", "my friends").', 'End cleanly with "Thank you and have a purposeful day ahead."'],
    vocabularySupport: ['esteemed', 'consistency', 'empathy', 'character', 'collective'],
    modelComposition:
      'Good morning respected Principal, teachers, and my dear friends.\n\nToday, I wish to share a brief thought on two quiet pillars that shape every remarkable student: Discipline and Kindness.\n\nDiscipline does not mean harsh rules—it simply means keeping the promises we make to ourselves even when nobody is watching. Opening our notebook at the fixed study hour or speaking politely during group work builds steady self-respect day after day.\n\nYet discipline without kindness feels cold. Sharing notes with an absent classmate, helping a junior carry heavy books, or listening patiently makes our entire campus warmer and stronger.\n\nLet us practise small acts of discipline and kindness every single day. Thank you, and wish you a bright day of learning ahead!',
  },
  {
    id: 'wr-speech-mr',
    format: 'speech',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'भाषण लेखन: वाचाल तर वाचाल (वाचन प्रेरणा दिन)',
    outlineStructure: ['अभिवादन', 'विषयाचे महत्त्व व महापुरुषांचे उदाहरण', 'डिजिटल युगात पुस्तकांची गरज', 'आभार व समारोप'],
    formatTips: ['भाषणाची सुरुवात आदरणीय व्यासपीठ व श्रोत्यांच्या अभिवादनाने करा.'],
    vocabularySupport: ['व्यासपीठ', 'प्रेरणास्थान', 'विचारशक्ती', 'मनःपूर्वक धन्यवाद'],
    modelComposition:
      'आदरणीय मुख्याध्यापक, सर्व शिक्षकवृंद आणि माझ्या प्रिय मित्र-मैत्रिणींनो, सर्वांना नमस्कार!\n\nआज वाचन प्रेरणा दिनानिमित्त मी "वाचाल तर वाचाल" या विषयावर माझे विचार मांडत आहे.\n\nडॉ. ए. पी. जे. अब्दुल कलाम यांनी विद्यार्थ्यांना नेहमी पुस्तकांशी मैत्री करण्याचा सल्ला दिला. कारण पुस्तके आपल्याला केवळ माहिती देत नाहीत, तर योग्य निर्णय घेण्याची दृष्टी देतात. मोबाईलवर तासन्‌तास वेळ घालवण्यापेक्षा रोज एक उत्तम कथा, कविता किंवा विज्ञान लेख वाचल्यास आपली भाषा व कल्पनाशक्ती बहरते.\n\nचला तर मग, आजपासून रोज किमान वीस मिनिटे अवांतर वाचन करण्याचा संकल्प करूया. धन्यवाद!',
  },
  {
    id: 'wr-speech-hi',
    format: 'speech',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'भाषण: विज्ञान और समाज सेवा',
    outlineStructure: ['संबोधन', 'दैनिक जीवन में विज्ञान का योगदान', 'विज्ञान का सकारात्मक उपयोग', 'धन्यवाद'],
    formatTips: ['वाक्य छोटे, ओजस्वी और श्रोताओं से जुड़े होने चाहिए.'],
    vocabularySupport: ['आदरणीय', 'आविष्कार', 'चिकित्सा', 'कल्याण', 'धन्यवाद'],
    modelComposition:
      'आदरणीय प्रधानाचार्य महोदय, गुरुजनों तथा मेरे प्रिय सहपाठियों, सुप्रभात!\n\nआज मैं "विज्ञान और समाज सेवा" विषय पर अपने विचार प्रस्तुत कर रहा हूँ। विज्ञान ने हमारे जीवन को सरल, सुरक्षित और गतिशील बनाया है। चिकित्सा क्षेत्र में टीकों व आधुनिक उपकरणों से करोड़ों जीवन बच रहे हैं, वहीं स्वच्छ सौर ऊर्जा और मौसम पूर्वानुमान हमारे किसानों के सहायक बने हैं।\n\nसच्चा विज्ञान वही है जो प्रकृति की रक्षा करते हुए मानवता की सेवा करे। आइए, हम सब जिज्ञासा, तर्क और सृजन की भावना को अपनाकर देश की प्रगति में योगदान दें। धन्यवाद!',
  },

  // ================= 7. APPLICATION =================
  {
    id: 'wr-app-en',
    format: 'application',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'Application for Two Days’ Sick Leave',
    outlineStructure: ['To, The Class Teacher / Principal', 'School Name', 'Subject: Leave Application', 'Reason + Exact Dates', 'Closing ("Yours obediently") + Student Details'],
    formatTips: ['Always mention the exact FROM and TO dates clearly.', 'Keep leave applications brief and polite.'],
    vocabularySupport: ['fever', 'advised rest', 'kindly grant', 'obediently'],
    modelComposition:
      'To,\nThe Class Teacher,\nClass VI-B,\nSt. Xavier’s High School, Thane\n\n24th November 2026\n\nSubject: Application for two days’ sick leave.\n\nRespected Sir/Madam,\n\nI respectfully submit that I have been down with mild fever since last night. The doctor has advised me to take two days of complete rest at home.\n\nTherefore, I kindly request you to grant me leave for two days, on 24th and 25th November 2026. I assure you that I will complete all missed classwork promptly upon returning.\n\nThanking you,\n\nYours obediently,\nKabir Patil\nRoll No. 22, Class VI-B',
  },
  {
    id: 'wr-app-mr',
    format: 'application',
    classTier: 'Classes 4–6',
    language: 'marathi',
    title: 'अर्ज लेखन: शाळा सोडल्याचा दाखला / रजेचा अर्ज',
    outlineStructure: ['दिनांक व प्रति', 'अर्जदाराचे नाव व पत्ता', 'विषय', 'स्पष्ट कारण व विनंती', 'आपला विश्वासू'],
    formatTips: ['अर्जात आवश्यक कागदपत्रांचा उल्लेख व स्पष्ट दिनांक असावा.'],
    vocabularySupport: ['सविनय विनंती', 'मंजूर करावी', 'कारणास्तव', 'आपला आज्ञाधारक'],
    modelComposition:
      'दिनांक: २४ नोव्हेंबर २०२६\n\nप्रति,\nमाननीय वर्गशिक्षक,\nइयत्ता ६ वी - अ,\nलोकमान्य विद्यालय, कोल्हापूर.\n\nविषय: दोन दिवसांच्या आजारपणाच्या रजेबाबत.\n\nमहोदय,\n\nमी इयत्ता ६ वी - अ मधील विद्यार्थी असून मला कालपासून ताप आला आहे. डॉक्टरांनी मला दोन दिवस घरी आराम करण्याचा सल्ला दिला आहे.\n\nतरी कृपया दि. २४ व २५ नोव्हेंबर २०२६ या दोन दिवसांची रजा मंजूर करावी, ही नम्र विनंती. शाळेत आल्यावर मी राहिलेला अभ्यास पूर्ण करेन.\n\nआपला आज्ञाधारक विद्यार्थी,\nतन्मय जाधव\nहजेरी क्र. १८',
  },
  {
    id: 'wr-app-hi',
    format: 'application',
    classTier: 'Classes 4–6',
    language: 'hindi',
    title: 'प्रार्थना-पत्र: शुल्क मुक्ति (फीस माफी) हेतु प्रधानाचार्य को पत्र',
    outlineStructure: ['सेवा में, श्रीमान प्रधानाचार्य महोदय', 'विषय', 'निवेदन व पारिवारिक परिस्थिति', 'प्रार्थना व आज्ञाकारी शिष्य'],
    formatTips: ['विनम्र और औपचारिक भाषा का प्रयोग करें.'],
    vocabularySupport: ['सविनय निवेदन', 'अति कृपा होगी', 'शुल्क मुक्ति', 'आज्ञाकारी'],
    modelComposition:
      'सेवा में,\nश्रीमान प्रधानाचार्य महोदय,\nसरस्वती विद्या मंदिर, जयपुर\n\nदिनांक: २४ नवंबर २०२६\n\nविषय: विद्यालय शुल्क मुक्ति हेतु प्रार्थना-पत्र।\n\nमहोदय,\n\nसविनय निवेदन है कि मैं आपके विद्यालय की कक्षा ७-ब का नियमित छात्र हूँ। मेरे पिताजी की साधारण आय से घर का खर्च बड़ी कठिनाई से चलता है। मैंने गत वर्ष कक्षा में प्रथम स्थान प्राप्त किया था।\n\nअतः आपसे विनम्र अनुरोध है कि मेरी पढ़ाई सुचारु रखने हेतु मुझे इस वर्ष के शिक्षण शुल्क से पूर्ण मुक्ति प्रदान करने की कृपा करें। मैं सदैव आभारी रहूँगा।\n\nआपका आज्ञाकारी शिष्य,\nहर्षित शर्मा\nकक्षा ७-ब, अनुक्रमांक ०९',
  },

  // ================= 8. CREATIVE WRITING =================
  {
    id: 'wr-creative-en',
    format: 'creative_writing',
    classTier: 'Classes 1–3',
    language: 'english',
    title: 'If I Could Talk to Clouds (Descriptive Picture-Spark)',
    outlineStructure: ['Opening imagination hook', 'What the cloud looks and feels like', 'Conversation with the cloud', 'Warm ending'],
    formatTips: ['Use vivid sensory words (fluffy, silver, gentle, sailing).', 'Let your imagination shine while keeping grammar neat!'],
    vocabularySupport: ['cotton-soft', 'drifting', 'whispered', 'rainbow', 'thirsty fields'],
    modelComposition:
      'If I could climb onto a cotton-soft white cloud floating above my terrace, I would first say thank you for bringing cool shade on hot afternoons. I would ask the cloud which hills and oceans it travelled over before reaching our town.\n\nPerhaps the cloud would smile softly and whisper, "Keep your parks green and rivers clean, and I shall always bring gentle rain to thirsty farms and playful puddles for paper boats!"\n\nThen I would wave goodbye as it sailed toward the western mountains, painted golden pink by the setting sun.',
  },
  {
    id: 'wr-creative-mr',
    format: 'creative_writing',
    classTier: 'Classes 9–10',
    language: 'marathi',
    title: 'मी एक जुने वटवृक्षाचे झाड बोलतोय... (आत्मकथन)',
    outlineStructure: ['जन्म व बालपण', 'प्रवाशांना व पक्ष्यांना दिलेला आसरा', 'मानवी बदलाची खंत', 'अखेरची आशा व संदेश'],
    formatTips: ['आत्मकथन नेहमी प्रथम पुरुषी ("मी") निवेदनात लिहा.'],
    vocabularySupport: ['पारंब्या', 'सावली', 'चिवचिवाट', 'संतुलन'],
    modelComposition:
      'नमस्कार मित्रांनो! गावाच्या मुख्य चौकात शेकडो वर्षे उभा असलेला मी एक प्राचीन वटवृक्ष बोलतोय. माझे बालपण छोट्या रोपापासून सुरू झाले, तेव्हा काही प्रेमळ हातांनी मला रोज पाणी घातले.\n\nआज माझ्या विस्तीर्ण फांद्यांवर शेकडो पक्ष्यांची घरटी आहेत आणि माझ्या घनदाट सावलीखाली थकलेले वाटसरू विसावा घेतात. परंतु अलीकडे वाढणारे सिमेंटचे रस्ते व प्रदूषण पाहून माझे मन खचते.\n\nमाझी एकच इच्छा आहे—तुम्ही नवीन रोपे लावा, झाडांची काळजी घ्या, म्हणजे ही धरती सदैव हिरवीगार आणि आनंदी राहील!',
  },
  {
    id: 'wr-creative-hi',
    format: 'creative_writing',
    classTier: 'Classes 9–10',
    language: 'hindi',
    title: 'संवाद एवं कल्पना लेखन: एक फटी हुई पुरानी पुस्तक की आत्मकथा',
    outlineStructure: ['पुस्तक का आरंभ (छपाई व नया रूप)', 'मेधावी विद्यार्थी के साथ स्वर्णिम दिन', 'लापरवाही से फटने का दुख', 'छात्रों से संदेश'],
    formatTips: ['प्रथम पुरुष ("मैं") शैली में भावनात्मक और शिक्षाप्रद प्रवाह बनाए रखें.'],
    vocabularySupport: ['स्याही', 'अनमोल ज्ञान', 'सहेजना', 'आभार'],
    modelComposition:
      'मैं विज्ञान की एक पुरानी पुस्तक हूँ, जो आज पुस्तकालय की अलमारी के कोने से आपसे बात कर रही हूँ। जब मैं नई छपकर आई थी, तब मेरे चमकीले पन्नों और सुंदर चित्रों को देखकर हर बच्चे की आँखें चमक उठती थीं।\n\nपहले वर्ष रितिका ने मुझे बड़े जतन से जिल्द चढ़ाकर पढ़ा और परीक्षा में पूरे अंक पाए। पर बाद में कुछ लापरवाह हाथों ने मेरे पन्ने मोड़ दिए और स्याही के दाग लगा दिए। फिर भी मुझे इस बात का गर्व है कि मेरी बातें आज भी छात्रों को ज्ञान देती हैं।\n\nमित्रो, पुस्तकों को केवल परीक्षा तक नहीं, बल्कि जीवन-भर का साथी समझकर सहेजिए!',
  },

  // ================= 9. PICTURE COMPOSITION =================
  {
    id: 'wr-pic-en-13',
    format: 'picture_composition',
    classTier: 'Classes 1–3',
    language: 'english',
    title: 'Picture Composition: Children Planting Saplings in the School Park',
    outlineStructure: [
      'Observe the overall scene (Where is the picture set?)',
      'Count and describe the people and their actions in Present Continuous Tense',
      'Describe background details (trees, watering can, birds, sunshine)',
      'Concluding message from the picture',
    ],
    formatTips: [
      'Use Present Continuous Tense ("A girl is watering...", "Two boys are digging...") when describing a picture.',
      'Mention foreground, middle ground, and background elements clearly.',
    ],
    vocabularySupport: ['sapling', 'watering can', 'sunshine', 'teamwork', 'greenery'],
    modelComposition:
      'This bright picture shows four happy students planting saplings in their school park on a sunny morning. In the foreground, a girl is gently pouring water from a blue watering can onto a young mango sapling. Beside her, a boy is patting fresh soil around the roots while their teacher smiles and holds a wooden signboard that reads "Grow More Trees".\n\nIn the background, tall green trees, colourful flowers, and two chirping birds sitting on a branch make the park look lively. Every child in the picture is working together with care. This picture teaches us that planting and protecting trees keeps our Earth clean and green.',
  },
  {
    id: 'wr-pic-mr-13',
    format: 'picture_composition',
    classTier: 'Classes 1–3',
    language: 'marathi',
    title: 'चित्रवर्णन: शालेय बागेतील वृक्षारोपण आणि स्वच्छता',
    outlineStructure: [
      'चित्रात कोणते ठिकाण दिसत आहे?',
      'मुले आणि शिक्षक काय करत आहेत?',
      'मागील बाजूस दिसणारा निसर्ग (झाडे, पक्षी, सूर्य)',
      'चित्रातून मिळणारा संदेश',
    ],
    formatTips: [
      'चित्रवर्णन नेहमी वर्तमानकाळात ("मुलगी पाणी घालत आहे", "पक्षी उडत आहेत") करावे.',
      'चित्रातील प्रत्येक घटकाचे बारकाईने निरीक्षण करून ६ ते ८ वाक्ये लिहा.',
    ],
    vocabularySupport: ['रोपटे', 'झारी', 'वृक्षारोपण', 'प्रसन्न', 'पर्यावरण'],
    modelComposition:
      'हे सुंदर चित्र एका शाळेच्या हिरव्यागार बागेतील आहे. चित्रात चार मुले आणि त्यांच्या शिक्षिका उत्साहाने वृक्षारोपण करत आहेत. एक मुलगी निळ्या झारीने छोट्या रोपट्याला पाणी घालत आहे, तर एक मुलगा रोपाभोवती माती व्यवस्थित दाबत आहे.\n\nमागील बाजूस उंच झाडे, रंगीबेरंगी फुले आणि आकाशात चमकणारा सूर्य दिसत आहे. झाडाच्या फांदीवर दोन चिमण्या आनंदाने बसल्या आहेत. सर्व मुलांच्या चेहऱ्यावर कामाचा आनंद दिसत आहे. "झाडे लावा, झाडे जगवा" हाच अनमोल संदेश हे चित्र आपल्याला देते.',
  },
  {
    id: 'wr-pic-hi-46',
    format: 'picture_composition',
    classTier: 'Classes 4–6',
    language: 'hindi',
    title: 'चित्र वर्णन: विद्यालय उद्यान में पौधारोपण करते विद्यार्थी',
    outlineStructure: [
      'पहला वाक्य: चित्र किस स्थान या अवसर का है',
      'मध्य भाग: विद्यार्थियों और शिक्षिका की गतिविधियाँ',
      'पृष्ठभूमि: पेड़, पक्षी, धूप और स्वच्छ वातावरण',
      'अंतिम वाक्य: चित्र से मिलने वाली प्रेरणा',
    ],
    formatTips: [
      'चित्र वर्णन सदैव वर्तमान काल ("लड़की पौधे को सींच रही है") में लिखें।',
      'वाक्य सरल, क्रमबद्ध और ५०–७० शब्दों में स्पष्ट होने चाहिए।',
    ],
    vocabularySupport: ['पौधारोपण', 'फव्वारा', 'हरियाली', 'सहभागिता', 'प्रसन्नता'],
    modelComposition:
      'प्रस्तुत चित्र एक विद्यालय के स्वच्छ एवं हरे-भरे उद्यान का है। इसमें विद्यार्थी अपनी शिक्षिका के मार्गदर्शन में उत्साहपूर्वक पौधारोपण कर रहे हैं। अग्रभाग में एक छात्रा हजारे (वॉटरिंग कैन) से नन्हे पौधे को पानी दे रही है और एक छात्र गड्ढे में मिट्टी भर रहा है।\n\nपृष्ठभूमि में घने वृक्ष, खिले हुए फूल और डाल पर बैठे पक्षी वातावरण को मनमोहक बना रहे हैं। शिक्षिका के हाथ में "वृक्ष लगाओ, धरती बचाओ" की तख्ती दिखाई दे रही है। यह चित्र हमें प्रकृति से प्रेम करने और मिल-जुलकर पर्यावरण की रक्षा करने की प्रेरणा देता है।',
  },

  // ================= 10. DIALOGUE WRITING =================
  {
    id: 'wr-dialogue-en-46',
    format: 'dialogue',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'Dialogue Writing: Two Classmates Discussing Preparation for the Science Exhibition',
    outlineStructure: [
      'Brief context line setting the scene',
      'Polite greeting between Speaker A and Speaker B',
      '6 to 8 natural exchanges sharing ideas, questions & plans',
      'Positive concluding exchange',
    ],
    formatTips: [
      'Write speaker names followed by a colon (e.g., "Aarav: ...").',
      'Use natural spoken punctuation—question marks, exclamation marks, and contractions.',
    ],
    vocabularySupport: ['prototype', 'demonstration', 'chart paper', 'teamwork', 'confident'],
    modelComposition:
      'Setting: Aarav and Meera meet in the school corridor after science period.\n\nAarav: Good afternoon, Meera! Have you finalized our topic for next Friday’s Science Exhibition?\nMeera: Good afternoon, Aarav! Yes, I was thinking we could build a working model of a Rainwater Harvesting and Drip Irrigation system.\nAarav: That’s a wonderful idea! It connects directly to our chapter on Natural Resources.\nMeera: Exactly. I can prepare the rooftop tank and filter model using recycled bottles, while you design the labelled chart showing groundwater recharge.\nAarav: Count me in! Shall we also prepare three short viva explanations for the visiting judges?\nMeera: Definitely. Let’s meet in the library at 3:30 PM today to list the materials.\nAarav: Perfect! Together we’ll make a clear and practical presentation.',
  },
  {
    id: 'wr-dialogue-mr-78',
    format: 'dialogue',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'संवाद लेखन: झाड आणि पाखरू यांच्यातील काल्पनिक संवाद',
    outlineStructure: [
      'प्रस्तावना ओळ: संवादाची पार्श्वभूमी',
      'सुरुवात: पाखराचे झाडावर येणे व विचारपूस',
      'मुख्य चर्चा: निसर्ग, सावली, घरटे आणि पर्यावरणाची काळजी',
      'सकारात्मक समारोप',
    ],
    formatTips: [
      'पात्राच्या नावापुढे अपूर्णविराम (:) देऊन सुटसुटीत संवाद लिहा.',
      'संवादाची भाषा नैसर्गिक, जिवंत आणि विषयाला धरून असावी.',
    ],
    vocabularySupport: ['आसरा', 'किलबिलाट', 'सावली', 'वृक्षतोड', 'कृतज्ञता'],
    modelComposition:
      '(सकाळची वेळ. एक इवलेसे पाखरू उडत येऊन जुन्या आंब्याच्या झाडाच्या फांदीवर बसते.)\n\nपाखरू: काय रे आंब्यादादा, आज तुझी पाने वाऱ्यावर किती छान डोलत आहेत! तुझ्या सावलीत आल्यावर माझा सारा थकवा दूर होतो.\nझाड: ये बाळा! तू आणि तुझी मित्रमंडळी माझ्या फांद्यांवर बसून जेव्हा गोड किलबिलाट करता, तेव्हा मलाही खूप आनंद होतो.\nपाखरू: आंब्यादादा, तू आम्हांला घरट्यासाठी सुरक्षित जागा देतोस, गोड फळे देतोस आणि वाटसरूंना थंड सावलीही देतोस. तुला कधीच कंटाळा येत नाही का?\nझाड: अरे, इतरांना देण्यातच तर खरा आनंद आहे! फक्त माणसांनी जंगलतोड थांबवून नवीन रोपे लावली की माझा आनंद द्विगुणित होतो.\nपाखरू: काळजी करू नकोस दादा! मी माझ्या चोचीतून फळांच्या बिया दूरवर नेऊन टाकीन, म्हणजे तिथेही तुझ्यासारखीच नवीन झाडे उगवतील!\nझाड: शाब्बास माझ्या छोट्या मित्रा! तुझ्यासारखे सोबती असल्यावर ही धरती नक्कीच हिरवीगार राहील.',
  },
  {
    id: 'wr-dialogue-hi-78',
    format: 'dialogue',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'संवाद लेखन: पुस्तक मेले की यात्रा पर दो मित्रों के बीच बातचीत',
    outlineStructure: [
      'स्थान व पात्र परिचय',
      'पुस्तक मेले के अनुभव और देखी गई पुस्तकों का वर्णन',
      'पसंदीदा विषय (विज्ञान, कहानी, व्याकरण) पर चर्चा',
      'मिलकर पढ़ने का निश्चय',
    ],
    formatTips: [
      'प्रत्येक संवाद संक्षिप्त, रोचक और विराम-चिह्नों से युक्त हो।',
      'कम-से-कम ६ से ८ सार्थक संवाद-युग्म अवश्य लिखें।',
    ],
    vocabularySupport: ['पुस्तक मेला', 'विश्वकोश', 'प्रेरणादायक', 'शब्दकोश', 'आदान-प्रदान'],
    modelComposition:
      '(रविवार की शाम के बाद सोमवार को विद्यालय में रोहन और निखिल की बातचीत)\n\nरोहन: सुप्रभात निखिल! कल तुम प्रगति मैदान के पुस्तक मेले में गए थे न? कैसा रहा अनुभव?\nनिखिल: सुप्रभात रोहन! मेला बहुत ही शानदार था। वहाँ देश-विदेश के सैकड़ों प्रकाशकों के स्टॉल लगे थे।\nरोहन: वाह! तुमने वहाँ से कौन-कौन सी पुस्तकें खरीदीं?\nनिखिल: मैंने डॉ. कलाम की जीवनी, एक सचित्र विज्ञान विश्वकोश और मुंशी प्रेमचंद की चुनी हुई कहानियों का संग्रह खरीदा।\nरोहन: अरे वाह! क्या वहाँ विद्यार्थियों के लिए विशेष छूट भी थी?\nनिखिल: हाँ, विद्यालय पहचान-पत्र दिखाने पर बीस प्रतिशत की छूट मिल रही थी और बाल-साहित्य मंडप में प्रश्नोत्तरी भी हो रही थी।\nरोहन: अगली बार हम दोनों साथ चलेंगे। अभी क्या तुम मुझे प्रेमचंद की कहानियों की पुस्तक पढ़ने के लिए दोगे?\nनिखिल: अवश्य! जैसे ही मैं पहली दो कहानियाँ पूरी करूँगा, हम पुस्तकों का आदान-प्रदान करेंगे।',
  },

  // ================= 11. REPORT WRITING =================
  {
    id: 'wr-report-en-910',
    format: 'report',
    classTier: 'Classes 9–10',
    language: 'english',
    title: 'Report Writing: Annual Science & Eco-Innovation Exhibition Held at School',
    outlineStructure: [
      'Catchy Headline / Title',
      'Byline (Reported by Name, Student Correspondent) + Dateline (City, Date)',
      'Lead Paragraph: What, When, Where, and Chief Guest',
      'Body Paragraph: Highlights of exhibits, student participation & prize distribution',
    ],
    formatTips: [
      'Always write a Report in the Past Tense and mostly in Passive / objective third-person voice.',
      'Include the Dateline (Place, Date) right at the start of the first paragraph.',
    ],
    vocabularySupport: ['inaugurated', 'exhibits', 'sustainable', 'applauded', 'correspondent'],
    modelComposition:
      'ANNUAL SCIENCE & ECO-INNOVATION EXHIBITION INSPIRES YOUNG MINDS\nBy Riya Deshmukh, Student Correspondent\n\nPune, 25th November 2026: The Annual Science and Eco-Innovation Exhibition of Model High School, Pune, was organised on 24th November 2026 in the school auditorium from 9:00 AM to 4:00 PM. The event was inaugurated by Dr. S. K. Kulkarni, Senior Scientist at NCL Pune.\n\nOver 140 students from Classes VI to X presented 48 working models across Physics, Chemistry, Biology, and Environmental Conservation. Notable exhibits included an automated drip-irrigation sensor, a low-cost water filtration unit, and an interactive Ohm’s Law circuit board.\n\nParents and students from neighbouring schools visited the stalls and interacted with the young innovators. In his address, the Chief Guest applauded the scientific temper and practical clarity of the participants. The exhibition concluded with the distribution of merit certificates and the National Anthem.',
  },
  {
    id: 'wr-report-mr-910',
    format: 'report',
    classTier: 'Classes 9–10',
    language: 'marathi',
    title: 'वृत्तांत लेखन: शाळेत उत्साहात साजरा झालेला "वाचन प्रेरणा दिन" सोहळा',
    outlineStructure: [
      'आकर्षक शीर्षक',
      'स्थळ व दिनांक (कार्यक्रमाच्या दुसऱ्या दिवसाची तारीख)',
      'प्रमुख पाहुणे, अध्यक्ष व उद्घाटन सोहळा',
      'ग्रंथदिंडी, पुस्तक प्रदर्शन व विद्यार्थ्यांचा सहभाग',
    ],
    formatTips: [
      'वृत्तांत हा घडून गेलेल्या घटनेवर असल्याने संपूर्ण लेखन भूतकाळात असावे.',
      'कोणतीही काल्पनिक अतिशयोक्ती न करता वस्तुनिष्ठ व नेमकी माहिती लिहा.',
    ],
    vocabularySupport: ['वृत्तांत', 'प्रमुख पाहुणे', 'ग्रंथप्रदर्शन', 'उत्स्फूर्त', 'समारोप'],
    modelComposition:
      'आदर्श विद्यालयात "वाचन प्रेरणा दिन" उत्साहात संपन्न\n(आमच्या शालेय प्रतिनिधीकडून)\n\nनाशिक, दि. १६ ऑक्टोबर २०२६: भारतरत्न डॉ. ए. पी. जे. अब्दुल कलाम यांच्या जयंतीनिमित्त काल दि. १५ ऑक्टोबर रोजी आदर्श विद्यालय, नाशिक येथे "वाचन प्रेरणा दिन" अत्यंत उत्साहात साजरा करण्यात आला. कार्यक्रमाच्या अध्यक्षस्थानी शाळेच्या मुख्याध्यापिका सौ. मीनाक्षी पाटील होत्या, तर प्रमुख पाहुणे म्हणून प्रसिद्ध बालसाहित्यिक श्री. आनंद जोशी उपस्थित होते.\n\nसकाळी ९ वाजता डॉ. कलाम यांच्या प्रतिमेला पुष्पहार अर्पण करून सोहळ्याची सुरुवात झाली. त्यानंतर शाळेच्या ग्रंथालयातर्फे ५०० हून अधिक निवडक पुस्तकांचे प्रदर्शन भरवण्यात आले होते. इयत्ता ५ वी ते १० वीच्या विद्यार्थ्यांनी एक तास शांततेत सामूहिक वाचन केले व आवडत्या पुस्तकावर दोन मिनिटांत मनोगत व्यक्त केले.\n\n"दररोज किमान दहा पाने वाचणारा विद्यार्थी जीवनात कधीही एकाकी पडत नाही," असे मोलाचे मार्गदर्शन प्रमुख पाहुण्यांनी केले. उपमुख्याध्यापकांच्या आभार प्रदर्शनाने कार्यक्रमाची सांगता झाली.',
  },
  {
    id: 'wr-report-hi-910',
    format: 'report',
    classTier: 'Classes 9–10',
    language: 'hindi',
    title: 'प्रतिवेदन (रिपोर्ट) लेखन: विद्यालय में वार्षिक खेलकूद दिवस समारोह',
    outlineStructure: [
      'शीर्षक एवं स्थान-तिथि',
      'उद्घाटन एवं मुख्य अतिथि परिचय',
      'प्रमुख खेल प्रतियोगिताएँ एवं विजेताओं का प्रदर्शन',
      'पुरस्कार वितरण एवं समापन संदेश',
    ],
    formatTips: [
      'प्रतिवेदन सदैव भूतकाल और अन्य पुरुष (तटस्थ शैली) में लिखा जाता है।',
      'तिथि, स्थान और मुख्य घटनाओं का क्रम स्पष्ट रखें।',
    ],
    vocabularySupport: ['प्रतिवेदन', 'मशाल', 'मार्च-पास्ट', 'खेल-भावना', 'पुरस्कृत'],
    modelComposition:
      'राजकीय वरिष्ठ माध्यमिक विद्यालय में वार्षिक खेलकूद दिवस समारोह संपन्न\n\nजयपुर, २५ नवंबर २०२६: कल दिनांक २४ नवंबर २०२६ को हमारे विद्यालय के विशाल क्रीड़ांगन में वार्षिक खेलकूद दिवस बड़े उत्साह और अनुशासन के साथ मनाया गया। समारोह के मुख्य अतिथि जिला खेल अधिकारी श्री महेंद्र सिंह राठौर थे।\n\nप्रातः ८:३० बजे मुख्य अतिथि द्वारा ध्वजारोहण और खेल मशाल प्रज्वलन के साथ कार्यक्रम का शुभारंभ हुआ। चारों सदनों के विद्यार्थियों ने बैंड की धुन पर आकर्षक मार्च-पास्ट प्रस्तुत किया। इसके पश्चात १०० मीटर दौड़, रिले दौड़, लंबी कूद, कबड्डी और खो-खो की रोमांचक प्रतियोगिताएँ संपन्न हुईं।\n\nबालिका वर्ग में कक्षा ९ की छात्रा अनन्या ने दो स्वर्ण पदक जीते, जबकि शिवाजी सदन को सर्वश्रेष्ठ सदन की ट्रॉफी प्रदान की गई। मुख्य अतिथि ने विजेताओं को पदक प्रदान करते हुए खेल-भावना और स्वास्थ्य के महत्व पर प्रकाश डाला। राष्ट्रगान के साथ समारोह संपन्न हुआ।',
  },

  // ================= 12. DIARY WRITING =================
  {
    id: 'wr-diary-en-78',
    format: 'diary',
    classTier: 'Classes 7–8',
    language: 'english',
    title: 'Diary Entry: Winning First Prize in the Inter-School Debate Competition',
    outlineStructure: [
      'Top Left: Day & Date | Top Right/Below: Time (e.g., 9:15 PM)',
      'Salutation: "Dear Diary,"',
      'Honest first-person narrative of events, feelings & gratitude',
      'First-name Sign-off',
    ],
    formatTips: [
      'Always write a Diary Entry in First Person ("I") with sincere personal reflection.',
      'Include Day, Date, and Time at the top before "Dear Diary,".',
    ],
    vocabularySupport: ['nervous', 'rebuttal', 'applause', 'gratitude', 'unforgettable'],
    modelComposition:
      'Tuesday, 24th November 2026\n9:15 PM\n\nDear Diary,\n\nToday has been one of the most unforgettable days of my school life! Our team represented the school at the District Inter-School Debate Competition on the topic "Clean Energy Is the Key to Rural Prosperity".\n\nWhen twelve schools gathered in the hall this morning, my hands felt slightly cold with nervousness. However, as soon as I stepped up to the podium, I remembered the points my English teacher had helped me practise. My rebuttal round went smoothly, and the judges appreciated our factual examples on solar water pumps.\n\nWhen our school’s name was announced for the First Prize Trophy, the entire auditorium echoed with applause! My parents and teacher were beaming with pride. Today taught me that thorough preparation turns fear into confidence.\n\nGood night,\nVedant',
  },
  {
    id: 'wr-diary-mr-78',
    format: 'diary',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'रोजनिशी (डायरी) लेखन: शाळेतील पहिल्या विज्ञान प्रयोगाचा अविस्मरणीय दिवस',
    outlineStructure: [
      'दिनांक, वार आणि रात्रीची वेळ',
      'दिवसभरातील विशेष घटना आणि मनातील भावना',
      'शिकायला मिळालेला नवीन धडा',
      'लेखकाचे नाव',
    ],
    formatTips: [
      'रोजनिशी ही स्वतःशी केलेली प्रामाणिक संवाद नोंद असल्याने प्रथम पुरुषी ("मी") लिहावी.',
      'वरच्या बाजूला वार, दिनांक आणि वेळ स्पष्ट नमूद करावी.',
    ],
    vocabularySupport: ['रोजनिशी', 'प्रयोगशाळा', 'सूक्ष्मदर्शक', 'कुतूहल', 'आनंद'],
    modelComposition:
      'मंगळवार, दि. २४ नोव्हेंबर २०२६\nवेळ: रात्री ९:०० वाजता\n\nप्रिय रोजनिशी,\n\nआजचा दिवस माझ्यासाठी खूपच आनंददायी आणि कुतूहल जागवणारा ठरला! आज प्रथमच आमच्या विज्ञान शिक्षकांनी आम्हांला शाळेच्या मुख्य विज्ञान प्रयोगशाळेत नेले.\n\nशिक्षकांनी आम्हांला कांद्याच्या पापुद्र्यातील पेशी संयुक्त सूक्ष्मदर्शकाखाली (Compound Microscope) कशा पाहायच्या हे प्रत्यक्ष दाखवले. जेव्हा मी सूक्ष्मदर्शकाच्या भिंगातून पाहिले, तेव्हा विटांच्या भिंतीसारख्या एकसारख्या मांडलेल्या वनस्पती पेशी आणि त्यातील केंद्रक स्पष्ट दिसले! पुस्तकात पाहिलेली आकृती प्रत्यक्ष डोळ्यांनी पाहताना मला विज्ञानाची खरी गंमत समजली.\n\nघरी आल्यावर मी आई-बाबांनाही हा प्रयोग उत्साहाने सांगितला. मोठे झाल्यावर मलाही संशोधक व्हायला नक्कीच आवडेल.\n\nशुभ रात्री,\nप्रणव',
  },
  {
    id: 'wr-diary-hi-78',
    format: 'diary',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'डायरी लेखन: बाढ़ पीड़ितों की सहायता के लिए विद्यालय अभियान में सहभागिता',
    outlineStructure: [
      'तिथि, दिन एवं रात्रि का समय',
      'संबोधन ("प्रिय डायरी,")',
      'घटना का अनुभव और मन की सच्ची अनुभूति',
      'हस्ताक्षर / नाम',
    ],
    formatTips: [
      'डायरी लेखन में आडंबर रहित, सरल और आत्मीय भाषा का प्रयोग करें।',
    ],
    vocabularySupport: ['सहायता', 'संवेदना', 'राहत-सामग्री', 'आत्मसंतोष', 'कर्तव्य'],
    modelComposition:
      'मंगलवार, २४ नवंबर २०२६\nरात्रि ९:३० बजे\n\nप्रिय डायरी,\n\nआज मेरे मन में एक गहरा आत्मसंतोष और शांति का भाव है। पिछले सप्ताह पड़ोसी जिले के कुछ गाँवों में भारी वर्षा से नुकसान हुआ था। आज हमारे विद्यालय ने पीड़ित परिवारों के लिए राहत-सामग्री एकत्र करने का अभियान चलाया।\n\nमैंने अपनी गुल्लक की बचत से सूखे अनाज, स्वच्छ कपड़े और बच्चों के लिए कॉपियाँ-पेंसिल के पैकेट तैयार किए। हमारी पूरी कक्षा ने मिलकर पचास से अधिक राहत बॉक्स पैक किए और उन्हें जिला राहत वाहन में रखवाया।\n\nप्रधानाचार्य जी ने कहा कि किसी ज़रूरतमंद के चेहरे पर मुस्कान लाना ही सबसे बड़ी शिक्षा है। आज मुझे सेवा और सहयोग के सच्चे आनंद का अनुभव हुआ।\n\nसाक्षी',
  },

  // ================= 13. READING COMPREHENSION =================
  {
    id: 'wr-comp-en-46',
    format: 'comprehension',
    classTier: 'Classes 4–6',
    language: 'english',
    title: 'Reading Comprehension: Mangroves — Nature’s Coastal Guardians',
    outlineStructure: [
      'Step 1: Read the unseen passage carefully once for central theme',
      'Step 2: Read the questions and underline matching keywords in the passage',
      'Step 3: Frame answers in your own complete grammatical sentences',
      'Step 4: Verify vocabulary / synonym-antonym questions from context',
    ],
    formatTips: [
      'Never lift incomplete phrases blindly; write complete sentences in the same tense as the question.',
      'For title questions, keep the title short (3 to 6 words) reflecting the main idea.',
    ],
    vocabularySupport: ['coastal', 'erosion', 'stilt roots', 'nursery', 'shield'],
    modelComposition:
      'UNSEEN PASSAGE:\nMangroves are special salt-tolerant trees and shrubs that grow along coastal creeks and river estuaries where fresh water meets the sea. Unlike ordinary land trees, mangroves possess dense tangled stilt roots that rise above water during low tide. These strong roots trap river silt, prevent coastal soil erosion, and act as a natural green shield that absorbs the force of stormy sea waves. Beneath the calm water, mangrove roots provide a safe nursery for young fish, crabs, and migratory birds.\n\nMODEL QUESTION & ANSWER KEY:\n1. Where do mangrove trees grow?\nAns: Mangrove trees grow along coastal creeks and river estuaries where fresh water mixes with seawater.\n\n2. How do mangrove stilt roots protect the coastline?\nAns: Their dense stilt roots trap silt, prevent soil erosion, and absorb the impact of strong sea waves.\n\n3. Find a word from the passage that means "able to bear salt":\nAns: Salt-tolerant.\n\n4. Suggest a suitable title for the passage:\nAns: Mangroves: Nature’s Coastal Shield.',
    practiceExercises: [
      {
        id: 'comp-en-q1',
        question: 'According to the passage, why are mangrove roots important for marine life?',
        options: [
          'They dry up the river estuary',
          'They provide a safe nursery for young fish, crabs, and birds',
          'They block all sunlight from reaching the ocean',
          'They turn seawater into drinking water',
        ],
        correctIndex: 1,
        explanation: 'The passage states that beneath the calm water, mangrove roots provide a safe nursery for young fish, crabs, and migratory birds.',
      },
      {
        id: 'comp-en-q2',
        question: 'Which word in the passage means "gradual wearing away of soil by water"?',
        options: ['Estuary', 'Erosion', 'Nursery', 'Tangled'],
        correctIndex: 1,
        explanation: '"Erosion" refers to the wearing away of coastal soil by water currents and waves.',
      },
    ],
  },
  {
    id: 'wr-comp-mr-78',
    format: 'comprehension',
    classTier: 'Classes 7–8',
    language: 'marathi',
    title: 'उतारा आकलन: मधमाशा आणि निसर्गाचे चक्र',
    outlineStructure: [
      'उतारा शांतपणे दोनदा वाचून मध्यवर्ती कल्पना समजून घ्या',
      'प्रश्नांतील मुख्य शब्द अधोरेखित करा',
      'उत्तरे स्वतःच्या पूर्ण वाक्यांत व शुद्ध भाषेत लिहा',
      'उताऱ्याला समर्पक छोटे शीर्षक द्या',
    ],
    formatTips: [
      'उताऱ्यातील वाक्ये जशीच्या तशी न उतरवता प्रश्नाच्या गरजेनुसार अचूक उत्तर मांडा.',
    ],
    vocabularySupport: ['परागीभवन', 'अन्नसुरक्षा', 'परिसंस्था', 'अविभाज्य', 'संवर्धन'],
    modelComposition:
      'अपठित उतारा:\nमधमाशा या केवळ मध तयार करणाऱ्या कीटक नसून आपल्या संपूर्ण अन्नसाखळीच्या खऱ्या रक्षक आहेत. फुलांतील मकरंद गोळा करताना मधमाशा एका फुलातील परागकण दुसऱ्या फुलावर पोहोचवतात. या नैसर्गिक प्रक्रियेला "परागीभवन" म्हणतात. जगातील सुमारे सत्तर टक्के फळे, भाज्या आणि तेलबियांचे उत्पादन मधमाशांच्या परागीभवनावरच अवलंबून असते. रासायनिक कीटकनाशकांचा अतिरेकी वापर आणि वृक्षतोड यामुळे मधमाशांच्या संख्येला धोका निर्माण झाला आहे. मधमाशांचे रक्षण करणे म्हणजेच मानवी अन्नसुरक्षेचे रक्षण करणे होय.\n\nआदर्श प्रश्नोत्तरे:\n१) परागीभवन म्हणजे काय?\nउत्तर: फुलांतील मकरंद गोळा करताना मधमाशांमार्फत एका फुलातील परागकण दुसऱ्या फुलावर पोहोचवले जाण्याच्या प्रक्रियेला परागीभवन म्हणतात.\n\n२) मधमाशांच्या संख्येला कोणता धोका निर्माण झाला आहे?\nउत्तर: रासायनिक कीटकनाशकांचा अतिवापर आणि वृक्षतोड यामुळे मधमाशांच्या अस्तित्वाला धोका निर्माण झाला आहे.\n\n३) उताऱ्याला योग्य शीर्षक द्या:\nउत्तर: मधमाशा: निसर्ग आणि अन्नसुरक्षेचे आधारस्तंभ.',
    practiceExercises: [
      {
        id: 'comp-mr-q1',
        question: 'उताऱ्यानुसार फळे व भाज्यांचे उत्पादन मुख्यतः कोणत्या प्रक्रियेवर अवलंबून असते?',
        options: ['रासायनिक फवारणीवर', 'मधमाशांच्या परागीभवनावर', 'कृत्रिम गोदामांवर', 'केवळ पावसावर'],
        correctIndex: 1,
        explanation: 'उताऱ्यात स्पष्ट केल्याप्रमाणे सुमारे ७०% फळे, भाज्या व तेलबियांचे उत्पादन मधमाशांच्या परागीभवनावर अवलंबून असते.',
      },
      {
        id: 'comp-mr-q2',
        question: 'फुलांतील गोड रसाला उताऱ्यात कोणता शब्द वापरला आहे?',
        options: ['परागकण', 'मकरंद', 'अन्नसुरक्षा', 'संवर्धन'],
        correctIndex: 1,
        explanation: 'फुलांतील गोड रसाला "मकरंद" (Nectar) म्हणतात.',
      },
    ],
  },
  {
    id: 'wr-comp-hi-78',
    format: 'comprehension',
    classTier: 'Classes 7–8',
    language: 'hindi',
    title: 'अपठित गद्यांश: आत्मनिर्भरता और स्वावलंबन का महत्व',
    outlineStructure: [
      'गद्यांश का मूल भाव समझना',
      'प्रश्नों के उत्तर संक्षिप्त और सटीक वाक्यों में लिखना',
      'व्याकरणिक प्रश्न (उपसर्ग/प्रत्यय/विलोम) हल करना',
      'उपयुक्त शीर्षक का चयन',
    ],
    formatTips: [
      'गद्यांश के बाहर से काल्पनिक तथ्य न जोड़ें; उत्तर गद्यांश पर ही आधारित रखें।',
    ],
    vocabularySupport: ['स्वावलंबन', 'आत्मविश्वास', 'संकल्प', 'परावलंबी', 'गौरव'],
    modelComposition:
      'अपठित गद्यांश:\nस्वावलंबन का अर्थ है—अपने कार्यों के लिए दूसरों का मुँह न ताककर अपने परिश्रम और बुद्धि पर भरोसा रखना। जो विद्यार्थी अपने दैनिक कार्य, अध्ययन और कठिनाइयों का समाधान स्वयं खोजने का अभ्यास करता है, उसके भीतर अटूट आत्मविश्वास जाग्रत होता है। इतिहास साक्षी है कि संकट के समय परावलंबी व्यक्ति घबरा जाते हैं, जबकि स्वावलंबी व्यक्ति धैर्यपूर्वक नया मार्ग बना लेते हैं। स्वावलंबन से न केवल व्यक्तिगत चरित्र सुदृढ़ होता है, अपितु राष्ट्र भी प्रगति के पथ पर अग्रसर होता है।\n\nआदर्श प्रश्नोत्तर:\n१) स्वावलंबन का क्या अर्थ है?\nउत्तर: दूसरों पर निर्भर न रहकर अपने परिश्रम और बुद्धि के बल पर कार्य करना ही स्वावलंबन है।\n\n२) संकट के समय स्वावलंबी व्यक्ति क्या करते हैं?\nउत्तर: संकट के समय स्वावलंबी व्यक्ति घबराने के बजाय धैर्यपूर्वक नया मार्ग खोज लेते हैं।\n\n३) "स्वावलंबी" का विलोम शब्द गद्यांश से चुनकर लिखिए:\nउत्तर: परावलंबी।\n\n४) गद्यांश का उपयुक्त शीर्षक:\nउत्तर: स्वावलंबन: सफलता की कुंजी।',
    practiceExercises: [
      {
        id: 'comp-hi-q1',
        question: 'गद्यांश के अनुसार किस प्रकार के व्यक्ति संकट आने पर घबरा जाते हैं?',
        options: ['स्वावलंबी व्यक्ति', 'परावलंबी (दूसरों पर निर्भर) व्यक्ति', 'परिश्रमी छात्र', 'धैर्यवान व्यक्ति'],
        correctIndex: 1,
        explanation: 'गद्यांश के अनुसार संकट के समय परावलंबी व्यक्ति घबरा जाते हैं.',
      },
      {
        id: 'comp-hi-q2',
        question: '"आत्मविश्वास" किस अभ्यास से जाग्रत होता है?',
        options: [
          'अपने कार्य दूसरों पर छोड़ने से',
          'अपने अध्ययन व कठिनाइयों का समाधान स्वयं खोजने के अभ्यास से',
          'परीक्षा टालने से',
          'केवल विश्राम करने से',
        ],
        correctIndex: 1,
        explanation: 'स्वयं परिश्रम और समाधान खोजने के अभ्यास से अटूट आत्मविश्वास जाग्रत होता है.',
      },
    ],
  },

  // ================= 14. PRECIS & SUMMARY WRITING =================
  {
    id: 'wr-precis-en-910',
    format: 'precis_summary',
    classTier: 'Classes 9–10',
    language: 'english',
    title: 'Precis & Summary Writing: Digital Hygiene and Focused Study Habits (1/3rd Length)',
    outlineStructure: [
      'Give a crisp Title reflecting the core thesis',
      'Remove examples, repetitions, quotations, and decorative adjectives',
      'Condense into exactly one-third (1/3rd) of the original word count in Third Person',
      'Record the final Word Count inside brackets at the bottom',
    ],
    formatTips: [
      'A Precis must NEVER include your personal opinion or direct speech ("I", "we", "you").',
      'Keep the word count strictly within ±5 words of one-third of the original passage.',
    ],
    vocabularySupport: ['concise', 'distraction', 'productivity', 'mindful', 'synthesis'],
    modelComposition:
      'ORIGINAL PASSAGE (135 Words):\nModern digital devices offer students instant access to dictionaries, science simulations, and global libraries. However, constant notifications from social media and games fragment human attention deeply. Research shows that whenever a learner checks a phone message in the middle of solving a mathematics problem, the brain takes nearly fifteen minutes to regain its previous depth of concentration. Over time, this habit of multitasking produces mental fatigue and shallow retention. Students can harness technology wisely by practising digital hygiene: keeping phones in another room during fixed study blocks, disabling non-essential alerts, and using screens purposefully for scheduled research rather than passive scrolling. Balanced discipline turns technology from a noisy distraction into a powerful academic ally.\n\nMODEL PRECIS (45 Words — Exactly 1/3rd):\nTitle: Digital Hygiene for Academic Focus\n\nWhile digital tools aid learning, frequent notifications disrupt concentration, cause mental fatigue, and weaken memory retention. By silencing alerts, separating phones during study hours, and using screens purposefully, students can prevent distraction and transform technology into an effective educational support. (42 Words)',
  },
  {
    id: 'wr-precis-mr-910',
    format: 'precis_summary',
    classTier: 'Classes 9–10',
    language: 'marathi',
    title: 'सारांश लेखन: वेळेचे नियोजन आणि विद्यार्थिदशेतील यश (१/३ सारांश)',
    outlineStructure: [
      'मूळ उताऱ्याचे काळजीपूर्वक वाचन व मुख्य मुद्द्यांची नोंद',
      'अनावश्यक उदाहरणे, अलंकारिक शब्द व पुनरावृत्ती वगळणे',
      'मूळ उताऱ्याच्या एक-तृतीयांश (१/३) शब्दांत स्वतःच्या भाषेत मांडणी',
      'समर्पक शीर्षक देणे',
    ],
    formatTips: [
      'सारांश लेखनात मूळ उताऱ्यातील वाक्ये जशीच्या तशी न जोडता विचार स्वतःच्या मोजक्या शब्दांत मांडा.',
      'सारांशाच्या सुरुवातीला मध्यवर्ती कल्पनेवर आधारित छोटे शीर्षक आवश्यक द्या.',
    ],
    vocabularySupport: ['सारांश', 'एक-तृतीयांश', 'वेळोवेळी', 'शिस्त', 'मध्यवर्ती कल्पना'],
    modelComposition:
      'मूळ उतारा (१०५ शब्द):\nविद्यार्थिदशेत वेळेचे अचूक नियोजन करणे हा यशाचा सर्वात भक्कम पाया आहे. दिवसाचे चोवीस तास सर्वांनाच समान मिळतात; परंतु जे विद्यार्थी अभ्यास, खेळ, छंद आणि विश्रांती यांचा योग्य समतोल राखतात तेच परीक्षेत व जीवनात आघाडीवर राहतात. आजचा अभ्यास उद्यावर ढकलण्याच्या सवयीमुळे परीक्षेच्या काळात अनावश्यक ताण व भीती निर्माण होते. याउलट दैनंदिन वेळापत्रक पाळल्यास कठीण विषयही सोपे वाटू लागतात आणि आत्मविश्वास वाढतो. म्हणूनच वेळेचा अपव्यय टाळून प्रत्येक क्षणाचा सदुपयोग करणे आवश्यक आहे.\n\nआदर्श १/३ सारांश (३५ शब्द):\nशीर्षक: वेळेचे नियोजन — यशाची गुरुकिल्ली\n\nविद्यार्थ्यांनी दैनंदिन वेळापत्रक आखून अभ्यास, खेळ व विश्रांती यांचा समतोल राखल्यास परीक्षेचा ताण टळतो व आत्मविश्वास वाढतो. काम पुढे न ढकलता वेळेचा सदुपयोग केल्यानेच जीवनात निश्चित यश मिळते. (३२ शब्द)',
  },
  {
    id: 'wr-precis-hi-910',
    format: 'precis_summary',
    classTier: 'Classes 9–10',
    language: 'hindi',
    title: 'सार / संक्षेपण लेखन: मातृभाषा और बहुभाषिक कौशल का महत्व (१/३ संक्षेपण)',
    outlineStructure: [
      'मूल गद्यांश के केंद्रीय भाव की पहचान',
      'उदाहरण, उद्धरण और दोहराव को हटाना',
      'मूल शब्दों के एक-तिहाई (१/३) शब्दों में अन्य पुरुष में लेखन',
      'संक्षिप्त शीर्षक एवं शब्द-संख्या उल्लेख',
    ],
    formatTips: [
      'संक्षेपण सदैव एक ही अनुच्छेद और लगभग एक-तिहाई शब्दों में होना चाहिए।',
    ],
    vocabularySupport: ['संक्षेपण', 'केंद्रीय भाव', 'मातृभाषा', 'अभिव्यक्ति', 'सारगर्भित'],
    modelComposition:
      'मूल गद्यांश (१०८ शब्द):\nमातृभाषा किसी भी बालक के चिंतन, कल्पना और भावनाओं की प्रथम पाठशाला होती है। जब विद्यार्थी अपनी मातृभाषा में विज्ञान और गणित की मूलभूत अवधारणाएँ समझता है, तो उसकी तार्किक नींव अत्यंत सुदृढ़ बनती है। इसके साथ ही अन्य भारतीय भाषाओं तथा अंग्रेजी का ज्ञान उसे व्यापक विश्व से संवाद करने की क्षमता प्रदान करता है। अपनी भाषा की जड़ों से जुड़े रहकर अन्य भाषाओं को सीखना ही सच्ची बहुभाषिक शिक्षा है, जो व्यक्तित्व को आत्मविश्वास और सांस्कृतिक गौरव से समृद्ध करती है।\n\nआदर्श १/३ संक्षेपण (३६ शब्द):\nशीर्षक: मातृभाषा और बहुभाषिक शिक्षा\n\nमातृभाषा बालक के मौलिक चिंतन और विषयों की गहरी समझ की आधारशिला है। मातृभाषा में मजबूत नींव के साथ अन्य भाषाओं का ज्ञान विद्यार्थी में वैश्विक संवाद-क्षमता, आत्मविश्वास और सांस्कृतिक गौरव का विकास करता है। (३५ शब्द)',
  },
];

export function getWritingEntryTierRange(tier: WritingClassTier): { minClass: number; maxClass: number } {
  switch (tier) {
    case 'Classes 1–3':
      return { minClass: 1, maxClass: 3 };
    case 'Classes 4–6':
      return { minClass: 4, maxClass: 6 };
    case 'Classes 7–8':
      return { minClass: 7, maxClass: 8 };
    case 'Classes 9–10':
      return { minClass: 9, maxClass: 10 };
  }
}

export function getWritingEntryExercises(entry: WritingGuideEntry): WritingPracticeExercise[] {
  if (entry.practiceExercises && entry.practiceExercises.length > 0) {
    return entry.practiceExercises;
  }
  const fmtMeta = WRITING_FORMATS.find((f) => f.id === entry.format);
  if (entry.language === 'marathi') {
    return [
      {
        id: `${entry.id}-q1`,
        question: `"${entry.title}" (${fmtMeta?.marathi || entry.format}) लिहिताना खालीलपैकी कोणता नियम सर्वात महत्त्वाचा आहे?`,
        options: [
          `${entry.formatTips[0] || 'मुद्देसूद मांडणी व शुद्ध विरामचिन्हांचा वापर करावा.'}`,
          'कोणताही आराखडा न बनवता विस्कळीत वाक्ये लिहावीत.',
          'विषयाशी संबंध नसलेली माहिती भरावी.',
          'विरामचिन्हे पूर्णपणे वगळावीत.',
        ],
        correctIndex: 0,
        explanation: `${fmtMeta?.marathi || 'लेखन'} प्रकारात "${entry.formatTips[0]}" हा नियम पाळल्यास पूर्ण गुण मिळतात.`,
      },
      {
        id: `${entry.id}-q2`,
        question: `या लेखनात प्रभावी भाषा वापरण्यासाठी खालीलपैकी कोणता शब्दसंग्रह उपयुक्त ठरेल?`,
        options: [
          entry.vocabularySupport.slice(0, 3).join(', '),
          'अशुद्ध व अपूर्ण शब्द',
          'केवळ इंग्रजी आकडे',
          'यापैकी नाही',
        ],
        correctIndex: 0,
        explanation: `"${entry.vocabularySupport.join(', ')}" या समर्पक शब्दांमुळे लेखनाचा दर्जा उंचावतो.`,
      },
    ];
  }
  if (entry.language === 'hindi') {
    return [
      {
        id: `${entry.id}-q1`,
        question: `"${entry.title}" (${fmtMeta?.hindi || entry.format}) के आदर्श प्रारूप के लिए सबसे आवश्यक नियम कौन-सा है?`,
        options: [
          `${entry.formatTips[0] || 'स्पष्ट रूपरेखा और शुद्ध वर्तनी का प्रयोग करें।'}`,
          'बिना किसी क्रम के अधूरे वाक्य लिखना',
          'शीर्षक और विराम-चिह्न छोड़ देना',
          'केवल एक ही शब्द बार-बार दोहराना',
        ],
        correctIndex: 0,
        explanation: `${fmtMeta?.hindi || 'लेखन'} में "${entry.formatTips[0]}" का पालन करने से प्रस्तुति प्रभावशाली बनती है.`,
      },
      {
        id: `${entry.id}-q2`,
        question: `इस विषय की प्रस्तुति को समृद्ध बनाने के लिए उपयुक्त शब्द-समूह चुनिए:`,
        options: [
          entry.vocabularySupport.slice(0, 3).join(', '),
          'अस्पष्ट एवं अशुद्ध शब्द',
          'विषय से असंबंधित शब्द',
          'इनमें से कोई नहीं',
        ],
        correctIndex: 0,
        explanation: `"${entry.vocabularySupport.join(', ')}" शब्दावली विषय को सटीक और सारगर्भित बनाती है.`,
      },
    ];
  }
  return [
    {
      id: `${entry.id}-q1`,
      question: `Which format rule is essential when writing "${entry.title}" (${fmtMeta?.label || entry.format})?`,
      options: [
        entry.formatTips[0] || 'Follow a structured outline with clear paragraphing.',
        'Skip the heading, date, and punctuation marks completely.',
        'Mix unrelated topics inside a single sentence.',
        'Use slang abbreviations instead of full sentences.',
      ],
      correctIndex: 0,
      explanation: `In board and school assessments for ${fmtMeta?.label || entry.format}, following "${entry.formatTips[0]}" ensures full format marks.`,
    },
    {
      id: `${entry.id}-q2`,
      question: `Which vocabulary set best elevates a composition on "${entry.title}"?`,
      options: [
        entry.vocabularySupport.slice(0, 3).join(', '),
        'stuff, thing, nice, okay',
        'unpunctuated fragments only',
        'unrelated numbers',
      ],
      correctIndex: 0,
      explanation: `Using precision vocabulary such as "${entry.vocabularySupport.join(', ')}" strengthens clarity and expression.`,
    },
  ];
}

