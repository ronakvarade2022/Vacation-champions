export type WritingFormatId =
  | 'essay'
  | 'paragraph'
  | 'letter'
  | 'story'
  | 'notice'
  | 'speech'
  | 'application'
  | 'creative_writing';

export type WritingClassTier = 'Classes 1–3' | 'Classes 4–6' | 'Classes 7–8' | 'Classes 9–10';

export type WritingLanguageId = 'english' | 'marathi' | 'hindi';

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
}

export const WRITING_FORMATS: { id: WritingFormatId; label: string; marathi: string; hindi: string }[] = [
  { id: 'essay', label: 'Essay', marathi: 'निबंध', hindi: 'निबंध' },
  { id: 'paragraph', label: 'Paragraph', marathi: 'परिच्छेद लेखन', hindi: 'अनुच्छेद लेखन' },
  { id: 'letter', label: 'Letter (Formal & Informal)', marathi: 'पत्रलेखन', hindi: 'पत्र लेखन' },
  { id: 'story', label: 'Story', marathi: 'कथा लेखन', hindi: 'कहानी लेखन' },
  { id: 'notice', label: 'Notice', marathi: 'सूचना फलक', hindi: 'सूचना लेखन' },
  { id: 'speech', label: 'Speech', marathi: 'भाषण लेखन', hindi: 'भाषण लेखन' },
  { id: 'application', label: 'Application', marathi: 'अर्ज लेखन', hindi: 'प्रार्थना-पत्र' },
  { id: 'creative_writing', label: 'Creative Writing', marathi: 'सृजनात्मक लेखन', hindi: 'सृजनात्मक लेखन' },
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
];
