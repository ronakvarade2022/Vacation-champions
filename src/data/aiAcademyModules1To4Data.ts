import { AcademyLessonRichData } from './aiAcademyTypes';

export const AI_ACADEMY_LESSONS_1_TO_12: Record<string, AcademyLessonRichData> = {
  'ai-les-1': {
    lessonId: 'ai-les-1',
    classBand: 'Classes 3–10 · Foundation',
    diagramTitle: 'Traditional Fixed-Rule Code vs. Pattern-Learning AI System',
    visualSteps: [
      { label: 'Step 1 · Input Data', detail: 'AI receives examples such as photos, speech waveforms, or map traffic data.' },
      { label: 'Step 2 · Pattern Learning', detail: 'Instead of fixed if-else rules, the model finds statistical features inside the data.' },
      { label: 'Step 3 · Smart Prediction', detail: 'When a brand-new input arrives, the AI predicts the best answer or action.' },
    ],
    localized: {
      English: {
        title: 'What is Artificial Intelligence?',
        subtitle: 'How machines learn from patterns instead of rigid step-by-step instructions',
        introduction:
          'Welcome to Lesson 1 of the AI Learning Academy! Every day, millions of students talk to voice assistants, check shortest school routes on maps, and watch helpful study recommendations. Behind all of these smart tools sits Artificial Intelligence, or AI.',
        simpleExplanation:
          'A regular calculator follows strict human-written rules: press 5 + 5 and it always outputs 10, never learning anything new. Artificial Intelligence is different. We give an AI computer thousands of real examples, and it discovers patterns on its own so it can recognize new faces, understand spoken questions, and solve unfamiliar problems.',
        topics: [
          {
            topicTitle: '1. Fixed Rules vs. Learning from Patterns',
            explanation:
              'Traditional software behaves like a cooking recipe that cannot change a single ingredient. AI software acts like a keen student who practices many sample questions and learns the underlying concept.',
            example: 'A spell-checker built with rules checks a dictionary list, while an AI writing helper understands context to distinguish "their" from "there".',
          },
          {
            topicTitle: '2. How AI Perceives, Reasons, and Acts',
            explanation:
              'Modern AI systems work in three stages: first they sense input (text, voice, or camera images), next they analyze patterns using mathematical models, and finally they produce a useful decision or reply.',
            example: 'When you ask a voice assistant "Will it rain in Pune today?", it converts speech to text, checks live weather data, and speaks the forecast.',
          },
          {
            topicTitle: '3. Everyday AI Around Students',
            explanation:
              'AI is already woven into education, transport, healthcare, and communication—helping translate regional languages, block spam messages, and personalize revision practice.',
            example: 'Google Maps estimates school bus arrival times by analyzing live traffic speed across thousands of vehicles.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Smart Email Spam Filter',
            scenario: 'Your inbox receives 50 messages a day, including suspicious lottery scams.',
            howItWorks: 'The AI scans word patterns, sender history, and suspicious links learned from millions of past spam reports, moving risky mail out of sight automatically.',
          },
          {
            title: 'Demonstration 2: Voice Homework Helper',
            scenario: 'A student speaks a science question into a tablet microphone.',
            howItWorks: 'Audio AI transcribes the voice, NLP identifies the science concept, and the assistant delivers an age-appropriate explanation.',
          },
        ],
        keyPoints: [
          'Artificial Intelligence enables software to perform tasks that usually require human thinking.',
          'Unlike rigid programs, AI learns patterns from real-world examples and adapts to new inputs.',
          'AI works across perception (seeing/hearing), reasoning (finding patterns), and prediction.',
          'Voice assistants, map routing, translation tools, and spam filters are everyday AI systems.',
        ],
        summary:
          'Artificial Intelligence transforms computers from fixed calculators into pattern-learning assistants that perceive data, recognize trends, and help people solve everyday problems.',
        revision: {
          quickRecap: 'Remember the core formula: Data + Pattern Learning = Intelligent Prediction.',
          glossary: [
            { term: 'Artificial Intelligence (AI)', meaning: 'Technology enabling machines to learn, reason, and solve problems like humans.' },
            { term: 'Pattern Recognition', meaning: 'Finding recurring shapes, sounds, or trends inside large amounts of data.' },
            { term: 'Hardcoded Program', meaning: 'Software that only follows fixed instructions written step-by-step by a coder.' },
          ],
          memoryTip: 'Think of AI as a student learning from practice papers, whereas a normal program is a calculator following one fixed formula.',
        },
        practiceActivity: {
          title: 'AI Detective Scavenger Hunt at Home',
          steps: [
            'List 5 digital apps or devices used by your family today (phone camera, maps, YouTube, email, smart TV).',
            'Write down which part of each app guesses, recommends, or recognizes something automatically.',
            'Compare one AI feature (like voice search) with one non-AI tool (like a wall clock) and explain why.',
          ],
          reflectionQuestion: 'Which AI tool helps your school studies the most, and what kind of data do you think it learns from?',
        },
        visualCaption: 'Comparison of rigid rule-based computing versus pattern-learning Artificial Intelligence and everyday applications.',
        visualAccessibilityDescription: 'Diagram showing traditional software taking rules plus data to produce fixed answers, contrasted with AI taking examples and data to train a learning model that predicts outcomes for voice assistants, navigation maps, and email filters.',
      },
      Marathi: {
        title: 'कृत्रिम बुद्धिमत्ता (AI) म्हणजे काय?',
        subtitle: 'ठराविक नियमांऐवजी अनुभवातून आणि नमुन्यांमधून शिकणारे संगणक',
        introduction:
          'AI लर्निंग अकादमीच्या पहिल्या पाठात तुमचे स्वागत आहे! आपण रोज मोबाइलवर आवाज देऊन माहिती शोधतो, नकाशावर शाळेचा जवळचा रस्ता पाहतो किंवा अभ्यासाला उपयोगी व्हिडिओ पाहतो. या सर्व स्मार्ट सुविधांच्या मागे कृत्रिम बुद्धिमत्ता म्हणजेच Artificial Intelligence काम करत असते.',
        simpleExplanation:
          'साधे कॅल्क्युलेटर फक्त माणसाने लिहिलेल्या ठराविक नियमांनुसार चालते; ५ अधिक ५ दाबले की ते नेहमी १० दाखवते आणि स्वतःहून नवीन काहीच शिकत नाही. मात्र कृत्रिम बुद्धिमत्ता वेगळी असते. आपण संगणकाला हजारो उदाहरणे देतो आणि त्यातून संगणक स्वतः नमुने ओळखायला शिकतो, ज्यामुळे तो नवीन चित्रे ओळखू शकतो आणि प्रश्नांची अचूक उत्तरे देऊ शकतो.',
        topics: [
          {
            topicTitle: '१. ठराविक नियम विरुद्ध नमुन्यांमधून शिक्षण',
            explanation:
              'पारंपरिक संगणक प्रोग्रॅम एका ठरलेल्या पाककृतीसारखा असतो, जो एकही पायरी स्वतःहून बदलू शकत नाही. याउलट, AI प्रणाली एखाद्या हुशार विद्यार्थिनीसारखी अनेक सराव उदाहरणे पाहून मूळ संकल्पना समजून घेते.',
            example: 'साधी शब्दसूची फक्त स्पेलिंग तपासते, पण AI वाक्याचा अर्थ लक्षात घेऊन योग्य शब्द सुचवतो.',
          },
          {
            topicTitle: '२. AI माहिती कशी समजतो आणि निर्णय कसा घेतो?',
            explanation:
              'कोणतीही AI प्रणाली तीन टप्प्यांत काम करते: प्रथम ती मजकूर, आवाज किंवा कॅमेऱ्यातील चित्र स्वीकारते, नंतर त्यातील नमुने तपासते आणि शेवटी उपयोगी निर्णय किंवा उत्तर देते.',
            example: 'तुम्ही आवाज देऊन विचारले की आज पुण्यात पाऊस पडेल का, तर AI आवाज ओळखून हवामान माहिती तपासतो आणि उत्तर सांगतो.',
          },
          {
            topicTitle: '३. आपल्या दैनंदिन जीवनातील AI',
            explanation:
              'शिक्षण, वाहतूक, आरोग्य आणि संवादात AI आपली खूप मदत करतो. भाषांतर करणे, बनावट ईमेल बाजूला काढणे आणि अभ्यासाचा वेग सांभाळणे ही कामे AI सहज करतो.',
            example: 'रस्त्यावरील हजारो वाहनांचा वेग तपासून गुगल मॅप्स शाळेची बस किती वेळात पोहोचेल याचा अचूक अंदाज वर्तवतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: स्मार्ट ईमेल स्पॅम फिल्टर',
            scenario: 'दररोज इनबॉक्समध्ये अनेक संदेश येतात, त्यातील काही फसव्या जाहिराती असतात.',
            howItWorks: 'जुन्या लाखो फसव्या ईमेलमधून शिकलेल्या शब्दांचे नमुने तपासून AI आपोआप संशयास्पद ईमेल स्पॅम फोल्डरमध्ये बाजूला करतो.',
          },
          {
            title: 'प्रात्यक्षिक २: बोलणारा अभ्यास मदतनीस',
            scenario: 'विद्यार्थी मायक्रोफोनवर विज्ञानाचा प्रश्न विचारतो.',
            howItWorks: 'प्रथम आवाज अक्षरांत रूपांतरित होतो, नंतर भाषेचा अर्थ समजून घेऊन वयानुसार सोपे उत्तर दिले जाते.',
          },
        ],
        keyPoints: [
          'कृत्रिम बुद्धिमत्ता संगणकाला मानवी विचारांसारखी कामे करण्याची क्षमता देते.',
          'ठराविक कोडऐवजी AI प्रत्यक्ष उदाहरणांतील नमुन्यांवरून नवीन परिस्थिती हाताळायला शिकतो.',
          'माहिती ओळखणे, विश्लेषण करणे आणि अचूक अंदाज बांधणे हे AI चे तीन प्रमुख टप्पे आहेत.',
          'व्हॉइस असिस्टंट, स्मार्ट नकाशे, भाषांतर आणि स्पॅम फिल्टर ही AI ची दैनंदिन उदाहरणे आहेत.',
        ],
        summary:
          'कृत्रिम बुद्धिमत्ता म्हणजे संगणकाला फक्त आकडेमोड न करता अनुभवातून शिकण्याची आणि विद्यार्थ्यांना व समाजाला स्मार्ट मदत करण्याची क्षमता देणारे विज्ञान.',
        revision: {
          quickRecap: 'लक्षात ठेवा: भरपूर उदाहरणे + नमुना ओळख = स्मार्ट अंदाज.',
          glossary: [
            { term: 'कृत्रिम बुद्धिमत्ता (AI)', meaning: 'यंत्रांना शिकण्याची, तर्क करण्याची आणि निर्णय घेण्याची क्षमता देणारे तंत्रज्ञान.' },
            { term: 'नमुना ओळख (Pattern Recognition)', meaning: 'मोठ्या माहितीतील सारखेपणा, आकार किंवा आवाज ओळखण्याची प्रक्रिया.' },
            { term: 'ठराविक प्रोग्रॅम', meaning: 'केवळ माणसाने लिहिलेल्या निश्चित आज्ञांनुसार चालणारी संगणक प्रणाली.' },
          ],
          memoryTip: 'साधा प्रोग्रॅम म्हणजे ठरलेले सूत्र वापरणारे कॅल्क्युलेटर, तर AI म्हणजे सराव करून कौशल्य वाढवणारा विद्यार्थी!',
        },
        practiceActivity: {
          title: 'घरातील AI शोध मोहीम',
          steps: [
            'आज घरात वापरलेल्या ५ डिजिटल साधनांची किंवा अ‍ॅप्सची यादी करा.',
            'त्यातील कोणती सोय स्वतःहून अंदाज लावते किंवा शिफारस करते ते लिहा.',
            'बिन-AI साधन (उदा. भिंतीवरचे घड्याळ) आणि AI साधन (उदा. व्हॉइस सर्च) यांतील फरक वहीत नोंदवा.',
          ],
          reflectionQuestion: 'तुमच्या शालेय अभ्यासात कोणते AI साधन सर्वाधिक उपयोगी ठरते आणि ते कोणत्या माहितीतून शिकत असेल?',
        },
        visualCaption: 'ठराविक नियमांवर चालणारा संगणक आणि नमुन्यांतून शिकणारी AI प्रणाली यांतील फरकाची आकृती.',
        visualAccessibilityDescription: 'ही आकृती पारंपरिक संगणक प्रोग्रॅम आणि नमुन्यांतून शिकणारी कृत्रिम बुद्धिमत्ता यांतील फरक तसेच व्हॉइस असिस्टंट व स्मार्ट नकाशांची उदाहरणे स्पष्ट करते.',
      },
      Hindi: {
        title: 'कृत्रिम बुद्धिमत्ता (AI) क्या है?',
        subtitle: 'तय नियमों के बजाय अनुभव और पैटर्न से सीखने वाली मशीनें',
        introduction:
          'AI लर्निंग अकादमी के पहले पाठ में आपका स्वागत है! आज छात्र रोज़ाना वॉइस असिस्टेंट से सवाल पूछते हैं, मैप्स पर सही रास्ता देखते हैं और स्मार्ट पढ़ाई उपकरणों का उपयोग करते हैं। इन सभी स्मार्ट तकनीकों के पीछे कृत्रिम बुद्धिमत्ता यानी Artificial Intelligence काम करती है।',
        simpleExplanation:
          'एक सामान्य कैलकुलेटर केवल मनुष्य द्वारा लिखे गए पक्के नियमों का पालन करता है—5 + 5 दबाने पर वह हमेशा 10 दिखाएगा, लेकिन खुद से कुछ नया नहीं सीखेगा। इसके विपरीत, कृत्रिम बुद्धिमत्ता को हज़ारों उदाहरण दिए जाते हैं जिनसे वह पैटर्न पहचानना सीखती है और नई तस्वीरों, आवाज़ों व सवालों को समझ सकती है।',
        topics: [
          {
            topicTitle: '1. तय नियम बनाम पैटर्न से सीखना',
            explanation:
              'पारंपरिक कंप्यूटर प्रोग्राम एक पक्की रेसिपी की तरह होता है जो एक भी कदम नहीं बदल सकता। जबकि AI एक जिज्ञासु छात्र की तरह अनेक अभ्यास उदाहरण देखकर मुख्य नियम खुद समझ लेता है।',
            example: 'साधारण डिक्शनरी जांच केवल शब्द की वर्तनी देखती है, जबकि AI वाक्य का संदर्भ समझकर सही शब्द सुझाता है।',
          },
          {
            topicTitle: '2. AI जानकारी कैसे समझता और निर्णय लेता है?',
            explanation:
              'आधुनिक AI तीन चरणों में काम करता है: पहले वह टेक्स्ट, आवाज़ या कैमरे से डेटा प्राप्त करता है, फिर गणितीय मॉडल से पैटर्न खोजता है और अंत में सटीक उत्तर या निर्णय देता है।',
            example: 'जब आप पूछते हैं "क्या आज बारिश होगी?", तो AI आपकी आवाज़ को समझकर मौसम का डेटा जांचता है और जवाब देता है।',
          },
          {
            topicTitle: '3. छात्रों के दैनिक जीवन में AI',
            explanation:
              'शिक्षा, परिवहन, स्वास्थ्य और भाषा अनुवाद में AI बड़ी मदद करता है। यह स्पैम ईमेल रोकता है, भाषाओं का अनुवाद करता है और पढ़ाई में सहायता करता है।',
            example: 'सड़क पर चलती हज़ारों गाड़ियों की गति देखकर मैप्स ऐप सही पहुंचने का समय बताता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: स्मार्ट ईमेल स्पैम फ़िल्टर',
            scenario: 'आपके इनबॉक्स में रोज़ 50 ईमेल आते हैं जिनमें कुछ नकली इनाम के संदेश भी होते हैं।',
            howItWorks: 'AI लाखों पुराने स्पैम संदेशों के शब्दों और लिंक के पैटर्न को पहचानकर संदिग्ध ईमेल को अपने आप अलग कर देता है।',
          },
          {
            title: 'प्रदर्शन 2: बोलकर पढ़ाई में मदद',
            scenario: 'एक छात्र टैबलेट के माइक में विज्ञान का प्रश्न बोलता है।',
            howItWorks: 'AI आवाज़ को शब्दों में बदलता है, मुख्य विषय पहचानता है और आसान भाषा में समझाता है।',
          },
        ],
        keyPoints: [
          'कृत्रिम बुद्धिमत्ता कंप्यूटर को ऐसे कार्य करने की क्षमता देती है जिनमें मानवीय समझ की ज़रूरत होती है।',
          'स्थिर नियमों के बजाय AI उदाहरणों से पैटर्न सीखकर नए हालात के अनुसार ढल जाता है।',
          'डेटा देखना/सुनना, पैटर्न खोजना और भविष्यवाणी करना AI के तीन मुख्य चरण हैं।',
          'वॉइस असिस्टेंट, मैप्स नेविगेशन, अनुवाद और स्पैम फ़िल्टर इसके प्रमुख उदाहरण हैं।',
        ],
        summary:
          'कृत्रिम बुद्धिमत्ता कंप्यूटर को साधारण कैलकुलेटर से आगे बढ़ाकर एक ऐसा सीखने वाला सहायक बनाती है जो डेटा से पैटर्न पहचानकर समस्याओं को हल करता है।',
        revision: {
          quickRecap: 'मुख्य सूत्र याद रखें: डेटा + पैटर्न सीखना = स्मार्ट भविष्यवाणी।',
          glossary: [
            { term: 'कृत्रिम बुद्धिमत्ता (AI)', meaning: 'मशीनों को सीखने, तर्क करने और निर्णय लेने की क्षमता देने वाली तकनीक।' },
            { term: 'पैटर्न पहचान', meaning: 'बड़े डेटा में छिपी समानताओं, ध्वनियों या आकृतियों को खोजना।' },
            { term: 'स्थिर प्रोग्राम', meaning: 'केवल कोड में पहले से लिखे गए तय निर्देशों को चलाने वाला सॉफ्टवेयर।' },
          ],
          memoryTip: 'साधारण प्रोग्राम एक तय सूत्र वाला कैलकुलेटर है, और AI अभ्यास पत्रों से सीखने वाला छात्र!',
        },
        practiceActivity: {
          title: 'घर में AI खोज गतिविधि',
          steps: [
            'आज आपके परिवार द्वारा उपयोग किए गए 5 डिजिटल ऐप्स या उपकरणों की सूची बनाएं।',
            'लिखें कि उनमें से कौन-सा फीचर अपने आप अनुमान लगाता है या सुझाव देता है।',
            'एक बिना AI वाले यंत्र (जैसे दीवार घड़ी) और एक AI उपकरण (जैसे वॉइस सर्च) की तुलना करें।',
          ],
          reflectionQuestion: 'आपकी पढ़ाई में कौन-सा AI टूल सबसे उपयोगी है और वह किस प्रकार के डेटा से सीखता होगा?',
        },
        visualCaption: 'पारंपरिक नियम-आधारित प्रोग्रामिंग और पैटर्न-सीखने वाले AI मॉडल की तुलना।',
        visualAccessibilityDescription: 'चित्र जिसमें पारंपरिक सॉफ्टवेयर को तय नियमों से उत्तर देते हुए और AI मॉडल को डेटा से पैटर्न सीखकर वॉइस असिस्टेंट व मैप्स में उपयोग होते हुए दिखाया गया है।',
      },
    },
  },

  'ai-les-2': {
    lessonId: 'ai-les-2',
    classBand: 'Classes 3–10 · Foundation',
    diagramTitle: 'Biological Brain Neuron vs. Artificial Neural Network Layer',
    visualSteps: [
      { label: 'Step 1 · Inputs & Dendrites', detail: 'Biological dendrites receive signals; artificial neurons receive numerical inputs (x₁, x₂, x₃).' },
      { label: 'Step 2 · Weights & Soma', detail: 'Each connection has an importance weight; the neuron sums weighted signals together.' },
      { label: 'Step 3 · Axon & Output', detail: 'An activation decision fires a clear output prediction to the next layer.' },
    ],
    localized: {
      English: {
        title: 'Human Brain vs. Computer Brain',
        subtitle: 'How 86 billion biological neurons inspired Artificial Neural Networks',
        introduction:
          'Have you ever wondered how you recognize your friend’s face in half a second, yet struggle to multiply two 6-digit numbers in your head, while a pocket calculator does the exact opposite? Understanding that difference reveals why AI works the way it does!',
        simpleExplanation:
          'Inside your head sit nearly 86 billion living nerve cells called neurons, linked together by trillions of connections called synapses. Computers instead use billions of microscopic silicon switches called transistors. While computers perform math lightning-fast, engineers copied the brain’s interconnected web to build Artificial Neural Networks so machines could recognize handwriting, animals, and voices.',
        topics: [
          {
            topicTitle: '1. Biological Neurons & Synapses',
            explanation:
              'A biological neuron takes electrical chemical signals through branches called dendrites, processes them inside the cell body, and sends an impulse down the axon to neighboring neurons.',
            example: 'When you touch a hot teacup, sensory neurons fire immediately to warn your brain and pull your hand back.',
          },
          {
            topicTitle: '2. Silicon Microchips & Transistors',
            explanation:
              'A computer processor runs on binary 1s and 0s switching billions of times per second. It never gets sleepy or bored, making it unbeatable at fast arithmetic and data storage.',
            example: 'A modern computer can sort one million exam roll numbers alphabetically in less than a tenth of a second.',
          },
          {
            topicTitle: '3. Artificial Neural Networks (ANNs)',
            explanation:
              'An Artificial Neural Network arranges software nodes into Input, Hidden, and Output layers. Each link carries a numeric weight that strengthens whenever the network learns the right answer.',
            example: 'When reading handwritten digits (0–9), the input layer checks pixel darkness and the output layer scores which digit matches best.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Recognizing Handwritten Digits',
            scenario: 'Two students write the number "7" differently—one with a crossbar, one without.',
            howItWorks: 'Hidden neural layers detect slanted strokes and top corners across diverse training examples, recognizing both styles as "7".',
          },
          {
            title: 'Demonstration 2: Human Empathy vs. Machine Speed',
            scenario: 'Comforting a nervous classmate before an exam versus grading 1,000 OMR sheets.',
            howItWorks: 'Human brains lead in empathy, values, and creativity; computer chips lead in tireless speed and zero arithmetic fatigue.',
          },
        ],
        keyPoints: [
          'The human brain contains roughly 86 billion biological neurons linked by trillions of synapses.',
          'Computers use silicon transistors for lightning-fast calculations without fatigue.',
          'Humans excel at common sense, empathy, creativity, and moral judgment.',
          'Artificial Neural Networks use Input, Hidden, and Output layers inspired by brain neurons.',
        ],
        summary:
          'Human brains and silicon chips have complementary superpowers: by modeling Artificial Neural Networks after brain neurons, AI combines computer speed with human-inspired pattern learning.',
        revision: {
          quickRecap: 'Brain = ~86 Billion Neurons (Creativity & Empathy) | Computer = Transistors + Neural Nets (Speed & Pattern Math).',
          glossary: [
            { term: 'Neuron', meaning: 'A nerve cell that receives, processes, and passes electrical information.' },
            { term: 'Synapse', meaning: 'The tiny junction where signals pass from one brain neuron to another.' },
            { term: 'Artificial Neural Network', meaning: 'Layered software nodes with adjustable weights modeled after the brain.' },
          ],
          memoryTip: 'Dendrites act like Inputs, the Cell Body sums signals like a Hidden Node, and the Axon delivers the Output!',
        },
        practiceActivity: {
          title: 'Build a Paper-Cup Neural Signal Chain',
          steps: [
            'Draw a simple 3-layer network on notebook paper: 3 Input circles (Ears, Fur, Tail), 2 Hidden circles, and 2 Output circles (Cat, Dog).',
            'Assign high weights (+2) from "Purrs" to "Cat" and low weights (0) to "Dog".',
            'Test different animal clues and add the scores to see which Output node wins!',
          ],
          reflectionQuestion: 'Why is it important for humans to keep final moral decisions even when computers calculate faster?',
        },
        visualCaption: 'Side-by-side anatomy of a biological neuron and a multi-layer Artificial Neural Network.',
        visualAccessibilityDescription: 'Illustration comparing a biological neuron (dendrites, soma, axon) with a silicon artificial neural network showing input layer, hidden layer weighted links, and output predictions.',
      },
      Marathi: {
        title: 'मानवी मेंदू विरुद्ध संगणक मेंदू',
        subtitle: '८६ अब्ज मज्जापेशींपासून कृत्रिम न्यूरल नेटवर्कची प्रेरणा कशी मिळाली?',
        introduction:
          'तुम्ही कधी विचार केला आहे का, आपण अर्ध्या सेकंदात मित्राचा चेहरा ओळखतो, पण दोन मोठ्या संख्यांचा गुणाकार मनात करायला वेळ लागतो; तर कॅल्क्युलेटर क्षणात गुणाकार करतो पण भावना समजू शकत नाही? या फरकातूनच आजचे AI तंत्रज्ञान जन्माला आले!',
        simpleExplanation:
          'मानवी मेंदूमध्ये सुमारे ८६ अब्ज सजीव मज्जापेशी (Neurons) असतात आणि त्या कोट्यवधी जोडण्यांनी म्हणजेच सिनॅप्सेसनी जोडलेल्या असतात. संगणकामध्ये मात्र सिलिकॉन चिपवर कोट्यवधी सूक्ष्म ट्रान्झिस्टर्स असतात. संगणकाची आकडेमोडीची गती अफाट असते, पण मानवी मेंदूप्रमाणे चित्रे व आवाज ओळखण्यासाठी वैज्ञानिकांनी कृत्रिम न्यूरल नेटवर्क तयार केले.',
        topics: [
          {
            topicTitle: '१. जैविक मज्जापेशी आणि सिनॅप्स',
            explanation:
              'मेंदूतील मज्जापेशी डेंड्राइट्सद्वारे संदेश घेतात, पेशीकेंद्रात प्रक्रिया करतात आणि अ‍ॅक्सॉनद्वारे पुढील पेशीकडे संदेश पाठवतात. आपण नवीन गोष्ट शिकतो तेव्हा या जोडण्या अधिक मजबूत होतात.',
            example: 'गरम कपाला हात लागताच मज्जापेशी क्षणात मेंदूला संदेश देतात आणि आपण हात मागे घेतो.',
          },
          {
            topicTitle: '२. सिलिकॉन मायक्रोचिप्स आणि संगणकाची गती',
            explanation:
              'संगणकाचे प्रोसेसर सेकंदाला अब्जावधी गणिती क्रिया थकवा न येता व चूक न करता करू शकते. अचूकता आणि वेग यात संगणक अद्वितीय आहे.',
            example: 'लाखो विद्यार्थ्यांच्या गुणांची यादी संगणक एका सेकंदाच्या आत क्रमाने लावू शकतो.',
          },
          {
            topicTitle: '३. कृत्रिम न्यूरल नेटवर्क (ANN)',
            explanation:
              'कृत्रिम न्यूरल नेटवर्कमध्ये इनपुट, हिडन आणि आउटपुट असे तीन थर असतात. प्रत्येक जोडणीला एक गणिती भार (Weight) असतो, जो सरावाने सुधारला जातो.',
            example: 'हस्ताक्षरातील अंक ओळखताना इनपुट थर रेषांचे ठिपके तपासतो आणि आउटपुट थर नेमका अंक ओळखतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: वेगवेगळ्या हस्ताक्षरातील अंक ओळखणे',
            scenario: 'दोन विद्यार्थी ७ हा आकडा वेगवेगळ्या पद्धतीने लिहितात.',
            howItWorks: 'न्यूरल नेटवर्कमधील मधले थर वाकड्या रेषा आणि कोपऱ्यांचा नमुना ओळखून दोन्ही पद्धतींना ७ म्हणून अचूक ओळखतात.',
          },
          {
            title: 'प्रात्यक्षिक २: संवेदनशीलता विरुद्ध वेग',
            scenario: 'घाबरलेल्या मित्राला धीर देणे विरुद्ध १,००० उत्तरपत्रिका तपासणे.',
            howItWorks: 'सहानुभूती, सर्जनशीलता आणि नैतिकतेत मानवी मेंदू श्रेष्ठ आहे, तर मोठ्या डेटाच्या वेगात संगणक पुढे असतो.',
          },
        ],
        keyPoints: [
          'मानवी मेंदूमध्ये सुमारे ८६ अब्ज जैविक मज्जापेशी एकमेकांशी जोडलेल्या असतात.',
          'संगणक ट्रान्झिस्टर्सच्या साहाय्याने न थकता प्रचंड वेगाने आकडेमोड करतो.',
          'कल्पनाशक्ती, भावना आणि नैतिक निर्णय यांत मानवी बुद्धिमत्ता श्रेष्ठ आहे.',
          'मेंदूच्या रचनेवरून प्रेरित होऊन इनपुट, हिडन आणि आउटपुट थरांचे कृत्रिम न्यूरल नेटवर्क बनवले जाते.',
        ],
        summary:
          'मानवी मेंदू आणि संगणक यांची ताकद वेगवेगळी आहे; मेंदूच्या न्यूरॉन्सची प्रेरणा घेऊन AI ने संगणकाच्या वेगाला नमुने ओळखण्याची शक्ती जोडली आहे.',
        revision: {
          quickRecap: 'मानवी मेंदू = ८६ अब्ज न्यूरॉन्स (सृजनशीलता) | संगणक = ट्रान्झिस्टर्स + न्यूरल नेट (अफाट वेग).',
          glossary: [
            { term: 'मज्जापेशी (Neuron)', meaning: 'मेंदूतील संदेश स्वीकारणारी आणि पुढे पाठवणारी सूक्ष्म पेशी.' },
            { term: 'सिनॅप्स (Synapse)', meaning: 'दोन मज्जापेशींमधील संदेशाची देवाणघेवाण होणारा जोडबिंदू.' },
            { term: 'कृत्रिम न्यूरल नेटवर्क', meaning: 'मेंदूच्या रचनेसारखी थरांमधील गणिती नोड्सची संगणकीय प्रणाली.' },
          ],
          memoryTip: 'डेंड्राइट्स म्हणजे इनपुट, पेशीकेंद्र म्हणजे हिडन थर आणि अ‍ॅक्सॉन म्हणजे आउटपुट असे लक्षात ठेवा!',
        },
        practiceActivity: {
          title: 'वहीवर छोटे न्यूरल नेटवर्क तयार करा',
          steps: [
            'कागदावर ३ इनपुट वर्तुळे (मिशा, भुंकणे, शेपटी), २ मधली वर्तुळे आणि २ आउटपुट वर्तुळे (मांजर, कुत्रा) काढा.',
            'योग्य गुणांना +२ गुण जोडा आणि इतरांना ० ठेवा.',
            'वेगवेगळ्या लक्षणांची बेरीज करून कोणते उत्तर जिंकते ते तपासा!',
          ],
          reflectionQuestion: 'संगणक गणितात कितीही वेगवान असला तरी अंतिम नैतिक निर्णय माणसाने का घ्यावेत?',
        },
        visualCaption: 'जैविक मज्जापेशी आणि कृत्रिम न्यूरल नेटवर्कच्या तीन थरांची तुलनात्मक आकृती.',
        visualAccessibilityDescription: 'ही आकृती डावीकडे जैविक न्यूरॉन आणि उजवीकडे इनपुट, हिडन व आउटपुट थर असलेले कृत्रिम न्यूरल नेटवर्क दाखवते.',
      },
      Hindi: {
        title: 'मानव मस्तिष्क बनाम कंप्यूटर मस्तिष्क',
        subtitle: '86 अरब जैविक न्यूरॉन्स से आर्टिफिशियल न्यूरल नेटवर्क की प्रेरणा',
        introduction:
          'क्या आपने कभी सोचा है कि आप आधे सेकंड में अपने दोस्त का चेहरा कैसे पहचान लेते हैं, जबकि बड़ी संख्याओं का गुणा करने में समय लगता है—वहीं एक कैलकुलेटर पल भर में गुणा कर लेता है पर किसी का चेहरा नहीं पहचान सकता? यही अंतर AI के विज्ञान को जन्म देता है!',
        simpleExplanation:
          'हमारे दिमाग में लगभग 86 अरब जीवित तंत्रिका कोशिकाएं (Neurons) होती हैं जो खरबों सिनैप्स से जुड़ी होती हैं। कंप्यूटर में सिलिकॉन चिप्स पर अरबों ट्रांजिस्टर लगे होते हैं। कंप्यूटर बिना थके तेज़ गणित कर सकता है, और मस्तिष्क की तरह पैटर्न समझने के लिए वैज्ञानिकों ने आर्टिफिशियल न्यूरल नेटवर्क बनाए।',
        topics: [
          {
            topicTitle: '1. जैविक न्यूरॉन और सिनैप्स',
            explanation:
              'मस्तिष्क का एक न्यूरॉन डेंड्राइट्स से संकेत प्राप्त करता है, कोशिका में उन्हें जोड़ता है और एक्सॉन के माध्यम से अगले न्यूरॉन को संदेश भेजता है। अभ्यास से ये जोड़ मजबूत होते हैं।',
            example: 'गर्म कप छूते ही न्यूरॉन तुरंत दिमाग को संकेत देते हैं और आप हाथ हटा लेते हैं।',
          },
          {
            topicTitle: '2. सिलिकॉन चिप्स और कंप्यूटर की गति',
            explanation:
              'कंप्यूटर प्रोसेसर 1 और 0 के संकेतों पर प्रति सेकंड अरबों गणनाएं कर सकता है और कभी थकता नहीं है।',
            example: 'एक आधुनिक कंप्यूटर दस लाख छात्रों के नाम पलक झपकते ही क्रम से लगा सकता है।',
          },
          {
            topicTitle: '3. आर्टिफिशियल न्यूरल नेटवर्क (ANN)',
            explanation:
              'ANN में इनपुट, हिडन और आउटपुट परतें होती हैं। हर कनेक्शन का एक संख्यात्मक भार (Weight) होता है जो सीखने के साथ सही उत्तर की ओर सुधरता जाता है।',
            example: 'हाथ से लिखे अंक पहचानते समय इनपुट परत पिक्सल देखती है और आउटपुट परत सही अंक बताती है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: हस्तलिखित अंकों की पहचान',
            scenario: 'दो छात्र अंक "7" को अलग-अलग शैली में लिखते हैं।',
            howItWorks: 'हिडन परतें झुकी हुई रेखाओं और कोनों को पहचानकर दोनों को "7" के रूप में सही पहचान लेती हैं।',
          },
          {
            title: 'प्रदर्शन 2: मानवीय संवेदना बनाम तेज़ गणना',
            scenario: 'परीक्षा से डरे सहपाठी का हौसला बढ़ाना बनाम 1,000 ओएमआर शीट जांचना।',
            howItWorks: 'भावनाओं और नैतिक निर्णय में इंसान श्रेष्ठ है, जबकि थकान-रहित गति में कंप्यूटर आगे है।',
          },
        ],
        keyPoints: [
          'मानव मस्तिष्क में लगभग 86 अरब न्यूरॉन खरबों सिनैप्स से जुड़े होते हैं।',
          'कंप्यूटर सिलिकॉन ट्रांजिस्टर्स की मदद से बिना थके तेज़ गणितीय गणना करता है।',
          'रचनात्मकता, सहानुभूति और नैतिक निर्णय में मानव मस्तिष्क अद्वितीय है।',
          'मस्तिष्क से प्रेरित होकर इनपुट, हिडन और आउटपुट परतों वाले न्यूरल नेटवर्क बनाए गए।',
        ],
        summary:
          'मस्तिष्क और कंप्यूटर की शक्तियां अलग हैं; न्यूरॉन की संरचना की नकल करके आर्टिफिशियल न्यूरल नेटवर्क ने कंप्यूटर की गति को पैटर्न सीखने की क्षमता से जोड़ा है।',
        revision: {
          quickRecap: 'मस्तिष्क = 86 अरब न्यूरॉन (रचनात्मकता) | कंप्यूटर = ट्रांजिस्टर + न्यूरल नेटवर्क (गति व सटीकता)।',
          glossary: [
            { term: 'न्यूरॉन (Neuron)', meaning: 'मस्तिष्क की तंत्रिका कोशिका जो संकेत प्राप्त कर आगे भेजती है।' },
            { term: 'सिनैप्स (Synapse)', meaning: 'दो न्यूरॉनों के बीच संकेत आदान-प्रदान का जोड़।' },
            { term: 'आर्टिफिशियल न्यूरल नेटवर्क', meaning: 'मस्तिष्क से प्रेरित परतों में व्यवस्थित गणितीय नोड्स का जाल।' },
          ],
          memoryTip: 'डेंड्राइट्स = इनपुट, कोशिका शरीर = हिडन परत, और एक्सॉन = आउटपुट!',
        },
        practiceActivity: {
          title: 'कागज पर छोटा न्यूरल नेटवर्क बनाएं',
          steps: [
            'कॉपी पर 3 इनपुट गोले (मूंछें, भौंकना, पूंछ), 2 हिडन गोले और 2 आउटपुट गोले (बिल्ली, कुत्ता) बनाएं।',
            'सही गुणों पर +2 भार और बाकी पर 0 लिखें।',
            'अलग-अलग संकेतों को जोड़कर देखें कि कौन-सा आउटपुट जीतता है!',
          ],
          reflectionQuestion: 'कंप्यूटर गणित में बहुत तेज़ है, फिर भी अंतिम नैतिक फैसले मनुष्यों के हाथ में क्यों रहने चाहिए?',
        },
        visualCaption: 'जैविक मस्तिष्क न्यूरॉन और बहु-परत आर्टिफिशियल न्यूरल नेटवर्क की तुलनात्मक आकृति।',
        visualAccessibilityDescription: 'चित्र जिसमें बाईं ओर जैविक न्यूरॉन के भाग और दाईं ओर इनपुट, हिडन तथा आउटपुट परतों वाला कृत्रिम न्यूरल नेटवर्क दिखाया गया है।',
      },
    },
  },

  'ai-les-3': {
    lessonId: 'ai-les-3',
    classBand: 'Classes 4–10 · Foundation',
    diagramTitle: 'The Turing Test Setup & Key Milestones in AI History (1950–Present)',
    visualSteps: [
      { label: 'Step 1 · 1950 Turing Test', detail: 'Alan Turing asks if a human judge can tell a machine apart from a person by text chat.' },
      { label: 'Step 2 · 1956 Dartmouth Birth', detail: 'John McCarthy coins the term "Artificial Intelligence" at the Dartmouth workshop.' },
      { label: 'Step 3 · Modern GPU Era', detail: 'Big data, cloud servers, and parallel GPUs spark today’s deep learning boom.' },
    ],
    localized: {
      English: {
        title: 'The Turing Test & History of AI',
        subtitle: 'From Alan Turing’s 1950 Imitation Game to today’s GPU-powered AI boom',
        introduction:
          'Long before smartphones existed, a brilliant mathematician named Alan Turing asked a bold question in 1950: "Can machines think?" That question launched a 75-year scientific journey leading directly to the AI tools you use today.',
        simpleExplanation:
          'To avoid endless arguments about what "thinking" means, Alan Turing invented a practical game called the Turing Test. A human judge types questions on a screen to two hidden responders—one real person and one computer. If the computer chats so naturally that the judge cannot reliably tell which one is human, the machine passes the test!',
        topics: [
          {
            topicTitle: '1. Alan Turing & The 1950 Imitation Game',
            explanation:
              'Turing proposed focusing on observable conversational intelligence rather than whether silicon feels conscious. His test measured language understanding, memory, and reasoning.',
            example: 'Chatting with two masked screens where one answers thoughtfully about cricket and school homework.',
          },
          {
            topicTitle: '2. 1956 Dartmouth Conference & Early AI Winters',
            explanation:
              'In 1956, computer scientist John McCarthy officially coined the name "Artificial Intelligence". Early computers lacked enough memory and speed, causing slow decades called "AI Winters".',
            example: '1950s computers filled entire rooms yet held less memory than a modern wristwatch.',
          },
          {
            topicTitle: '3. Why AI Exploded in Recent Years (Data + GPUs)',
            explanation:
              'Three forces revived AI: billions of digital texts and photos on the internet, cloud computing, and Graphics Processing Units (GPUs) capable of running thousands of matrix math steps in parallel.',
            example: 'GPUs originally built for 3D video games proved ideal for training deep neural networks quickly.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Running a Mini Classroom Turing Game',
            scenario: 'One volunteer student answers questions using a fixed rulebook while another answers naturally.',
            howItWorks: 'Notice how rigid rulebook replies stumble on follow-up humor or tricky riddles, showing why genuine comprehension is hard.',
          },
          {
            title: 'Demonstration 2: Why GPUs Beat Single CPUs for AI',
            scenario: 'Multiplying a huge grid of 10,000 image numbers at once.',
            howItWorks: 'A CPU solves them mostly one after another, whereas a GPU uses thousands of tiny cores simultaneously.',
          },
        ],
        keyPoints: [
          'Alan Turing proposed the Turing Test (Imitation Game) in 1950.',
          'John McCarthy coined "Artificial Intelligence" at the 1956 Dartmouth Conference.',
          'Early AI slowed during "AI Winters" because computers had tiny memory and slow processors.',
          'Modern AI thrives thanks to Big Data, Cloud Computing, and parallel GPUs.',
        ],
        summary:
          'From Turing’s 1950 thought experiment and McCarthy’s 1956 conference to today’s GPU supercomputers, AI evolved through decades of steady scientific persistence.',
        revision: {
          quickRecap: '1950: Alan Turing (Turing Test) → 1956: John McCarthy ("Artificial Intelligence") → 2012+: Big Data + GPUs.',
          glossary: [
            { term: 'Turing Test', meaning: 'A test where a human judge tries to distinguish machine replies from human replies.' },
            { term: 'Dartmouth Conference (1956)', meaning: 'Historic summer workshop where AI was officially named as a field.' },
            { term: 'GPU (Graphics Processing Unit)', meaning: 'Parallel microchip ideal for training large neural networks.' },
          ],
          memoryTip: 'Remember 50–56–GPUs: 1950 Turing Test, 1956 Dartmouth Name, Modern GPUs Power!',
        },
        practiceActivity: {
          title: 'Design 3 Turing Test Challenge Questions',
          steps: [
            'Write 3 questions that test common sense, humor, or personal taste (for example, "What happens if you put ice cream in a hot lunchbox?").',
            'Think about how a simple rule-based bot might fail each question.',
            'Discuss in class whether passing a chat test means a machine truly understands feelings.',
          ],
          reflectionQuestion: 'Why did early AI scientists in the 1960s have great ideas that still took 60 years to reach phones?',
        },
        visualCaption: 'Three-party Turing Test setup alongside the 1950–modern AI history timeline.',
        visualAccessibilityDescription: 'Educational diagram illustrating Judge C chatting via text with Hidden Human B and Hidden AI Machine A, plus a timeline marking 1950 Alan Turing, 1956 Dartmouth Conference, and modern GPU deep learning.',
      },
      Marathi: {
        title: 'ट्यूरिंग चाचणी आणि AI चा इतिहास',
        subtitle: '१९५० मधील अ‍ॅलन ट्यूरिंगच्या प्रयोगापासून आधुनिक GPU युगापर्यंतचा प्रवास',
        introduction:
          'स्मार्टफोन येण्याच्या कितीतरी दशके आधी, १९५० मध्ये ब्रिटिश गणितज्ज्ञ अ‍ॅलन ट्यूरिंग यांनी एक धाडसी प्रश्न विचारला: "यंत्रे विचार करू शकतात का?" याच एका प्रश्नातून आजच्या कृत्रिम बुद्धिमत्तेचा अद्भुत प्रवास सुरू झाला.',
        simpleExplanation:
          '"विचार करणे" म्हणजे नेमके काय, या वादात न अडकता अ‍ॅलन ट्यूरिंग यांनी एक व्यावहारिक खेळ सुचवला—ट्यूरिंग चाचणी! एका परीक्षकासमोर पडद्याआड एक माणूस आणि एक संगणक मजकूर संभाषण करतात. जर संगणकाची उत्तरे इतकी नैसर्गिक असतील की परीक्षकाला तो माणूस आहे की यंत्र हे ओळखता येऊ नये, तर ती मशीन चाचणी उत्तीर्ण होते.',
        topics: [
          {
            topicTitle: '१. अ‍ॅलन ट्यूरिंग आणि १९५० ची इमिटेशन गेम चाचणी',
            explanation:
              'ट्यूरिंग यांनी सांगितले की यंत्राला भावना आहेत का यापेक्षा ते मानवासारखा संवाद साधू शकते का हे तपासणे अधिक शास्त्रीय आहे.',
            example: 'पडद्यामागील दोन्ही बाजूंनी क्रिकेट आणि शाळेच्या गृहपाठाबद्दल प्रश्न विचारून फरक ओळखण्याचा प्रयत्न करणे.',
          },
          {
            topicTitle: '२. १९५६ ची डार्टमाउथ परिषद आणि सुरुवातीच्या अडचणी',
            explanation:
              '१९५६ मध्ये शास्त्रज्ञ जॉन मॅककार्थी यांनी "Artificial Intelligence" हे नाव अधिकृतपणे दिले. परंतु त्या काळात संगणकाची स्मरणशक्ती (Memory) खूप कमी असल्यामुळे काही काळ प्रगती संथ राहिली.',
            example: '१९५० च्या दशकातील संगणक संपूर्ण खोलीएवढे मोठे होते, पण त्यांची ताकद आजच्या घड्याळापेक्षाही कमी होती.',
          },
          {
            topicTitle: '३. आधुनिक क्रांती: बिग डेटा आणि GPU',
            explanation:
              'इंटरनेटवरील प्रचंड माहिती (Big Data), क्लाउड संगणक आणि Graphics Processing Units (GPUs) मुळे आज AI प्रचंड वेगाने शिकू शकतो.',
            example: 'व्हिडिओ गेम्ससाठी बनवलेल्या GPU चिप्स एकाच वेळी हजारो गणिती क्रिया करत असल्याने AI प्रशिक्षणासाठी अत्यंत उपयुक्त ठरल्या.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: वर्गातील ट्यूरिंग खेळ',
            scenario: 'एक विद्यार्थी फक्त छापलेल्या नियमांच्या यादीतून उत्तर देतो आणि दुसरा स्वाभाविक उत्तर देतो.',
            howItWorks: 'अचानक विचारलेल्या विनोदावर किंवा कोड्यावर नियमपुस्तिका अडकते, ज्यामुळे खऱ्या आकलनाचे महत्त्व कळते.',
          },
          {
            title: 'प्रात्यक्षिक २: CPU पेक्षा GPU वेगवान का?',
            scenario: 'चित्रातील १०,००० संख्यांना एकाच वेळी गुणणे.',
            howItWorks: 'CPU ही कामे एकामागून एक करतो, तर GPU मधील हजारो लहान भाग एकाच वेळी समांतर काम पूर्ण करतात.',
          },
        ],
        keyPoints: [
          '१९५० मध्ये अ‍ॅलन ट्यूरिंग यांनी यंत्रांची बुद्धिमत्ता तपासण्यासाठी ट्यूरिंग चाचणी मांडली.',
          '१९५६ मध्ये जॉन मॅककार्थी यांनी डार्टमाउथ परिषदेत AI हे नाव दिले.',
          'कमी वेग आणि कमी मेमरीमुळे सुरुवातीची काही दशके AI चा वेग मंदावला होता.',
          'मोठा डेटा, क्लाउड तंत्रज्ञान आणि GPU मुळे आधुनिक AI क्रांती घडली.',
        ],
        summary:
          '१९५० च्या ट्यूरिंग चाचणीपासून १९५६ मधील नामकरण आणि आजच्या GPU महासंगणकांपर्यंतचा इतिहास विज्ञान व चिकाटीचे उत्तम उदाहरण आहे.',
        revision: {
          quickRecap: '१९५०: अ‍ॅलन ट्यूरिंग (ट्यूरिंग चाचणी) → १९५६: जॉन मॅककार्थी (डार्टमाउथ परिषद) → आधुनिक काळ: डेटा + GPU.',
          glossary: [
            { term: 'ट्यूरिंग चाचणी', meaning: 'संभाषणावरून परीक्षकाला संगणक आणि माणूस वेगळे ओळखता येतात का हे तपासणारी चाचणी.' },
            { term: 'डार्टमाउथ परिषद (१९५६)', meaning: 'AI या शाखेला अधिकृत नाव मिळालेली ऐतिहासिक वैज्ञानिक बैठक.' },
            { term: 'GPU चिप', meaning: 'एकाच वेळी हजारो गणिती प्रक्रिया समांतर करणारा शक्तिशाली प्रोसेसर.' },
          ],
          memoryTip: '५०–५६–GPU लक्षात ठेवा: १९५० ट्यूरिंग, १९५६ डार्टमाउथ आणि आजचे GPU!',
        },
        practiceActivity: {
          title: 'ट्यूरिंग चाचणीसाठी ३ खास प्रश्न तयार करा',
          steps: [
            'सामान्य ज्ञान किंवा विनोद तपासणारे ३ प्रश्न लिहा (उदा. गरम डब्यात आइस्क्रीम ठेवले तर काय होईल?).',
            'ठराविक नियमांचा संगणक यावर कसा गोंधळेल याचा विचार करा.',
            'चांगले बोलणे म्हणजे खऱ्या भावना असणे का, यावर चर्चा करा.',
          ],
          reflectionQuestion: '१९६० च्या दशकात उत्कृष्ट कल्पना असूनही मोबाईलमध्ये AI येण्यास ६० वर्षे का लागली?',
        },
        visualCaption: 'ट्यूरिंग चाचणीची रचना आणि १९५० ते आधुनिक काळापर्यंतच्या AI इतिहासाची कालरेषा.',
        visualAccessibilityDescription: 'आकृतीमध्ये परीक्षक, लपलेला माणूस व लपलेला संगणक यांतील ट्यूरिंग चाचणी आणि १९५०, १९५६ व आधुनिक GPU टप्पे दाखवले आहेत.',
      },
      Hindi: {
        title: 'ट्यूरिंग टेस्ट और AI का इतिहास',
        subtitle: '1950 में एलन ट्यूरिंग के प्रयोग से आधुनिक GPU युग तक की यात्रा',
        introduction:
          'स्मार्टफोन आने से दशकों पहले, 1950 में महान गणितज्ञ एलन ट्यूरिंग ने एक अनोखा प्रश्न पूछा: "क्या मशीनें सोच सकती हैं?" उसी सवाल ने 75 वर्षों की वैज्ञानिक यात्रा शुरू की जो आज के AI तक पहुंची है।',
        simpleExplanation:
          '"सोचने" की लंबी बहस से बचने के लिए एलन ट्यूरिंग ने एक व्यावहारिक परीक्षा बनाई जिसे ट्यूरिंग टेस्ट कहते हैं। एक मानव निर्णायक स्क्रीन पर दो छिपे उत्तरदाताओं—एक इंसान और एक कंप्यूटर—से चैट करता है। यदि कंप्यूटर इतने स्वाभाविक उत्तर दे कि निर्णायक दोनों में फर्क न कर सके, तो मशीन टेस्ट पास कर लेती है।',
        topics: [
          {
            topicTitle: '1. एलन ट्यूरिंग और 1950 का इमिटेशन गेम',
            explanation:
              'ट्यूरिंग ने समझाया कि मशीन में भावनाएं हैं या नहीं, इसके बजाय यह देखना बेहतर है कि क्या वह बुद्धिमान मानवीय संवाद कर सकती है।',
            example: 'दो बंद कमरों से टेक्स्ट चैट पर सामान्य ज्ञान और पहेलियों के उत्तर जांचना।',
          },
          {
            topicTitle: '2. 1956 डार्टमाउथ सम्मेलन और शुरुआती चुनौतियाँ',
            explanation:
              '1956 में जॉन मैकार्थी ने "Artificial Intelligence" नाम औपचारिक रूप से दिया। शुरुआती कंप्यूटरों में कम मेमोरी और धीमी गति के कारण कुछ वर्षों तक प्रगति रुकी रही।',
            example: '1950 के दशक के विशाल कमरों जितने कंप्यूटर आज की स्मार्ट घड़ी से भी कम क्षमता रखते थे।',
          },
          {
            topicTitle: '3. आधुनिक AI क्रांति: बड़ा डेटा और GPU',
            explanation:
              'इंटरनेट का विशाल डेटा, क्लाउड सर्वर और Graphics Processing Units (GPUs) ने मिलकर AI को तेज़ी से सीखने की शक्ति दी।',
            example: 'वीडियो गेम्स के लिए बने GPU हज़ारों मैट्रिक्स गणनाएं एक साथ करने के कारण AI प्रशिक्षण के लिए सर्वश्रेष्ठ साबित हुए।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: कक्षा में मिनी ट्यूरिंग खेल',
            scenario: 'एक छात्र केवल लिखी हुई नियम पुस्तिका से जवाब देता है और दूसरा स्वाभाविक बात करता है।',
            howItWorks: 'अचानक पूछे गए मज़ाक या पहेली पर नियम पुस्तिका अटक जाती है, जिससे असली समझ का महत्व दिखता है।',
          },
          {
            title: 'प्रदर्शन 2: CPU की तुलना में GPU की गति',
            scenario: 'एक तस्वीर के 10,000 पिक्सल नंबरों का एक साथ गुणा करना।',
            howItWorks: 'CPU इन्हें एक-एक करके हल करता है, जबकि GPU हज़ारों छोटे कोर से एक साथ काम पूरा कर देता है।',
          },
        ],
        keyPoints: [
          'एलन ट्यूरिंग ने 1950 में मशीन बुद्धिमत्ता जांचने के लिए ट्यूरिंग टेस्ट का प्रस्ताव रखा।',
          '1956 में जॉन मैकार्थी ने डार्टमाउथ सम्मेलन में "Artificial Intelligence" नाम दिया।',
          'सीमित मेमोरी और धीमे प्रोसेसर के कारण शुरुआती AI को धीमे दौर देखने पड़े।',
          'बिग डेटा, क्लाउड कंप्यूटिंग और GPU ने आधुनिक AI विस्फोट को संभव बनाया।',
        ],
        summary:
          '1950 के ट्यूरिंग टेस्ट और 1956 के डार्टमाउथ सम्मेलन से आज के GPU युग तक, AI का इतिहास निरंतर वैज्ञानिक खोज की कहानी है।',
        revision: {
          quickRecap: '1950: एलन ट्यूरिंग (ट्यूरिंग टेस्ट) → 1956: जॉन मैकार्थी (नामकरण) → आधुनिक युग: डेटा + GPU।',
          glossary: [
            { term: 'ट्यूरिंग टेस्ट', meaning: 'परीक्षा जिसमें निर्णायक चैट के आधार पर इंसान और मशीन में अंतर पहचानता है।' },
            { term: 'डार्टमाउथ सम्मेलन (1956)', meaning: 'ऐतिहासिक बैठक जहाँ AI को औपचारिक नाम मिला।' },
            { term: 'GPU', meaning: 'समानांतर गणना करने वाला चिप जो न्यूरल नेटवर्क को तेज़ी से प्रशिक्षित करता है।' },
          ],
          memoryTip: 'याद रखें 50–56–GPU: 1950 ट्यूरिंग, 1956 डार्टमाउथ और आज के GPU!',
        },
        practiceActivity: {
          title: 'ट्यूरिंग टेस्ट के लिए 3 सवाल तैयार करें',
          steps: [
            'सामान्य समझ जांचने वाले 3 प्रश्न लिखें (जैसे: "अगर आइसक्रीम को गर्म टिफिन में रख दें तो क्या होगा?")।',
            'सोचें कि एक साधारण नियम-आधारित बॉट इन पर कैसे चूक सकता है।',
            'चर्चा करें कि क्या अच्छा चैट करना असली भावनाएं होने जैसा है?',
          ],
          reflectionQuestion: '1960 के दशक में विचार होने के बावजूद फोन तक AI पहुंचने में 60 साल क्यों लगे?',
        },
        visualCaption: 'ट्यूरिंग टेस्ट की त्रि-पक्षीय व्यवस्था और 1950 से आधुनिक AI तक की समयरेखा।',
        visualAccessibilityDescription: 'चित्र जिसमें निर्णायक और छिपे हुए इंसान व मशीन के बीच ट्यूरिंग टेस्ट तथा 1950, 1956 और GPU युग की समयरेखा दिखाई गई है।',
      },
    },
  },

  'ai-les-4': {
    lessonId: 'ai-les-4',
    classBand: 'Classes 4–10 · Core ML',
    diagramTitle: 'Supervised Learning Pipeline: Labeled Training to New Prediction',
    visualSteps: [
      { label: 'Step 1 · Labeled Dataset', detail: 'Every training photo comes with an accurate answer tag ("Cat" or "Dog").' },
      { label: 'Step 2 · Model Training', detail: 'The model checks mistakes against labels and adjusts internal weights.' },
      { label: 'Step 3 · Generalization', detail: 'Given a brand-new unseen image, the trained model predicts the right label.' },
    ],
    localized: {
      English: {
        title: 'Supervised Learning & Labeled Data',
        subtitle: 'Teaching computers with tagged examples just like a teacher guiding a student',
        introduction:
          'Imagine learning the difference between mangoes and apples using flashcards that clearly write the fruit’s name on the back. That exact teaching method is called Supervised Learning—the most widely used engine in Machine Learning today!',
        simpleExplanation:
          'In Supervised Learning, humans provide a "labeled dataset"—hundreds or thousands of inputs paired with the correct answer. The computer makes a guess, compares its guess to the teacher’s answer key, calculates how far off it was, and gently adjusts its internal weights until it classifies brand-new unseen items accurately.',
        topics: [
          {
            topicTitle: '1. What Makes Data "Labeled"?',
            explanation:
              'A label is the ground-truth answer attached to an input example—such as tagging a medical image "Healthy" or tagging an email "Spam". Clean, accurate labels determine how smart the model becomes.',
            example: '10,000 fruit photos where every picture has a verified tag: Mango, Banana, or Orange.',
          },
          {
            topicTitle: '2. Training vs. Testing & Generalization',
            explanation:
              'Engineers split data into a Training Set (to study from) and a Testing Set (like a surprise exam). True success is Generalization—getting high accuracy on new inputs never memorized before.',
            example: 'A student who truly understands multiplication can solve 23 × 14 even if that exact problem was not in the textbook.',
          },
          {
            topicTitle: '3. Classification vs. Regression',
            explanation:
              'Supervised models solve two main tasks: Classification predicts categories (Cat vs. Dog; Pass vs. Fail), while Regression predicts continuous numbers (tomorrow’s temperature or house price).',
            example: 'Predicting whether a fruit is ripe (Classification) vs. predicting its exact weight in grams (Regression).',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Email Spam Detector',
            scenario: 'An email arrives claiming "You won a free tablet—click now!"',
            howItWorks: 'Trained on millions of tagged "Spam" and "Not Spam" emails, the classifier spots urgency and phishing cues and flags it immediately.',
          },
          {
            title: 'Demonstration 2: Leaf Disease Check for Farmers',
            scenario: 'A farmer snaps a photo of a spotted tomato leaf.',
            howItWorks: 'A supervised vision model trained on labeled healthy and diseased leaf datasets identifies the likely blight so it can be treated early.',
          },
        ],
        keyPoints: [
          'Supervised learning relies on labeled training data containing both inputs and correct outputs.',
          'During training, the model measures prediction errors and updates its internal weights.',
          'Generalization means performing accurately on new, unseen examples—not just memorizing.',
          'Classification picks categories while regression predicts continuous numeric values.',
        ],
        summary:
          'Supervised learning acts like guided study with an answer key: high-quality labeled examples train models to generalize accurately to real-world tasks.',
        revision: {
          quickRecap: 'Labeled Data + Error Correction = Generalization on New Inputs.',
          glossary: [
            { term: 'Labeled Data', meaning: 'Training examples paired with verified correct tags or answers.' },
            { term: 'Generalization', meaning: 'A trained model’s ability to handle unfamiliar data correctly.' },
            { term: 'Overfitting', meaning: 'When a model memorizes training examples too rigidly and fails on new tests.' },
          ],
          memoryTip: 'Think "Super-visor = Teacher with an Answer Key" checking every guess during practice!',
        },
        practiceActivity: {
          title: 'Create Your Own Mini Labeled Dataset',
          steps: [
            'Draw a 2-column table in your notebook: "Feature Clues" and "Correct Label".',
            'Record 6 items from your school bag (e.g., shape, material, ink/no-ink -> Label: Pen / Eraser / Ruler).',
            'Cover the Label column and ask a friend to predict a 7th new item using your learned rules!',
          ],
          reflectionQuestion: 'What happens to a supervised AI model if 30% of its training labels are accidentally typed wrong?',
        },
        visualCaption: 'Supervised learning workflow from labeled examples through error correction to unseen test predictions.',
        visualAccessibilityDescription: 'Step-by-step diagram showing labeled cat and dog training cards entering a model that checks error against labels and then predicts a new unseen dog image accurately.',
      },
      Marathi: {
        title: 'सुपरवाइज्ड लर्निंग आणि लेबल केलेला डेटा',
        subtitle: 'शिक्षकांच्या मार्गदर्शनाप्रमाणे अचूक उत्तरांसह संगणकाला शिकवणे',
        introduction:
          'कल्पना करा की तुम्ही मागच्या बाजूला नाव लिहिलेल्या फ्लॅशकार्ड्सवरून आंबा आणि सफरचंद ओळखायला शिकत आहात. मशीन लर्निंगमध्ये नेमकी हीच पद्धत "सुपरवाइज्ड लर्निंग" म्हणून ओळखली जाते!',
        simpleExplanation:
          'सुपरवाइज्ड लर्निंगमध्ये आपण संगणकाला "लेबल केलेला डेटा" देतो—म्हणजे प्रत्येक उदाहरणासोबत त्याचे अचूक उत्तर जोडलेले असते. संगणक प्रथम अंदाज बांधतो, नंतर खऱ्या उत्तराशी तुलना करून चूक मोजतो आणि स्वतःमधील गणिती भार सुधारतो, जेणेकरून नवीन न पाहिलेले उदाहरणही तो बरोबर ओळखू शकेल.',
        topics: [
          {
            topicTitle: '१. लेबल केलेला डेटा (Labeled Data) म्हणजे काय?',
            explanation:
              'कोणत्याही चित्रासोबत किंवा मजकुरासोबत जोडलेले अचूक उत्तर म्हणजे लेबल. प्रशिक्षणातील लेबल्स जितकी अचूक, तितका AI अधिक हुशार बनतो.',
            example: '१०,००० फळांच्या फोटोंना आंबा, केळे किंवा संत्रे अशी अचूक नावे जोडलेली असणे.',
          },
          {
            topicTitle: '२. प्रशिक्षण, चाचणी आणि सामान्यीकरण (Generalization)',
            explanation:
              'डेटाचे दोन भाग केले जातात: अभ्यासासाठी प्रशिक्षण संच आणि परीक्षेसाठी चाचणी संच. पाठांतर न करता नवीन प्रश्नाचे बरोबर उत्तर देणे यालाच सामान्यीकरण म्हणतात.',
            example: 'गुणाकाराची पद्धत समजलेला विद्यार्थी पुस्तकाबाहेरचे नवीन गणितही सहज सोडवतो.',
          },
          {
            topicTitle: '३. वर्गीकरण (Classification) आणि संख्या अंदाज (Regression)',
            explanation:
              'सुपरवाइज्ड AI दोन प्रकारची कामे करतो: वर्गीकरणात गट ओळखले जातात (उदा. स्पॅम की सुरक्षित), तर रिग्रेशनमध्ये नेमका आकडा अंदाजित केला जातो (उदा. उद्याचे तापमान).',
            example: 'फळ पिकलेले आहे का कच्चे हे सांगणे म्हणजे वर्गीकरण, तर त्याचे अचूक वजन सांगणे म्हणजे रिग्रेशन.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: ईमेल स्पॅम तपासणी',
            scenario: '"तुम्हाला मोफत टॅबलेट जिंकता येईल" असा संशयास्पद ईमेल येतो.',
            howItWorks: 'लाखो लेबल केलेल्या ईमेलवरून शिकलेले मॉडेल असे फसवे शब्द ओळखून संदेश स्पॅममध्ये पाठवते.',
          },
          {
            title: 'प्रात्यक्षिक २: पिकांच्या पानांवरील रोग ओळखणे',
            scenario: 'शेतकरी टोमॅटोच्या पानाचा फोटो मोबाईलने काढतात.',
            howItWorks: 'निरोगी व रोगट पानांच्या लेबल केलेल्या फोटोंवरून शिकलेला AI रोगाचे नाव सांगून लवकर उपाय सुचवतो.',
          },
        ],
        keyPoints: [
          'सुपरवाइज्ड लर्निंगसाठी अचूक उत्तरांसह लेबल केलेला प्रशिक्षण डेटा आवश्यक असतो.',
          'प्रशिक्षणादरम्यान मॉडेल प्रत्येक चुकीतून स्वतःचे भार सुधारत जाते.',
          'न पाहिलेल्या नवीन डेटावर बरोबर उत्तर देणे म्हणजेच सामान्यीकरण (Generalization).',
          'वर्गीकरण गट ठरवते तर रिग्रेशन अचूक संख्यात्मक अंदाज देते.',
        ],
        summary:
          'सुपरवाइज्ड लर्निंग म्हणजे उत्तरसूचीच्या मदतीने अभ्यास करण्यासारखे आहे—स्वच्छ लेबल असलेली उदाहरणे मॉडेलला खऱ्या जगात अचूक निर्णय घेण्यास सक्षम बनवतात.',
        revision: {
          quickRecap: 'लेबल डेटा + चुकीतून सुधारणा = नवीन डेटावर अचूक अंदाज.',
          glossary: [
            { term: 'लेबल डेटा', meaning: 'अचूक उत्तर किंवा वर्ग नाव जोडलेली प्रशिक्षण उदाहरणे.' },
            { term: 'सामान्यीकरण (Generalization)', meaning: 'मॉडेलने पूर्वी न पाहिलेल्या नवीन उदाहरणावर अचूक काम करणे.' },
            { term: 'ओव्हरफिटिंग (Overfitting)', meaning: 'मूळ नियम न समजता फक्त प्रशिक्षण उदाहरणे पाठ करून ठेवण्याची चूक.' },
          ],
          memoryTip: 'सुपरवायझर म्हणजे उत्तरपत्रिका तपासणारे शिक्षक—प्रत्येक उत्तरावर चूक की बरोबर ते सांगणारे!',
        },
        practiceActivity: {
          title: 'तुमचा स्वतःचा लहान लेबल डेटासेट बनवा',
          steps: [
            'वहीत दोन रकाने आखा: "वस्तूची वैशिष्ट्ये" आणि "योग्य नाव (लेबल)".',
            'दप्तरातील ६ वस्तूंची माहिती लिहा (उदा. लांबी, रबर/लाकूड -> पेन्सिल / खोडरबर / पट्टी).',
            'नावाचा रकाना झाकून ७ व्या नवीन वस्तूचे नाव मित्राला ओळखायला सांगा!',
          ],
          reflectionQuestion: 'प्रशिक्षण डेटातील ३०% उत्तरे चुकीची लिहिली गेली तर AI मॉडेलवर कोणता परिणाम होईल?',
        },
        visualCaption: 'लेबल केलेल्या उदाहरणांच्या प्रशिक्षणातून नवीन चाचणी चित्राचा अचूक अंदाज वर्तवणारी प्रक्रिया.',
        visualAccessibilityDescription: 'आकृतीमध्ये मांजर व कुत्रा या लेबल्ससह प्रशिक्षण, चूक दुरुस्ती आणि नवीन चित्रावरील अचूक ओळख दाखवली आहे.',
      },
      Hindi: {
        title: 'सुपरवाइज्ड लर्निंग और लेबल किया गया डेटा',
        subtitle: 'सही उत्तरों के साथ उदाहरण दिखाकर कंप्यूटर को सिखाना',
        introduction:
          'कल्पना कीजिए कि आप ऐसे फ्लैशकार्ड से आम और सेब पहचानना सीख रहे हैं जिनके पीछे साफ-साफ फल का नाम लिखा है। मशीन लर्निंग में ठीक इसी तरीके को "सुपरवाइज्ड लर्निंग" कहा जाता है—जो आज सबसे अधिक उपयोग की जाती है!',
        simpleExplanation:
          'सुपरवाइज्ड लर्निंग में हम कंप्यूटर को "लेबल डेटा" देते हैं—यानी हर उदाहरण के साथ उसका सही उत्तर जुड़ा होता है। मॉडल पहले अनुमान लगाता है, फिर उत्तर कुंजी से मिलान करके अपनी गलती मापता है और अपने आंतरिक भार सुधारता जाता है, ताकि वह नई अनदेखी तस्वीरों को भी सही पहचान सके।',
        topics: [
          {
            topicTitle: '1. लेबल किया गया डेटा क्या होता है?',
            explanation:
              'किसी उदाहरण के साथ जुड़ा सही उत्तर उसका लेबल कहलाता है—जैसे किसी ईमेल पर "स्पैम" या किसी पत्तियों की फोटो पर "स्वस्थ" लिखा होना।',
            example: '10,000 फलों की तस्वीरें जहाँ हर फोटो पर सही टैग हो: आम, केला या संतरा।',
          },
          {
            topicTitle: '2. प्रशिक्षण, परीक्षण और जनरलाइज़ेशन',
            explanation:
              'डेटा को ट्रेनिंग सेट (अभ्यास) और टेस्ट सेट (सरप्राइज़ परीक्षा) में बांटा जाता है। असली सफलता "जनरलाइज़ेशन" है—यानी बिना रटे नए उदाहरणों पर सटीक उत्तर देना।',
            example: 'गुणा का नियम समझने वाला छात्र किताब से बाहर का नया सवाल भी हल कर सकता है।',
          },
          {
            topicTitle: '3. वर्गीकरण (Classification) और रिग्रेशन',
            explanation:
              'वर्गीकरण श्रेणी चुनता है (जैसे बिल्ली बनाम कुत्ता), जबकि रिग्रेशन सटीक संख्या का अनुमान लगाता है (जैसे कल का तापमान)।',
            example: 'फल पका है या कच्चा यह बताना वर्गीकरण है, और उसका वजन ग्राम में बताना रिग्रेशन।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: स्पैम ईमेल पहचानकर्ता',
            scenario: 'एक ईमेल आता है: "आपने मुफ्त इनाम जीता है—अभी क्लिक करें!"',
            howItWorks: 'लाखों "स्पैम" और "सुरक्षित" टैग वाले ईमेल से प्रशिक्षित मॉडल संदिग्ध शब्दों को पकड़कर इसे स्पैम में भेज देता है।',
          },
          {
            title: 'प्रदर्शन 2: पौधों की पत्तियों के रोग की जांच',
            scenario: 'किसान टमाटर के धब्बेदार पत्ते की तस्वीर खींचता है।',
            howItWorks: 'लेबल किए गए स्वस्थ और रोगग्रस्त पत्तों के डेटा से प्रशिक्षित मॉडल बीमारी की पहचान कर समय पर इलाज बताता है।',
          },
        ],
        keyPoints: [
          'सुपरवाइज्ड लर्निंग के लिए सही उत्तरों के साथ लेबल किया गया प्रशिक्षण डेटा ज़रूरी है।',
          'प्रशिक्षण के दौरान मॉडल गलतियों को मापकर अपने भार में सुधार करता है।',
          'जनरलाइज़ेशन का अर्थ रटना नहीं बल्कि नए अनदेखे डेटा पर सटीक प्रदर्शन करना है।',
          'वर्गीकरण श्रेणियां चुनता है जबकि रिग्रेशन संख्यात्मक मान का अनुमान लगाता है।',
        ],
        summary:
          'सुपरवाइज्ड लर्निंग उत्तर कुंजी के साथ पढ़ाई करने जैसा है—सटीक लेबल वाला डेटा मॉडल को वास्तविक जीवन के अनदेखे मामलों में सफल बनाता है।',
        revision: {
          quickRecap: 'लेबल डेटा + त्रुटि सुधार = अनदेखे डेटा पर सही भविष्यवाणी।',
          glossary: [
            { term: 'लेबल डेटा', meaning: 'ऐसे प्रशिक्षण उदाहरण जिनके साथ सही उत्तर या टैग जुड़ा हो।' },
            { term: 'जनरलाइज़ेशन', meaning: 'प्रशिक्षित मॉडल द्वारा नई अनदेखी जानकारी पर सही काम करने की क्षमता।' },
            { term: 'ओवरफिटिंग', meaning: 'नियम समझने के बजाय केवल प्रशिक्षण डेटा को रट लेने की समस्या।' },
          ],
          memoryTip: 'याद रखें: सुपरवाइज़र यानी शिक्षक जो अभ्यास के समय हर उत्तर की जांच करते हैं!',
        },
        practiceActivity: {
          title: 'अपना छोटा लेबल डेटासेट बनाएं',
          steps: [
            'कॉपी में दो कॉलम बनाएं: "वस्तु के गुण" और "सही लेबल"।',
            'अपने स्कूल बैग की 6 वस्तुओं के गुण और नाम लिखें (जैसे पेन, रबर, स्केल)।',
            'लेबल कॉलम ढककर अपने दोस्त से 7वीं नई वस्तु का सही नाम पहचानने को कहें!',
          ],
          reflectionQuestion: 'यदि प्रशिक्षण डेटा के 30% लेबल गलती से गलत लिख दिए जाएं, तो AI मॉडल पर क्या असर पड़ेगा?',
        },
        visualCaption: 'लेबल उदाहरणों से त्रुटि सुधार करते हुए अनदेखी तस्वीर का अनुमान लगाने की प्रक्रिया।',
        visualAccessibilityDescription: 'चित्र जिसमें बिल्ली और कुत्ते के लेबल कार्ड से प्रशिक्षण, त्रुटि सुधार और नए चित्र की सही पहचान दिखाई गई है।',
      },
    },
  },

  'ai-les-5': {
    lessonId: 'ai-les-5',
    classBand: 'Classes 4–10 · Core ML',
    diagramTitle: 'Unsupervised Clustering Scatter Plot & Anomaly Outlier Detection',
    visualSteps: [
      { label: 'Step 1 · Raw Unlabeled Data', detail: 'Points arrive without any tags—no teacher tells the computer which group is which.' },
      { label: 'Step 2 · Similarity Grouping', detail: 'Clustering algorithms measure distance between features and form natural clusters.' },
      { label: 'Step 3 · Outlier Spotter', detail: 'Isolated points far from every cluster are flagged as unusual anomalies.' },
    ],
    localized: {
      English: {
        title: 'Unsupervised Learning & Pattern Discovery',
        subtitle: 'Finding hidden groups and unusual anomalies without any pre-labeled tags',
        introduction:
          'Imagine pouring a giant jar of mixed buttons—big, small, wooden, metallic—onto your desk without anyone telling you their names. Naturally, you start sorting similar ones into neat piles. That is Unsupervised Learning!',
        simpleExplanation:
          'In Unsupervised Learning, there is no teacher and no answer key. The AI receives raw, unlabeled data and looks for natural similarities on its own. It groups similar items together using Clustering, and spots strange outliers using Anomaly Detection.',
        topics: [
          {
            topicTitle: '1. Learning Without Labels',
            explanation:
              'Collecting millions of hand-typed labels is slow and expensive. Unsupervised algorithms shine when raw data is huge and nobody has sorted it yet.',
            example: 'Analyzing millions of telescope images of distant galaxies to discover previously unknown star shapes.',
          },
          {
            topicTitle: '2. Clustering (Like K-Means)',
            explanation:
              'Clustering measures how close data points are in feature space and gathers neighbors around cluster centers until clear natural groups emerge.',
            example: 'A library AI grouping books by reading level and topic similarity automatically.',
          },
          {
            topicTitle: '3. Anomaly Detection in Real Life',
            explanation:
              'Once normal clusters are mapped, anything landing far outside normal patterns stands out sharply—helping banks catch card theft and factories spot broken machines.',
            example: 'If a bank card normally buys groceries in Nagpur and suddenly attempts an overseas midnight charge, anomaly detection blocks it.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Grouping Music Playlists by Mood',
            scenario: 'A music app has 50,000 unlabeled tracks.',
            howItWorks: 'By comparing tempo, bass, and energy, clustering places calm study songs in one group and upbeat sports tracks in another.',
          },
          {
            title: 'Demonstration 2: Catching Bank Fraud Outliers',
            scenario: '1,000 normal daily transactions vs. 1 suspicious spike.',
            howItWorks: 'The outlier sits far away from the customer’s usual spending cluster, triggering an instant SMS verification alert.',
          },
        ],
        keyPoints: [
          'Unsupervised learning works directly on raw, unlabeled data without pre-assigned answers.',
          'Clustering groups similar items together automatically based on shared features.',
          'Anomaly detection flags rare outliers that break away from normal clusters.',
          'Banks, astronomy labs, and recommendation platforms use unsupervised discovery daily.',
        ],
        summary:
          'Without needing human labels, unsupervised learning uncovers hidden families inside messy data and spots suspicious anomalies automatically.',
        revision: {
          quickRecap: 'No Labels → Measure Similarity → Group Clusters + Spot Outliers.',
          glossary: [
            { term: 'Unsupervised Learning', meaning: 'Machine learning that finds hidden structure in unlabeled data.' },
            { term: 'Clustering', meaning: 'Grouping similar data points together without predefined names.' },
            { term: 'Anomaly Detection', meaning: 'Spotting unusual data points that differ sharply from normal patterns.' },
          ],
          memoryTip: 'Un-supervised = Un-labeled! Sorting mixed LEGO bricks by shape and color with zero instruction manual.',
        },
        practiceActivity: {
          title: 'Sort Unlabeled Leaves Without Naming Them',
          steps: [
            'Collect or sketch 8 different leaves from your neighborhood or science textbook.',
            'Without looking up their tree names, sort them into 3 clusters using only length, edge shape, and vein pattern.',
            'Pick one leaf that looks totally different from the rest—that is your Anomaly!',
          ],
          reflectionQuestion: 'Why would a bank prefer anomaly detection instead of waiting for humans to label every new fraud trick?',
        },
        visualCaption: '2D Clustering scatter plot grouping unlabeled points into three clusters and highlighting an anomaly.',
        visualAccessibilityDescription: 'Scatter plot showing raw unlabeled points organized into Cluster A (blue), Cluster B (emerald), and Cluster C (amber) around centroids, plus one distant red outlier marked Anomaly.',
      },
      Marathi: {
        title: 'अनसुपरवाइज्ड लर्निंग आणि छुपे नमुने शोधणे',
        subtitle: 'कोणत्याही लेबलशिवाय गट तयार करणे आणि वेगळेपणा ओळखणे',
        introduction:
          'कल्पना करा की तुमच्या टेबलावर लहान-मोठी, लाकडी व प्लॅस्टिकची अनेक बटणे मिसळून ठेवली आहेत आणि कोणीही त्यांची नावे सांगितलेली नाहीत. तरीही तुम्ही सारख्या बटणांचे छान गट कराल. संगणकाची हीच पद्धत म्हणजे अनसुपरवाइज्ड लर्निंग!',
        simpleExplanation:
          'अनसुपरवाइज्ड लर्निंगमध्ये कोणताही शिक्षक किंवा उत्तरांची यादी नसते. संगणकाला कच्चा, लेबल नसलेला डेटा दिला जातो. त्यातील सारखेपणा शोधून तो आपोआप गट (Clusters) तयार करतो आणि नेहमीच्या पॅटर्नपेक्षा वेगळे दिसणारे संशयास्पद घटक (Anomalies) त्वरित ओळखतो.',
        topics: [
          {
            topicTitle: '१. लेबलशिवाय स्वतःहून शिकणे',
            explanation:
              'प्रत्येक माहितीला हाताने नाव देणे खूप वेळखाऊ असते. जिथे प्रचंड डेटा विखुरलेला असतो, तिथे अनसुपरवाइज्ड अल्गोरिदम स्वतः संरचना शोधतात.',
            example: 'दुर्बिणीतून काढलेल्या लाखो आकाशगंगांच्या फोटोंचे आकारानुसार आपोआप गट करणे.',
          },
          {
            topicTitle: '२. क्लस्टरिंग (Clustering)',
            explanation:
              'समान गुणधर्म असलेले घटक किती जवळ आहेत हे मोजून त्यांना एका गटात आणण्याच्या पद्धतीला क्लस्टरिंग म्हणतात.',
            example: 'वाचकांच्या आवडीनुसार ग्रंथालयातील पुस्तकांचे विषयनिहाय गट तयार करणे.',
          },
          {
            topicTitle: '३. विसंगती शोध (Anomaly Detection)',
            explanation:
              'एकदा नेहमीचे गट तयार झाले की त्या गटांपासून खूप लांब असलेला घटक लगेच लक्षात येतो. बँकेतील फसवणूक पकडण्यासाठी याचा मोठा वापर होतो.',
            example: 'नेहमी नागपूरमध्ये वापरल्या जाणाऱ्या कार्डवरून मध्यरात्री परदेशात मोठा व्यवहार झाल्यास AI तो तात्काळ अडवतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: गाण्यांच्या याद्या वेगळ्या करणे',
            scenario: 'संगीत अ‍ॅपमध्ये ५०,००० गाणी लेबलशिवाय आहेत.',
            howItWorks: 'ताल आणि वेग तपासून क्लस्टरिंग शांत अभ्यासाची गाणी एका गटात आणि उत्साही गाणी दुसऱ्या गटात ठेवते.',
          },
          {
            title: 'प्रात्यक्षिक २: बँक व्यवहारातील संशयास्पद नोंदी पकडणे',
            scenario: '१,००० सामान्य व्यवहारांमध्ये १ अनोळखी मोठी रक्कम.',
            howItWorks: 'नेहमीच्या खर्च गटापासून दूर असलेला व्यवहार पाहून बँक त्वरित सुरक्षा संदेश पाठवते.',
          },
        ],
        keyPoints: [
          'अनसुपरवाइज्ड लर्निंग कोणत्याही पूर्व-लेबलशिवाय कच्च्या डेटावर काम करते.',
          'क्लस्टरिंग समान वैशिष्ट्यांचे नैसर्गिक गट स्वतःहून तयार करते.',
          'अ‍ॅनोमली डिटेक्शन सामान्य नमुन्यांपासून दूर असलेले असामान्य घटक शोधते.',
          'बँकिंग सुरक्षा, खगोलशास्त्र आणि शिफारस प्रणालींत याचा मोठ्या प्रमाणात वापर होतो.',
        ],
        summary:
          'मानवी लेबल्सची वाट न पाहता अनसुपरवाइज्ड लर्निंग विखुरलेल्या माहितीतून अर्थपूर्ण गट शोधून काढते आणि विसंगती उघड करते.',
        revision: {
          quickRecap: 'लेबल नाही → सारखेपणा तपासा → गट बनवा + वेगळा घटक पकडा.',
          glossary: [
            { term: 'अनसुपरवाइज्ड लर्निंग', meaning: 'लेबल नसलेल्या डेटामधून स्वतः नमुने व गट शोधणारी पद्धत.' },
            { term: 'क्लस्टरिंग (Clustering)', meaning: 'सारख्या गुणधर्माचे घटक एकत्र गटांमध्ये बसवण्याची प्रक्रिया.' },
            { term: 'विसंगती (Anomaly)', meaning: 'नेहमीच्या समूहापेक्षा पूर्णपणे वेगळा व संशयास्पद डेटा बिंदू.' },
          ],
          memoryTip: 'नाव नसलेल्या रंगीबेरंगी ठोकळ्यांची रंग व आकारावरून मांडणी करणे म्हणजेच क्लस्टरिंग!',
        },
        practiceActivity: {
          title: 'नावाशिवाय पानांचे वर्गीकरण करा',
          steps: [
            'परिसरातील किंवा पुस्तकातील ८ वेगवेगळी पाने एकत्र करा किंवा रेखाटा.',
            'झाडांची नावे न पाहता फक्त लांबी, कडा आणि शिरांच्या रचनेवरून त्यांचे ३ गट करा.',
            'इतरांपेक्षा पूर्ण वेगळे दिसणारे एक पान वेगळे काढा—ते तुमचे अ‍ॅनोमली उदाहरण!',
          ],
          reflectionQuestion: 'नवीन फसवणुकीच्या प्रकारांची यादी होईपर्यंत थांबण्यापेक्षा बँका अ‍ॅनोमली डिटेक्शन का वापरतात?',
        },
        visualCaption: 'लेबल नसलेल्या डेटा बिंदूंचे तीन क्लस्टर्समध्ये गट आणि लाल रंगात दर्शवलेली विसंगती.',
        visualAccessibilityDescription: 'स्कॅटर प्लॉट आकृतीत निळे, हिरवे व पिवळे तीन गट आणि समूहाबाहेर असलेला एक लाल विसंगती बिंदू दाखवला आहे.',
      },
      Hindi: {
        title: 'अनसुपरवाइज्ड लर्निंग और छिपे पैटर्न की खोज',
        subtitle: 'बिना किसी लेबल के समान समूह बनाना और असामान्य घटनाएं पहचानना',
        introduction:
          'कल्पना कीजिए कि आपके सामने मेज़ पर कई रंगों और आकार के बटन बिना किसी नाम के मिला कर रख दिए गए हैं। आप अपने आप एक जैसे बटनों की अलग-अलग ढेरियां बना देंगे। ठीक यही काम अनसुपरवाइज्ड लर्निंग करती है!',
        simpleExplanation:
          'अनसुपरवाइज्ड लर्निंग में न कोई शिक्षक होता है और न उत्तर कुंजी। कंप्यूटर को बिना लेबल वाला कच्चा डेटा दिया जाता है और वह खुद समानताएं ढूंढकर समूह (Clusters) बनाता है तथा नियम से हटकर दिखने वाले अनोखे बिंदुओं (Anomalies) को पकड़ता है।',
        topics: [
          {
            topicTitle: '1. बिना लेबल के सीखना',
            explanation:
              'करोड़ों डेटा बिंदुओं पर हाथ से नाम लिखना कठिन होता है। अनसुपरवाइज्ड अल्गोरिदम बड़े अव्यवस्थित डेटा में अपने आप संरचना खोज लेते हैं।',
            example: 'दूरबीन से ली गई लाखों आकाशगंगाओं की तस्वीरों को आकार के अनुसार अलग समूहों में बांटना।',
          },
          {
            topicTitle: '2. क्लस्टरिंग (Clustering)',
            explanation:
              'क्लस्टरिंग यह मापती है कि डेटा बिंदु गुणों के आधार पर कितने पास हैं और एक जैसे बिंदुओं को एक समूह में इकट्ठा कर देती है।',
            example: 'ऑनलाइन पुस्तकालय द्वारा पाठकों की पसंद के अनुसार किताबों के समूह बनाना।',
          },
          {
            topicTitle: '3. विसंगति पहचान (Anomaly Detection)',
            explanation:
              'सामान्य समूह बनने के बाद जो बिंदु सभी समूहों से बहुत दूर दिखता है, वह असामान्य माना जाता है—जैसे बैंक धोखाधड़ी।',
            example: 'यदि आपका कार्ड रोज़ स्थानीय दुकानों में चलता है और अचानक आधी रात को विदेश में बड़ा भुगतान दिखे, तो AI उसे रोक देता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: संगीत प्लेलिस्ट को मूड के हिसाब से बांटना',
            scenario: 'एक म्यूज़िक ऐप में 50,000 बिना टैग वाले गाने हैं।',
            howItWorks: 'लय और गति की समानता देखकर क्लस्टरिंग शांत पढ़ाई के गानों और तेज़ खेल गानों को अलग समूहों में रख देती है।',
          },
          {
            title: 'प्रदर्शन 2: बैंक धोखाधड़ी की तुरंत पकड़',
            scenario: '1,000 सामान्य लेनदेन के बीच 1 संदिग्ध बड़ा खर्च।',
            howItWorks: 'असामान्य बिंदु ग्राहक के सामान्य खर्च समूह से बहुत दूर दिखता है, जिससे तुरंत अलर्ट भेजा जाता है।',
          },
        ],
        keyPoints: [
          'अनसुपरवाइज्ड लर्निंग बिना किसी पूर्व-लेबल के कच्चे डेटा से पैटर्न खोजती है।',
          'क्लस्टरिंग समान विशेषताओं वाले डेटा को स्वचालित रूप से समूहों में बांटती है।',
          'विसंगति पहचान सामान्य व्यवहार से अलग हटकर होने वाली घटनाओं को पकड़ती है।',
          'बैंक सुरक्षा, खगोल विज्ञान और सुझाव प्रणालियों में इसका बड़ा उपयोग होता है।',
        ],
        summary:
          'बिना मानवीय टैग के, अनसुपरवाइज्ड लर्निंग कच्चे डेटा से छिपे समूह उजागर करती है और संदिग्ध अपवादों को पहचान लेती है।',
        revision: {
          quickRecap: 'कोई लेबल नहीं → समानता मापें → समूह बनाएं + विसंगति पकड़ें।',
          glossary: [
            { term: 'अनसुपरवाइज्ड लर्निंग', meaning: 'बिना उत्तर-लेबल वाले डेटा में छिपे पैटर्न खोजने की विधि।' },
            { term: 'क्लस्टरिंग', meaning: 'समान गुणों वाले डेटा बिंदुओं को समूहों में इकट्ठा करना।' },
            { term: 'विसंगति (Anomaly)', meaning: 'सामान्य समूहों से अलग दिखने वाला असामान्य डेटा बिंदु।' },
          ],
          memoryTip: 'बिना निर्देश पुस्तिका के बिखरे खिलौनों को आकार और रंग के अनुसार अलग करना ही क्लस्टरिंग है!',
        },
        practiceActivity: {
          title: 'बिना नाम जाने पत्तों के समूह बनाएं',
          steps: [
            'आसपास से या किताब से 8 अलग-अलग पत्तों के चित्र बनाएं या इकट्ठा करें।',
            'पेड़ का नाम जाने बिना केवल लंबाई, किनारे और नसों की बनावट के आधार पर 3 समूह बनाएं।',
            'सबसे अलग दिखने वाले एक पत्ते को अलग रखें—वही आपकी विसंगति है!',
          ],
          reflectionQuestion: 'हर नई धोखाधड़ी का नाम लिखे जाने का इंतज़ार करने के बजाय बैंक विसंगति पहचान क्यों अपनाते हैं?',
        },
        visualCaption: 'बिना लेबल वाले बिंदुओं का तीन क्लस्टरों में समूहन और एक लाल विसंगति बिंदु की पहचान।',
        visualAccessibilityDescription: 'स्कैटर प्लॉट जिसमें नीले, हरे और पीले तीन समूह और उनसे दूर एक लाल विसंगति बिंदु दिखाया गया है।',
      },
    },
  },

  'ai-les-6': {
    lessonId: 'ai-les-6',
    classBand: 'Classes 4–10 · Core ML',
    diagramTitle: 'Reinforcement Learning Feedback Loop: Agent, Action, Environment & Reward',
    visualSteps: [
      { label: 'Step 1 · Observe & Act', detail: 'The AI Agent looks at the Environment’s current state and chooses an Action.' },
      { label: 'Step 2 · Reward Signal', detail: 'Good moves earn positive points (+10); risky mistakes earn penalties (-10).' },
      { label: 'Step 3 · Policy Mastery', detail: 'Over thousands of trials, the agent learns a winning strategy maximizing total reward.' },
    ],
    localized: {
      English: {
        title: 'Reinforcement Learning: Learning from Trial and Error',
        subtitle: 'How rewards and penalties train game champions and robots through experience',
        introduction:
          'Remember learning to ride a bicycle? Nobody handed you a 200-page manual—you wobbled, balanced, fell once or twice, felt proud when you glided straight, and soon rode smoothly! That trial-and-error feedback cycle is Reinforcement Learning.',
        simpleExplanation:
          'In Reinforcement Learning (RL), an AI "Agent" explores an "Environment". Good choices earn positive numerical rewards (+10), while mistakes trigger penalties (-10). Repeating thousands of practice rounds teaches the agent a smart strategy—called a policy—that maximizes long-term score.',
        topics: [
          {
            topicTitle: '1. Agent, Environment, State & Action',
            explanation:
              'The Agent is the learner (like a chess AI or robot), the Environment is the world it acts in (the chessboard or maze), State is the current situation, and Action is the move chosen.',
            example: 'In a maze game, the robot is the Agent, walls are the Environment, and stepping left or forward is an Action.',
          },
          {
            topicTitle: '2. Rewards (+), Penalties (-), and Delayed Planning',
            explanation:
              'Smart RL agents don’t just grab tiny immediate points; they learn to plan several moves ahead so they achieve the biggest overall win.',
            example: 'Sacrificing a small pawn in chess to capture the opponent’s queen two moves later.',
          },
          {
            topicTitle: '3. AlphaGo & Real-World Robotics',
            explanation:
              'Using RL, DeepMind’s AlphaGo played millions of self-practice games and discovered creative moves no human master had tried before, defeating world champions.',
            example: 'Warehouse robots and traffic-signal timers also use RL to cut waiting times.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Teaching a Virtual Robot to Exit a Maze',
            scenario: 'At trial #1, the robot bumps into walls (-5 penalty).',
            howItWorks: 'By trial #500, it remembers dead ends, follows rewarding corridors (+20 exit bonus), and finishes in record time.',
          },
          {
            title: 'Demonstration 2: Smart City Traffic Lights',
            scenario: 'Morning school rush clogs one avenue while cross-streets are empty.',
            howItWorks: 'RL traffic controllers earn rewards for shorter waiting queues and adjust green light timing dynamically.',
          },
        ],
        keyPoints: [
          'Reinforcement Learning trains an Agent inside an Environment via trial-and-error feedback.',
          'Positive numerical rewards encourage winning moves; penalties discourage mistakes.',
          'A Policy is the learned strategy mapping each situation to the smartest action.',
          'AlphaGo, robotics balance control, and adaptive traffic control use Reinforcement Learning.',
        ],
        summary:
          'Reinforcement Learning mirrors natural skill mastery: through thousands of actions, rewards, and penalties, AI discovers winning long-term strategies.',
        revision: {
          quickRecap: 'Agent → Action → Environment → State + Reward/Penalty → Better Policy.',
          glossary: [
            { term: 'Agent', meaning: 'The AI decision-maker learning inside an environment.' },
            { term: 'Environment', meaning: 'The world, game, or simulator the agent interacts with.' },
            { term: 'Reward Signal', meaning: 'Numerical feedback telling the agent whether an action helped or hurt.' },
          ],
          memoryTip: 'Just like video games: +10 Coins for smart moves, -10 Health for hitting traps, leading to a Pro Strategy!',
        },
        practiceActivity: {
          title: 'Play the Blindfolded Grid Reward Game',
          steps: [
            'Draw a 4×4 square grid with Start at (1,1), a Trap at (2,2) (-10), and Goal at (4,4) (+20).',
            'Let a partner move a coin 1 square per turn while you only say "+10 warmer", "-10 trap", or "-1 step".',
            'Record how many steps it takes on Attempt 1 vs. Attempt 3!',
          ],
          reflectionQuestion: 'Why might an RL robot keep repeating a silly loop if the designer rewards picking up coins without penalizing wasted time?',
        },
        visualCaption: 'Closed-loop Reinforcement Learning cycle connecting Agent, Action, Environment, State, and Reward.',
        visualAccessibilityDescription: 'Circular feedback diagram showing Agent sending an Action to the Environment, receiving updated State and +10 Reward / -10 Penalty back to update its policy.',
      },
      Marathi: {
        title: 'रिइन्फोर्समेंट लर्निंग: अनुभवातून आणि चुकांतून शिक्षण',
        subtitle: 'बक्षीस आणि दंडाच्या साहाय्याने खेळ व रोबोटिक्समध्ये प्रावीण्य मिळवणे',
        introduction:
          'तुम्ही सायकल चालवायला कसे शिकलात हे आठवा! कोणीही २०० पानांचे पुस्तक वाचून सायकल शिकत नाही—तुम्ही प्रयत्न केले, तोल गेला, पुन्हा सावरले आणि योग्य प्रकारे तोल सांभाळल्यावर आनंद झाला. अनुभवातून शिकण्याची हीच पद्धत म्हणजे रिइन्फोर्समेंट लर्निंग!',
        simpleExplanation:
          'रिइन्फोर्समेंट लर्निंगमध्ये एक AI "एजंट" सभोवतालच्या "वातावरणात" काम करतो. चांगली कृती केल्यास त्याला धन गुण (+१० बक्षीस) मिळतात आणि चूक झाल्यास वजा गुण (-१० दंड) मिळतात. हजारो वेळा सराव करून एजंट सर्वोत्तम धोरण (Policy) शिकतो.',
        topics: [
          {
            topicTitle: '१. एजंट, वातावरण, स्थिती आणि कृती',
            explanation:
              'शिकणाऱ्या प्रणालीला एजंट म्हणतात, ज्या जगात ती काम करते त्याला वातावरण म्हणतात, सध्याची परिस्थिती म्हणजे स्थिती आणि घेतलेला निर्णय म्हणजे कृती.',
            example: 'कोड्याच्या खेळात रोबोट हा एजंट, भिंती हे वातावरण आणि पुढे किंवा डावीकडे वळणे ही कृती असते.',
          },
          {
            topicTitle: '२. बक्षिसे, दंड आणि दूरदृष्टीचे नियोजन',
            explanation:
              'हुशार एजंट फक्त तात्कालिक छोट्या फायद्यामागे धावत नाही, तर पुढील अनेक चालींचा विचार करून सर्वाधिक गुण मिळवणारा मार्ग निवडतो.',
            example: 'बुद्धिबळात पुढे मोठा मोहरा मारण्यासाठी एक लहान प्यादे देऊन डाव जिंकणे.',
          },
          {
            topicTitle: '३. अल्फागो (AlphaGo) आणि प्रत्यक्ष उपयोग',
            explanation:
              'डीपमाइंडच्या अल्फागोने स्वतःविरुद्ध लाखो सामने खेळून अशा नवीन चाली शोधल्या की ज्या मानवी विश्वविजेत्यांनाही चकित करून गेल्या.',
            example: 'गोदामातील रोबोट्स आणि स्मार्ट वाहतूक सिग्नल्सदेखील याच तंत्राने वेळ वाचवतात.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: भूलभुलैयातून बाहेर पडणारा रोबोट',
            scenario: 'पहिल्या प्रयत्नात रोबोट भिंतींवर आदळतो (-५ गुण).',
            howItWorks: '५०० व्या प्रयत्नापर्यंत तो बंद रस्ते लक्षात ठेवतो आणि बक्षीस देणारा बाहेरचा मार्ग (+२० गुण) अचूक शोधतो.',
          },
          {
            title: 'प्रात्यक्षिक २: स्मार्ट वाहतूक सिग्नल',
            scenario: 'सकाळी शाळेच्या वेळेत एका रस्त्यावर मोठी रांग लागते.',
            howItWorks: 'रांग कमी केल्यास बक्षीस मिळणारे RL मॉडेल हिरव्या दिव्याची वेळ आपोआप वाढवून कोंडी सोडवते.',
          },
        ],
        keyPoints: [
          'रिइन्फोर्समेंट लर्निंगमध्ये एजंट वातावरणाशी संवाद साधत चुकांतून शिकतो.',
          'योग्य कृतींना बक्षीस तर चुकीच्या निर्णयांना दंडाचे गुण दिले जातात.',
          'प्रत्येक परिस्थितीत सर्वोत्तम कृती निवडण्याच्या योजनेला पॉलिसी म्हणतात.',
          'अल्फागो, रोबोटचे संतुलन आणि वाहतूक नियमन यांत याचा वापर होतो.',
        ],
        summary:
          'रिइन्फोर्समेंट लर्निंग नैसर्गिक कौशल्य शिकण्यासारखे आहे; हजारो प्रयत्नांनंतर बक्षीस व दंडाच्या संकेतांतून AI विजेती रणनीती तयार करतो.',
        revision: {
          quickRecap: 'एजंट → कृती → वातावरण → नवीन स्थिती + बक्षीस/दंड → उत्कृष्ट धोरण.',
          glossary: [
            { term: 'एजंट (Agent)', meaning: 'वातावरणात कृती करून शिकणारा AI निर्णयकर्ता.' },
            { term: 'वातावरण (Environment)', meaning: 'ज्या खेळात किंवा परिस्थितीत एजंट कार्य करतो ते जग.' },
            { term: 'बक्षीस संकेत (Reward)', meaning: 'कृती योग्य होती का अयोग्य हे सांगणारे संख्यात्मक गुण.' },
          ],
          memoryTip: 'व्हिडिओ गेमसारखे लक्षात ठेवा: बरोबर पाऊल = +१० नाणी, सापळा = -१० गुण, आणि शेवटी विजेती रणनीती!',
        },
        practiceActivity: {
          title: '४×४ कोडे बक्षीस खेळ खेळा',
          steps: [
            'वहीत ४×४ चौकोन काढा: सुरुवात (१,१), सापळा (२,२) (-१०) आणि ध्येय (४,४) (+२०) ठरवा.',
            'मित्राला नाणे एक घर पुढे सरकवायला सांगा आणि तुम्ही फक्त +१० जवळ, -१० सापळा किंवा -१ पाऊल इतकेच गुण सांगा.',
            'पहिल्या प्रयत्नात आणि तिसऱ्या प्रयत्नात किती पावले लागली ते नोंदवा!',
          ],
          reflectionQuestion: 'जर रचनाकाराने वेळ वाया गेल्याचा दंड न ठेवता फक्त नाणी गोळा करण्यास बक्षीस ठेवले, तर रोबोट कोणती चूक करू शकतो?',
        },
        visualCaption: 'एजंट, कृती, वातावरण आणि बक्षीस/दंड यांमधील रिइन्फोर्समेंट लर्निंग चक्र.',
        visualAccessibilityDescription: 'वर्तुळाकार आकृती ज्यात एजंट कृती करतो आणि वातावरणाकडून नवीन स्थिती व +१० बक्षीस किंवा -१० दंड परत मिळतो.',
      },
      Hindi: {
        title: 'रिइन्फोर्समेंट लर्निंग: प्रयास और भूल से सीखना',
        subtitle: 'इनाम और दंड के ज़रिए खेल और रोबोटिक्स में महारत हासिल करना',
        introduction:
          'याद कीजिए आपने साइकिल चलाना कैसे सीखा! किसी ने आपको 200 पन्नों की किताब नहीं थमाई—आपने कोशिश की, संतुलन बिगड़ा, संभले और सीधे चलने पर खुशी महसूस हुई। प्रयास और अनुभव से सीखने का यही चक्र रिइन्फोर्समेंट लर्निंग है!',
        simpleExplanation:
          'रिइन्फोर्समेंट लर्निंग (RL) में एक AI "एजेंट" अपने "वातावरण" के साथ काम करता है। सही कदम पर उसे सकारात्मक अंक (+10 इनाम) मिलते हैं और गलती पर नकारात्मक अंक (-10 दंड)। हज़ारों अभ्यास दौरों के बाद एजेंट अधिकतम स्कोर दिलाने वाली स्मार्ट नीति (Policy) सीख लेता है।',
        topics: [
          {
            topicTitle: '1. एजेंट, वातावरण, स्थिति और क्रिया',
            explanation:
              'सीखने वाला AI एजेंट होता है, वह जिस दुनिया या खेल में काम करता है वह वातावरण है, मौजूदा हालात स्थिति हैं और चुना गया कदम क्रिया है।',
            example: 'भूलभुलैया में रोबोट एजेंट है, दीवारें वातावरण हैं और बाएं या आगे मुड़ना क्रिया है।',
          },
          {
            topicTitle: '2. इनाम, दंड और दूरगामी योजना',
            explanation:
              'कुशल RL एजेंट केवल तुरंत मिलने वाले छोटे अंक नहीं देखता, बल्कि कई कदम आगे की सोचकर बड़ी जीत का रास्ता चुनता है।',
            example: 'शतरंज में दो चाल बाद विरोधी का वज़ीर लेने के लिए एक छोटा मोहरा बलिदान करना।',
          },
          {
            topicTitle: '3. अल्फागो (AlphaGo) और रोबोटिक्स',
            explanation:
              'AlphaGo ने खुद के साथ लाखों मैच खेलकर ऐसी रचनात्मक चालें खोजीं जिन्होंने विश्व चैंपियन को भी हरा दिया।',
            example: 'गोदाम के रोबोट और स्मार्ट ट्रैफिक सिग्नल भी इंतज़ार कम करने के लिए RL का उपयोग करते हैं।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: भूलभुलैया से बाहर निकलने वाला रोबोट',
            scenario: 'पहले प्रयास में रोबोट बार-बार दीवार से टकराता है (-5 दंड)।',
            howItWorks: '500वें प्रयास तक वह बंद रास्तों से बचकर सीधे निकास (+20 इनाम) तक तेज़ी से पहुंच जाता है।',
          },
          {
            title: 'प्रदर्शन 2: स्मार्ट ट्रैफिक सिग्नल नियंत्रण',
            scenario: 'सुबह स्कूल समय में एक सड़क पर भारी भीड़ होती है।',
            howItWorks: 'छोटी कतारों पर इनाम पाने वाला RL मॉडल हरे सिग्नल का समय अपने आप समायोजित कर देता है।',
          },
        ],
        keyPoints: [
          'रिइन्फोर्समेंट लर्निंग प्रयास और त्रुटि के ज़रिए एजेंट को वातावरण में प्रशिक्षित करती है।',
          'सही क्रियाओं को इनाम और गलतियों को दंड के अंक मिलते हैं।',
          'पॉलिसी वह सीखी हुई रणनीति है जो हर स्थिति में सबसे अच्छा कदम चुनती है।',
          'AlphaGo, रोबोट संतुलन और स्मार्ट ट्रैफिक सिस्टम RL पर आधारित हैं।',
        ],
        summary:
          'रिइन्फोर्समेंट लर्निंग वास्तविक कौशल सीखने जैसी है; हज़ारों प्रयासों और इनाम-दंड संकेतों से AI विजयी रणनीति खोज लेता है।',
        revision: {
          quickRecap: 'एजेंट → क्रिया → वातावरण → नई स्थिति + इनाम/दंड → बेहतर नीति।',
          glossary: [
            { term: 'एजेंट (Agent)', meaning: 'वातावरण में निर्णय लेकर सीखने वाला AI सिस्टम।' },
            { term: 'वातावरण (Environment)', meaning: 'वह खेल या परिवेश जिसमें एजेंट कार्य करता है।' },
            { term: 'इनाम संकेत (Reward)', meaning: 'अच्छा या बुरा परिणाम बताने वाला संख्यात्मक फीडबैक।' },
          ],
          memoryTip: 'वीडियो गेम की तरह याद रखें: सही चाल पर +10 सिक्के, जाल में फंसने पर -10 अंक!',
        },
        practiceActivity: {
          title: '4×4 ग्रिड इनाम खेल खेलें',
          steps: [
            'कॉपी में 4×4 ग्रिड बनाएं: शुरुआत (1,1), जाल (2,2) (-10) और लक्ष्य (4,4) (+20)।',
            'अपने साथी से सिक्का एक कदम बढ़ाने को कहें और केवल "+10 पास", "-10 जाल" या "-1 कदम" बोलें।',
            'प्रयास 1 और प्रयास 3 में लगे कुल कदमों की संख्या की तुलना करें!',
          ],
          reflectionQuestion: 'यदि डिज़ाइनर समय बर्बाद करने पर दंड न लगाए और केवल सिक्के उठाने पर इनाम दे, तो रोबोट क्या अजीब गलती कर सकता है?',
        },
        visualCaption: 'एजेंट, क्रिया, वातावरण और इनाम-दंड के बीच बंद-लूप रिइन्फोर्समेंट लर्निंग चक्र।',
        visualAccessibilityDescription: 'चित्र जिसमें एजेंट द्वारा वातावरण में क्रिया करने और बदले में स्थिति व +10 इनाम / -10 दंड मिलने का चक्र दिखाया गया है।',
      },
    },
  },

  'ai-les-7': {
    lessonId: 'ai-les-7',
    classBand: 'Classes 4–10 · Visual AI',
    diagramTitle: 'Digital Image Pixel Grid (0–255) & RGB Additive Color Channels',
    visualSteps: [
      { label: 'Step 1 · Grid of Pixels', detail: 'Every digital photo breaks down into thousands of tiny square cells called pixels.' },
      { label: 'Step 2 · Grayscale Numbers', detail: 'In grayscale, 0 means pure black, 255 means pure white, and 128 is mid-gray.' },
      { label: 'Step 3 · RGB Color Channels', detail: 'Color photos layer three number grids—Red, Green, and Blue—to mix millions of shades.' },
    ],
    localized: {
      English: {
        title: 'How Computers Interpret Images and Pixels',
        subtitle: 'Inside the hidden grid of numbers and RGB colors behind every digital photo',
        introduction:
          'When you look at a photo of a sunflower, your eyes see bright yellow petals and green leaves. When a computer opens that exact photo, it sees zero petals—only a giant spreadsheet of numbers!',
        simpleExplanation:
          'Every digital picture is divided into a grid of tiny squares called pixels (short for "picture elements"). Each pixel stores numbers representing brightness: in grayscale, 0 is completely black and 255 is pure white. Color screens combine three stacked grids—Red, Green, and Blue (RGB)—so an AI reads number patterns to spot edges and shapes.',
        topics: [
          {
            topicTitle: '1. Pixels: The Building Blocks of Pictures',
            explanation:
              'Zoom far enough into any phone selfie and crisp curves turn into square mosaic tiles. More pixels per inch mean sharper HD resolution.',
            example: 'An HD 1920 × 1080 screen displays over 2 million tiny pixels simultaneously.',
          },
          {
            topicTitle: '2. 8-Bit Grayscale Intensity (0 to 255)',
            explanation:
              'Computers store brightness using 8 bits, giving 256 levels from 0 (pitch black) through medium grays up to 255 (bright white).',
            example: 'Where numbers jump suddenly from 20 to 230 next door, an AI detects a sharp object edge!',
          },
          {
            topicTitle: '3. Mixing Red, Green, and Blue (RGB)',
            explanation:
              'Because human eyes sense red, green, and blue light, digital cameras save three separate matrices. Mixing (255, 255, 0) creates yellow, while (255, 255, 255) makes white.',
            example: 'Orange traffic cones have high Red (~255), medium Green (~120), and low Blue (~0).',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Finding an Edge with Subtraction',
            scenario: 'Pixel A = 20 (dark hair) sits right beside Pixel B = 240 (bright sky).',
            howItWorks: 'The difference (240 − 20 = 220) is huge, telling the Computer Vision program: "A strong boundary sits right here!"',
          },
          {
            title: 'Demonstration 2: Secret Smiley Matrix',
            scenario: 'A 5×5 grid contains 255 everywhere except 0s at two eye cells and a curved smile row.',
            howItWorks: 'Humans see a smiling face, while the AI sees a structured 2D matrix of 255s and 0s.',
          },
        ],
        keyPoints: [
          'A pixel (picture element) is the smallest individual square of a digital image.',
          'Computers interpret images as structured grids (matrices) of numbers.',
          'In 8-bit grayscale, 0 stands for pure black and 255 stands for pure white.',
          'Digital color photos blend Red, Green, and Blue (RGB) channels.',
        ],
        summary:
          'Computer Vision begins with numbers: turning images into pixel grids and RGB matrices lets math algorithms locate edges, colors, and objects.',
        revision: {
          quickRecap: 'Image = Matrix of Pixels | Grayscale: 0 (Black) to 255 (White) | Color: R + G + B.',
          glossary: [
            { term: 'Pixel', meaning: 'Short for picture element; the tiniest square dot in a digital image.' },
            { term: 'RGB Color Model', meaning: 'Additive color system combining Red, Green, and Blue light levels.' },
            { term: 'Image Matrix', meaning: 'A rectangular table of numbers storing pixel brightness values.' },
          ],
          memoryTip: '0 = Zero Light (Black) and 255 = Full Bright Light (White)!',
        },
        practiceActivity: {
          title: 'Code a 5×5 Graph-Paper Pixel Drawing',
          steps: [
            'Draw a 5×5 square grid on graph paper or in your notebook.',
            'Write 0 in squares forming the letter "T" and 255 in all empty background squares.',
            'Color the 0 squares dark with a pencil to see how your numerical matrix becomes a visible image!',
          ],
          reflectionQuestion: 'Why does a 4K photograph take much more phone storage than a tiny 64×64 icon?',
        },
        visualCaption: '8×8 pixel luminance matrix showing 0–255 brightness values alongside the RGB three-channel stack.',
        visualAccessibilityDescription: 'Diagram displaying a numbered grayscale grid where 0 is black and 255 is white, beside stacked Red, Green, and Blue RGB channels combining into full color.',
      },
      Marathi: {
        title: 'संगणक चित्रे आणि पिक्सेल्स कसे ओळखतो?',
        subtitle: 'प्रत्येक डिजिटल फोटोमागील संख्यांचे जाळे आणि RGB रंगांचे विज्ञान',
        introduction:
          'तुम्ही जेव्हा सूर्यफुलाचा फोटो पाहता तेव्हा तुम्हाला पिवळ्या पाकळ्या आणि हिरवी पाने दिसतात. पण संगणक जेव्हा तोच फोटो उघडतो तेव्हा त्याला पाकळ्या दिसत नाहीत—त्याला फक्त संख्यांचा एक मोठा तक्ता दिसतो!',
        simpleExplanation:
          'प्रत्येक डिजिटल चित्र "पिक्सेल" नावाच्या अगदी लहान चौकोनांनी बनलेले असते. प्रत्येक पिक्सेलमध्ये प्रकाशाची तीव्रता सांगणारा आकडा असतो: कृष्णधवल चित्रात ० म्हणजे पूर्ण काळा आणि २५५ म्हणजे शुभ्र पांढरा. रंगीत चित्रांमध्ये लाल, हिरवा आणि निळा (RGB) असे तीन थर असतात, ज्यावरून AI चित्रातील कडा व आकार ओळखतो.',
        topics: [
          {
            topicTitle: '१. पिक्सेल: डिजिटल चित्राचा मूलभूत घटक',
            explanation:
              'कोणताही फोटो खूप झूम करून पाहिला तर वळणदार रेषा लहान चौकोनांत दिसतात. जितके जास्त पिक्सेल्स, तितका फोटो अधिक स्पष्ट दिसतो.',
            example: 'एका HD स्क्रीनवर एकाच वेळी २० लाखांहून अधिक पिक्सेल्स चमकतात.',
          },
          {
            topicTitle: '२. कृष्णधवल मूल्ये (० ते २५५)',
            explanation:
              'संगणक प्रकाशाची पातळी ० (काळा) ते २५५ (पांढरा) या २५६ अंकांत मोजतो. शेजारील दोन पिक्सेल्समध्ये अंकांचा मोठा फरक दिसल्यास तेथे वस्तूची कड असल्याचे समजते.',
            example: 'काळे केस (२०) आणि चमकदार आकाश (२४०) यांच्या सीमेवर मोठा फरक दिसतो.',
          },
          {
            topicTitle: '३. लाल, हिरवा आणि निळा (RGB) रंगसंगती',
            explanation:
              'कॅमेरे प्रत्येक पिक्सेलसाठी Red, Green आणि Blue चे तीन आकडे जतन करतात. (२५५, २५५, ०) पासून पिवळा तर तिन्ही २५५ असल्यास पांढरा रंग तयार होतो.',
            example: 'रस्त्यावरील केशरी शंकूमध्ये लाल जास्त, हिरवा मध्यम आणि निळा कमी असतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: संख्यांच्या वजाबाकीतून कड शोधणे',
            scenario: 'पिक्सेल अ = २० आणि शेजारील पिक्सेल ब = २४०.',
            howItWorks: 'दोन्हींतील फरक २२० इतका मोठा असल्याने कॉम्प्युटर व्हिजन प्रणाली लगेच ओळखते की येथे स्पष्ट सीमा आहे.',
          },
          {
            title: 'प्रात्यक्षिक २: अंकांच्या तक्त्यातील स्मायली',
            scenario: '५×५ रकान्यांत सर्वत्र २५५ आणि डोळे व हसऱ्या रेषेच्या जागी ० लिहिले आहेत.',
            howItWorks: 'माणसाला हसरा चेहरा दिसतो, तर संगणकाला २५५ आणि ० चा संख्यात्मक मॅट्रिक्स दिसतो.',
          },
        ],
        keyPoints: [
          'पिक्सेल (Picture Element) हा डिजिटल चित्राचा सर्वात लहान घटक आहे.',
          'संगणक चित्रे नेहमी संख्यांच्या चौकोनी जाळ्याच्या (Matrix) स्वरूपात वाचतो.',
          '८-बिट कृष्णधवल चित्रात ० म्हणजे काळा आणि २५५ म्हणजे पूर्ण पांढरा रंग असतो.',
          'रंगीत चित्रांमध्ये Red, Green आणि Blue (RGB) हे तीन रंगथर एकत्र काम करतात.',
        ],
        summary:
          'कॉम्प्युटर व्हिजनची सुरुवात गणितापासून होते—चित्रांचे पिक्सेल संख्यांत आणि RGB थरांत रूपांतर झाल्यामुळे AI आकार व वस्तू ओळखू शकतो.',
        revision: {
          quickRecap: 'चित्र = पिक्सेल्सचा तक्ता | ० (काळा) ते २५५ (पांढरा) | रंग = R + G + B.',
          glossary: [
            { term: 'पिक्सेल (Pixel)', meaning: 'डिजिटल प्रतिमेतील सर्वात लहान चौकोनी ठिपका.' },
            { term: 'RGB प्रणाली', meaning: 'लाल, हिरवा आणि निळा प्रकाश मिसळून रंग तयार करण्याची पद्धत.' },
            { term: 'इमेज मॅट्रिक्स', meaning: 'पिक्सेलची चमक दर्शवणारा संख्यांचा आयताकृती तक्ता.' },
          ],
          memoryTip: '० म्हणजे शून्य प्रकाश (काळा) आणि २५५ म्हणजे पूर्ण उजेड (पांढरा)!',
        },
        practiceActivity: {
          title: 'आलेख कागदावर ५×५ पिक्सेल चित्र कोड करा',
          steps: [
            'वहीत किंवा आलेख कागदावर ५×५ चौकोनी जाळे काढा.',
            '"T" अक्षर तयार करणाऱ्या घरांत ० आणि उरलेल्या रकान्यांत २५५ लिहा.',
            '० लिहिलेले सर्व रकाने पेन्सिलने रंगवून संख्यांपासून चित्र कसे बनते ते पहा!',
          ],
          reflectionQuestion: 'साध्या ६४×६४ आयकॉनपेक्षा ४K फोटोला मोबाईलमध्ये खूप जास्त जागा का लागते?',
        },
        visualCaption: '० ते २५५ चमक दर्शवणारे पिक्सेल जाळे आणि RGB तीन रंगथरांची आकृती.',
        visualAccessibilityDescription: 'आकृतीत ० (काळा) ते २५५ (पांढरा) अंकांचा तक्ता आणि लाल, हिरवा, निळा RGB थर एकत्र येताना दाखवले आहेत.',
      },
      Hindi: {
        title: 'कंप्यूटर छवियों और पिक्सल को कैसे समझता है',
        subtitle: 'हर डिजिटल तस्वीर के पीछे छिपे संख्याओं के जाल और RGB रंगों का विज्ञान',
        introduction:
          'जब आप सूरजमुखी की तस्वीर देखते हैं तो आपको पीली पंखुड़ियां और हरे पत्ते दिखाई देते हैं। लेकिन जब कंप्यूटर वही तस्वीर खोलता है तो उसे कोई फूल नहीं दिखता—उसे केवल संख्याओं का एक विशाल ग्रिड दिखाई देता है!',
        simpleExplanation:
          'हर डिजिटल चित्र "पिक्सल" नामक छोटे-छोटे चौकोर बिंदुओं से बनता है। ग्रेस्केल चित्र में 0 का अर्थ गहरा काला और 255 का अर्थ चमकदार सफेद होता है। रंगीन चित्र लाल, हरे और नीले (RGB) तीन नंबर ग्रिड को जोड़कर करोड़ों रंग बनाते हैं।',
        topics: [
          {
            topicTitle: '1. पिक्सल: डिजिटल चित्र की सबसे छोटी इकाई',
            explanation:
              'किसी फोटो को बहुत ज़ूम करने पर गोल किनारे चौकोर टाइलों में बदल जाते हैं। जितने अधिक पिक्सल होंगे, तस्वीर उतनी ही स्पष्ट दिखेगी।',
            example: 'एक HD स्क्रीन पर एक साथ 20 लाख से अधिक छोटे पिक्सल चमकते हैं।',
          },
          {
            topicTitle: '2. ग्रेस्केल चमक का पैमाना (0 से 255)',
            explanation:
              'कंप्यूटर 8-बिट में चमक को 0 (काला) से 255 (सफेद) तक मापता है। जहाँ पास वाले पिक्सल की संख्या तेजी से बदलती है, वहाँ AI किनारा पहचान लेता है।',
            example: 'काले बाल (20) और चमकते आसमान (240) के बीच बड़ा अंतर किनारे का संकेत देता है।',
          },
          {
            topicTitle: '3. लाल, हरा और नीला (RGB) रंग मिश्रण',
            explanation:
              'डिजिटल कैमरे Red, Green और Blue तीन अलग परतें सहेजते हैं। (255, 255, 0) पीला रंग बनाता है और तीनों 255 मिलकर सफेद रंग बनाते हैं।',
            example: 'सड़क के नारंगी कोन में लाल अधिक, हरा मध्यम और नीला लगभग शून्य होता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: संख्याओं के अंतर से किनारा ढूंढना',
            scenario: 'पिक्सल A = 20 और पास वाला पिक्सल B = 240 है।',
            howItWorks: 'अंतर (240 − 20 = 220) बहुत बड़ा होने के कारण AI तुरंत समझ जाता है कि यहाँ किसी वस्तु की सीमा है।',
          },
          {
            title: 'प्रदर्शन 2: संख्या ग्रिड से स्माइली चेहरा',
            scenario: '5×5 तालिका में आँखों और मुस्कान की जगह 0 और बाकी जगह 255 लिखा है।',
            howItWorks: 'हमें मुस्कुराता चेहरा दिखता है, जबकि कंप्यूटर को 0 और 255 का गणितीय मैट्रिक्स दिखता है।',
          },
        ],
        keyPoints: [
          'पिक्सल (Picture Element) किसी भी डिजिटल छवि की सबसे छोटी इकाई है।',
          'कंप्यूटर चित्रों को संख्याओं के दो-आयामी मैट्रिक्स के रूप में पढ़ता है।',
          '8-बिट ग्रेस्केल में 0 पूर्ण काला और 255 पूर्ण सफेद दर्शाता है।',
          'डिजिटल रंगीन चित्र Red, Green और Blue (RGB) चैनलों के मेल से बनते हैं।',
        ],
        summary:
          'कंप्यूटर विज़न की शुरुआत पिक्सल संख्याओं और RGB मैट्रिक्स से होती है, जिनकी मदद से AI किनारे, रंग और वस्तुएं पहचान पाता है।',
        revision: {
          quickRecap: 'चित्र = पिक्सल मैट्रिक्स | ग्रेस्केल: 0 (काला) से 255 (सफेद) | रंग: R + G + B।',
          glossary: [
            { term: 'पिक्सल (Pixel)', meaning: 'डिजिटल तस्वीर का सबसे छोटा चौकोर बिंदु।' },
            { term: 'RGB मॉडल', meaning: 'लाल, हरे और नीले प्रकाश को मिलाकर रंग बनाने की प्रणाली।' },
            { term: 'इमेज मैट्रिक्स', meaning: 'पिक्सल के चमक मान रखने वाली संख्याओं की तालिका।' },
          ],
          memoryTip: '0 = बिल्कुल शून्य रोशनी (काला) और 255 = पूरी चमक (सफेद)!',
        },
        practiceActivity: {
          title: 'ग्राफ पेपर पर 5×5 पिक्सल चित्र बनाएं',
          steps: [
            'कॉपी या ग्राफ पेपर पर 5×5 चौकोर ग्रिड खींचें।',
            'अक्षर "T" बनाने वाले खानों में 0 और बाकी पृष्ठभूमि में 255 लिखें।',
            '0 वाले खानों को पेंसिल से काला भरकर देखें कि संख्याएं कैसे चित्र बन जाती हैं!',
          ],
          reflectionQuestion: 'एक छोटे 64×64 आइकन की तुलना में 4K फोटो फोन में अधिक मेमोरी क्यों लेता है?',
        },
        visualCaption: '0 से 255 चमक वाला पिक्सल मैट्रिक्स और तीन RGB रंग चैनलों की संरचना।',
        visualAccessibilityDescription: 'चित्र जिसमें 0 से 255 ग्रेस्केल ग्रिड और लाल, हरे, नीले RGB चैनलों को मिलकर रंगीन तस्वीर बनाते हुए दिखाया गया है।',
      },
    },
  },

  'ai-les-8': {
    lessonId: 'ai-les-8',
    classBand: 'Classes 5–10 · Visual AI',
    diagramTitle: 'Convolutional Neural Network (CNN): Filter Kernels to Object Recognition',
    visualSteps: [
      { label: 'Step 1 · Sliding Filter', detail: 'A small 3×3 filter scans across image pixels to highlight simple edges and lines.' },
      { label: 'Step 2 · Shape Layers', detail: 'Middle layers combine lines into eyes, wheels, or leaf curves while shrinking extra size.' },
      { label: 'Step 3 · Full Object Match', detail: 'Final dense layers combine parts and announce: "Bicycle" or "Cat" with high confidence.' },
    ],
    localized: {
      English: {
        title: 'Convolutional Neural Networks (CNNs)',
        subtitle: 'How sliding magnifying-glass filters build edges into recognizable objects',
        introduction:
          'Why did old computer programs fail when a cat sat on the left side of a photo instead of the center? Because they checked pixels rigidly! Convolutional Neural Networks (CNNs) solved that forever.',
        simpleExplanation:
          'A CNN works like sliding a small magnifying glass (called a filter or kernel) across every corner of a picture. The first layers spot simple vertical and diagonal lines. Deeper layers combine those lines into textures, eyes, ears, and wheels until the final layer names the entire object—even in medical X-rays!',
        topics: [
          {
            topicTitle: '1. Sliding Filters (Convolution Kernels)',
            explanation:
              'Instead of memorizing fixed pixel coordinates, a CNN slides the same tiny 3×3 filter everywhere on the image, spotting an ear whether it appears top-left or bottom-right.',
            example: 'Moving a vertical-edge filter over a fence lights up every fence post cleanly.',
          },
          {
            topicTitle: '2. Feature Hierarchy & Pooling',
            explanation:
              'Between filter layers, Pooling shrinks feature maps down to their sharpest highlights, saving computation while keeping important shapes intact.',
            example: 'Layer 1 finds lines → Layer 2 finds circles → Layer 3 spots bike wheels → Output says "Bicycle".',
          },
          {
            topicTitle: '3. Life-Saving Medical Imaging',
            explanation:
              'Doctors pair with CNN tools to inspect chest X-rays, retina scans, and MRI images—spotting tiny fractures or early tumor shadows quickly.',
            example: 'AI flags a faint millimeter spot on a scan for a radiologist to examine closely.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Layer-by-Layer Face Recognition',
            scenario: 'Unlocking a school tablet with Face ID.',
            howItWorks: 'Early CNN layers detect bridge/brow edges, middle layers verify eye-nose spacing, and output confirms your identity.',
          },
          {
            title: 'Demonstration 2: Assisting Hospital Radiologists',
            scenario: 'Scanning 300 chest X-rays after a busy emergency shift.',
            howItWorks: 'A medical CNN highlights suspicious cloudy regions in seconds so doctors prioritize urgent patients first.',
          },
        ],
        keyPoints: [
          'Convolutional Neural Networks (CNNs) are deep networks specialized for visual images.',
          'Early layers detect simple low-level edges, corners, and color gradients.',
          'Deeper layers assemble simple shapes into complete eyes, wheels, and full objects.',
          'CNNs power medical X-ray/MRI diagnosis, face unlock, and wildlife cameras.',
        ],
        summary:
          'By sliding shared filters across images and stacking simple edges into complex parts, CNNs allow AI to recognize objects accurately anywhere in a frame.',
        revision: {
          quickRecap: 'Pixels → 3×3 Edge Filters → Curves & Parts → Object Classification.',
          glossary: [
            { term: 'CNN', meaning: 'Convolutional Neural Network built specifically to analyze grid/image data.' },
            { term: 'Filter / Kernel', meaning: 'Small sliding number grid that detects a specific visual pattern like an edge.' },
            { term: 'Feature Map', meaning: 'The highlighted map showing where a filter found its pattern in the image.' },
          ],
          memoryTip: 'Edges → Parts → Whole Object! First lines, then eyes/wheels, then the full cat or bicycle.',
        },
        practiceActivity: {
          title: 'Cardboard 3×3 Sliding Magnifier Exercise',
          steps: [
            'Cut a small 3×3 square window out of a scrap paper strip.',
            'Slide that window step-by-step across a hand-drawn house in your notebook.',
            'Note how each window position reveals only a roof slant, window corner, or door line—just like a CNN filter!',
          ],
          reflectionQuestion: 'Why is medical AI built to assist doctors rather than replace human physicians completely?',
        },
        visualCaption: 'CNN hierarchy turning an input image through 3×3 convolution filters and pooling into object predictions.',
        visualAccessibilityDescription: 'Pipeline diagram from input image across Edge Filter 3x3, Feature Maps, Shape Assembly, and final Object Classification scores.',
      },
      Marathi: {
        title: 'कन्व्होल्यूशनल न्यूरल नेटवर्क्स (CNNs)',
        subtitle: 'चित्रातील साध्या रेषांपासून संपूर्ण वस्तू ओळखणारी प्रगत यंत्रणा',
        introduction:
          'जुन्या संगणकांना फोटोतील मांजर मधोमध न बसता डाव्या कोपऱ्यात बसली तर ती ओळखता येत नसे! कन्व्होल्यूशनल न्यूरल नेटवर्क (CNN) ने ही मर्यादा कायमची दूर केली.',
        simpleExplanation:
          'CNN म्हणजे चित्रावर एक छोटे भिंग (Filter) सरकवून पाहण्याची पद्धत. पहिले थर फक्त उभ्या-आडव्या रेषा आणि कोपरे ओळखतात. पुढील थर त्या रेषांना जोडून डोळे, चाके किंवा पाने तयार करतात आणि शेवटचा थर संपूर्ण वस्तूचे नाव सांगतो—अगदी वैद्यकीय एक्स-रे तपासणीतही!',
        topics: [
          {
            topicTitle: '१. सरकणारे फिल्टर्स (Convolution Filters)',
            explanation:
              'ठराविक जागा लक्षात ठेवण्याऐवजी CNN एक ३×३ फिल्टर संपूर्ण फोटोवरून फिरवतो, त्यामुळे वस्तू फोटोत कुठेही असली तरी ती लगेच ओळखली जाते.',
            example: 'उभ्या रेषेचा फिल्टर कुंपणावरून फिरवल्यास सर्व खांब स्पष्ट चमकतात.',
          },
          {
            topicTitle: '२. पायरी-पायरीने आकार रचना आणि पूलिंग',
            explanation:
              'प्रत्येक थरानंतर पूलिंग (Pooling) महत्त्वाची माहिती ठेवून आकार लहान करते, ज्यामुळे वेग वाढतो आणि अचूकता टिकते.',
            example: 'थर १: रेषा → थर २: वर्तुळ → थर ३: चाके → उत्तर: सायकल.',
          },
          {
            topicTitle: '३. वैद्यकीय एक्स-रे आणि MRI मध्ये मदत',
            explanation:
              'डॉक्टर एक्स-रे व MRI स्कॅनमधील सूक्ष्म हाडांचे फ्रॅक्चर किंवा आजाराची सुरुवातीची लक्षणे लवकर शोधण्यासाठी CNN ची मदत घेतात.',
            example: 'स्कॅनमधील सूक्ष्म गाठ AI लगेच अधोरेखित करून डॉक्टरांचे लक्ष वेधतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: फेस अनलॉक सुरक्षा',
            scenario: 'चेहरा दाखवून टॅबलेट अनलॉक करणे.',
            howItWorks: 'सुरुवातीचे थर भुवया व नाकाच्या कडा तपासतात आणि पुढचे थर चेहऱ्याची अचूक खात्री पटवून देतात.',
          },
          {
            title: 'प्रात्यक्षिक २: रुग्णालयातील जलद एक्स-रे तपासणी',
            scenario: 'तातडीच्या कक्षात ३०० एक्स-रे तपासणे.',
            howItWorks: 'CNN काही सेकंदांत संशयास्पद भाग दाखवून डॉक्टरांना तातडीच्या रुग्णावर आधी उपचार करण्यास मदत करतो.',
          },
        ],
        keyPoints: [
          'CNN हे खास चित्रे आणि व्हिडिओ विश्लेषणासाठी बनवलेले सखोल न्यूरल नेटवर्क आहे.',
          'सुरुवातीचे थर साध्या रेषा, कडा आणि कोपरे ओळखतात.',
          'वरचे थर या आकारांना एकत्र जोडून चेहरा, वाहन किंवा पूर्ण वस्तू ओळखतात.',
          'वैद्यकीय एक्स-रे तपासणी, फेस अनलॉक आणि वन्यजीव छायाचित्रांत CNN वापरले जाते.',
        ],
        summary:
          'सरकणारे फिल्टर्स आणि बहुस्तरीय आकार-जोडणी वापरून CNN संगणकाला फोटोतील कोणत्याही कोपऱ्यातील वस्तू अचूक ओळखण्याची दृष्टी देते.',
        revision: {
          quickRecap: 'पिक्सेल्स → ३×३ कडा फिल्टर → अवयव/भाग → संपूर्ण वस्तू ओळख.',
          glossary: [
            { term: 'CNN', meaning: 'दृश्य चित्रांचे विश्लेषण करणारे कन्व्होल्यूशनल न्यूरल नेटवर्क.' },
            { term: 'फिल्टर / कर्नल', meaning: 'चित्रावर सरकून कडा किंवा नमुने शोधणारा लहान संख्या-तक्ता.' },
            { term: 'फीचर मॅप', meaning: 'फिल्टरने शोधलेले महत्त्वाचे आकार दर्शवणारा नकाशा.' },
          ],
          memoryTip: 'रेषा → भाग → पूर्ण वस्तू! आधी कडा, मग डोळे/चाके, आणि शेवटी संपूर्ण प्राणी किंवा वाहन.',
        },
        practiceActivity: {
          title: 'कागदी खिडकीतून CNN फिल्टरचा अनुभव घ्या',
          steps: [
            'कागदाच्या पट्टीवर एक लहान ३×३ चौकोनी खिडकी कापा.',
            'वहीत काढलेल्या घराच्या चित्रावरून ही खिडकी हळूहळू सरकवा.',
            'प्रत्येक वेळी फक्त छपराची तिरकी रेषा किंवा दाराचा कोपरा कसा दिसतो ते पहा—CNN फिल्टर अगदी असेच काम करतो!',
          ],
          reflectionQuestion: 'वैद्यकीय AI तंत्रज्ञान डॉक्टरांना पूर्णपणे बदलण्याऐवजी त्यांचा मदतनीस का असावे?',
        },
        visualCaption: 'इनपुट चित्रापासून ३×३ फिल्टर्स, फीचर मॅप्स आणि वस्तू ओळखीपर्यंतचा CNN प्रवास.',
        visualAccessibilityDescription: 'आकृतीमध्ये ३×३ फिल्टर कर्नल, फीचर मॅप, आकार रचना आणि अंतिम वस्तू वर्गवारी दाखवली आहे.',
      },
      Hindi: {
        title: 'कन्वॉल्यूशनल न्यूरल नेटवर्क (CNNs)',
        subtitle: 'स्लाइडिंग फ़िल्टर की मदद से सरल किनारों से पूरी वस्तुओं की पहचान',
        introduction:
          'पुराने कंप्यूटर प्रोग्राम तब अटक जाते थे जब फोटो में बिल्ली बीच के बजाय कोने में बैठी होती थी। कन्वॉल्यूशनल न्यूरल नेटवर्क (CNN) ने इस सीमा को हमेशा के लिए हल कर दिया।',
        simpleExplanation:
          'CNN किसी तस्वीर के ऊपर एक छोटे आवर्धक लेंस (फ़िल्टर) को खिसकाने जैसा काम करता है। पहली परतें सरल रेखाएं और कोने खोजती हैं। आगे की परतें उन्हें जोड़कर आँखें, पहिये और पूरी वस्तु पहचान लेती हैं—यहाँ तक कि मेडिकल एक्स-रे जांच में भी!',
        topics: [
          {
            topicTitle: '1. स्लाइडिंग फ़िल्टर (Convolution Kernels)',
            explanation:
              'निश्चित जगह रटने के बजाय CNN एक छोटा 3×3 फ़िल्टर पूरी छवि पर घुमाता है, जिससे वस्तु फोटो में कहीं भी हो तो पहचान ली जाती है।',
            example: 'ऊर्ध्वाधर किनारा फ़िल्टर बाड़ के हर खंभे को स्पष्ट उभार देता है।',
          },
          {
            topicTitle: '2. परतों में आकार रचना और पूलिंग',
            explanation:
              'हर परत के बाद पूलिंग (Pooling) ज़रूरी आकृति बचाते हुए आकार छोटा करती है ताकि प्रोसेसिंग तेज़ रहे।',
            example: 'परत 1: रेखाएं → परत 2: वृत्त → परत 3: पहिये → उत्तर: साइकिल।',
          },
          {
            topicTitle: '3. आधुनिक चिकित्सा में CNN',
            explanation:
              'डॉक्टर एक्स-रे और MRI स्कैन में बारीक फ्रैक्चर या शुरुआती ट्यूमर का पता लगाने के लिए CNN की सहायता लेते हैं।',
            example: 'रेडियोलॉजिस्ट को स्कैन में संदिग्ध मिलीमीटर धब्बे तुरंत हाईलाइट होकर दिखते हैं।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: चेहरे से टैबलेट अनलॉक',
            scenario: 'फेस आईडी से स्कूल टैबलेट खोलना।',
            howItWorks: 'शुरुआती CNN परतें भौंह और नाक की रेखाएं पढ़ती हैं और गहरी परतें चेहरे की सटीक पुष्टि करती हैं।',
          },
          {
            title: 'प्रदर्शन 2: अस्पताल में तेज़ एक्स-रे स्क्रीनिंग',
            scenario: 'आपातकालीन वार्ड में 300 एक्स-रे की जांच।',
            howItWorks: 'CNN कुछ ही सेकंड में संदिग्ध हिस्से चिह्नित कर देता है ताकि गंभीर मरीजों को पहले इलाज मिल सके।',
          },
        ],
        keyPoints: [
          'CNN कंप्यूटर विज़न और इमेज विश्लेषण के लिए बना विशेष डीप लर्निंग नेटवर्क है।',
          'प्रारंभिक परतें सरल किनारे, रेखाएं और कोने पहचानती हैं।',
          'उच्च परतें उन्हें जोड़कर आँखें, पहिये और पूरी वस्तुओं की पहचान करती हैं।',
          'चिकित्सा स्कैन, फेस अनलॉक और वन्यजीव निगरानी में CNN का उपयोग होता है।',
        ],
        summary:
          'पूरी छवि पर फ़िल्टर घुमाकर और सरल किनारों को जटिल आकृतियों में जोड़कर CNN मशीनों को सटीक दृष्टि प्रदान करता है।',
        revision: {
          quickRecap: 'पिक्सल → 3×3 किनारा फ़िल्टर → अंग व आकार → पूरी वस्तु की पहचान।',
          glossary: [
            { term: 'CNN', meaning: 'इमेज डेटा का विश्लेषण करने वाला कन्वॉल्यूशनल न्यूरल नेटवर्क।' },
            { term: 'फ़िल्टर / कर्नल', meaning: 'छवि पर खिसककर विशेष पैटर्न खोजने वाला छोटा संख्या ग्रिड।' },
            { term: 'फीचर मैप', meaning: 'फ़िल्टर द्वारा पहचाने गए किनारों व आकृतियों का परिणामी नक्शा।' },
          ],
          memoryTip: 'रेखाएं → हिस्से → पूरी वस्तु! पहले किनारे, फिर आँखें/पहिये, और अंत में पूरा चित्र।',
        },
        practiceActivity: {
          title: 'कागज की 3×3 खिड़की से CNN का अभ्यास',
          steps: [
            'कागज की पट्टी पर एक छोटी 3×3 चौकोर खिड़की काटें।',
            'कॉपी में बने घर के चित्र पर इस खिड़की को एक-एक कदम आगे खिसकाएं।',
            'देखें कि हर कदम पर केवल छत की तिरछी रेखा या दरवाजे का कोना कैसे दिखता है!',
          ],
          reflectionQuestion: 'चिकित्सा में AI को डॉक्टरों का प्रतिस्थापन न बनाकर सहायक क्यों रखा जाता है?',
        },
        visualCaption: 'इनपुट छवि से 3×3 फ़िल्टर, फीचर मैप और अंतिम वस्तु पहचान तक CNN की प्रक्रिया।',
        visualAccessibilityDescription: 'चित्र जिसमें इनपुट छवि, 3×3 किनारा फ़िल्टर, फीचर मैप और अंतिम वस्तु वर्गीकरण चरण दिखाए गए हैं।',
      },
    },
  },

  'ai-les-9': {
    lessonId: 'ai-les-9',
    classBand: 'Classes 5–10 · Visual AI',
    diagramTitle: 'Autonomous Car Multi-Sensor Fusion: Cameras, LiDAR & Radar Perception',
    visualSteps: [
      { label: 'Step 1 · 360° Sensor Sweep', detail: 'Optical cameras, laser LiDAR, and radar continuously scan roads 30–60 times per second.' },
      { label: 'Step 2 · Object Bounding Boxes', detail: 'Computer vision tags pedestrians, cyclists, traffic lights, and lane markings.' },
      { label: 'Step 3 · Safe Path Decision', detail: 'Onboard AI computes braking distance and steering angles faster than human reaction.' },
    ],
    localized: {
      English: {
        title: 'Autonomous Vehicles: Self-Driving Cars',
        subtitle: 'Merging optical cameras, LiDAR laser scans, and real-time AI decisions on the road',
        introduction:
          'Imagine a car that never gets distracted by a ringing phone, never drives drowsily, and watches every direction around it simultaneously—front, sides, and back. Let’s explore how Computer Vision gives autonomous vehicles eyes and reflexes.',
        simpleExplanation:
          'A self-driving vehicle does not rely on a single camera. It blends three types of sensors—Sensor Fusion: optical cameras (for colors and road signs), LiDAR (spinning lasers mapping exact 3D distances), and radar (tracking speeds even through heavy fog). An onboard AI analyzes 30 to 60 frames every second to steer and brake safely.',
        topics: [
          {
            topicTitle: '1. Cameras vs. LiDAR vs. Radar (Sensor Fusion)',
            explanation:
              'Cameras read red/green lights and text signs, LiDAR shoots harmless laser pulses to measure precise 3D object shapes, and Radar uses radio waves to detect speed through rain or mist.',
            example: 'Even in dark night rain where a camera struggles, Radar and LiDAR still measure the car ahead.',
          },
          {
            topicTitle: '2. Real-Time Perception at 60 FPS',
            explanation:
              'At highway speed, a car covers 30 meters per second. Perception neural networks inspect 30–60 frames per second to draw bounding boxes around pedestrians, bicycles, and lanes.',
            example: 'Spotting a cricket ball rolling onto the street warns the car before a child follows it.',
          },
          {
            topicTitle: '3. Path Planning & Safe Braking Control',
            explanation:
              'Once obstacles are mapped, planning software computes smooth steering curves, safe following gaps, and emergency braking commands within milliseconds.',
            example: 'Yielding smoothly at a zebra crossing whenever pedestrian intent is detected.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Stopping at a Zebra Crosswalk',
            scenario: 'A pedestrian approaches a crosswalk in front of a yellow traffic signal.',
            howItWorks: 'Camera vision classifies the yellow light + pedestrian bounding box; LiDAR measures 18m exact distance; brakes apply smoothly.',
          },
          {
            title: 'Demonstration 2: Driving Through Monsoon Fog',
            scenario: 'Heavy mist blurs optical visibility down to 15 meters.',
            howItWorks: 'Radar pulses penetrate fog cleanly to track the exact relative velocity of vehicles ahead.',
          },
        ],
        keyPoints: [
          'Autonomous vehicles combine optical cameras, LiDAR laser scanners, and radar (Sensor Fusion).',
          'LiDAR uses laser pulses to build a precise 3D distance map around the vehicle.',
          'Perception systems analyze 30–60 frames per second to detect lanes, signs, and pedestrians.',
          'Decision software calculates safe steering and braking faster than human reflexes.',
        ],
        summary:
          'By fusing camera color vision, LiDAR 3D laser depth, and radar weather-proof tracking at 60 frames per second, self-driving AI navigates complex roads safely.',
        revision: {
          quickRecap: 'Camera (Color/Signs) + LiDAR (3D Laser Depth) + Radar (Fog/Speed) = Safe Autonomous Navigation.',
          glossary: [
            { term: 'LiDAR', meaning: 'Light Detection and Ranging—measures 3D distances using laser pulses.' },
            { term: 'Sensor Fusion', meaning: 'Combining data from multiple sensors for stronger accuracy and safety.' },
            { term: 'Bounding Box', meaning: 'A rectangular detection frame drawn by vision AI around recognized objects.' },
          ],
          memoryTip: 'C–L–R: Camera sees Colors, LiDAR measures Laser 3D distance, Radar tracks Rain & speed!',
        },
        practiceActivity: {
          title: 'Design a Safe Road Sensor Checklist',
          steps: [
            'Draw a top-down car in your notebook facing a busy Indian school crossing.',
            'Draw cones showing where Front Cameras (signs), Rooftop LiDAR (360° obstacles), and Bumper Radar (speed) point.',
            'Label 3 hazards the car must never miss (school bus stop sign, cyclist, puddle/barrier).',
          ],
          reflectionQuestion: 'Why is relying on ONLY optical cameras without radar or LiDAR risky in bad weather?',
        },
        visualCaption: 'Multi-sensor autonomous perception map integrating LiDAR rings, camera bounding boxes, and safe trajectory planning.',
        visualAccessibilityDescription: 'Diagram of a self-driving car emitting 360-degree LiDAR rings, camera bounding boxes on a pedestrian and traffic light, and radar velocity arrows along the road.',
      },
      Marathi: {
        title: 'स्वयंचलित वाहने: स्वतः चालणाऱ्या मोटारी',
        subtitle: 'कॅमेरा, LiDAR लेझर आणि रडारच्या मदतीने सुरक्षित रस्ता प्रवास',
        introduction:
          'कल्पना करा की एक अशी गाडी आहे जी कधीच फोनमुळे लक्ष विचलित करत नाही, तिला कधी झोप येत नाही आणि ती एकाच वेळी पुढे, मागे व दोन्ही बाजूंना पाहू शकते! कॉम्प्युटर व्हिजन स्वयंचलित वाहनांना हे डोळे कसे देते ते पाहूया.',
        simpleExplanation:
          'स्वतः चालणारी गाडी एकाच कॅमेऱ्यावर अवलंबून राहत नाही. ती तीन संवेदकांचा संगम (Sensor Fusion) वापरते: कॅमेरा (रंग व पाट्या वाचण्यासाठी), LiDAR (लेझर किरणांद्वारे ३D अंतर मोजण्यासाठी) आणि रडार (धुक्यातही वेग ओळखण्यासाठी). तिचे संगणक सेकंदाला ३० ते ६० वेळा रस्ता तपासून सुरक्षित ब्रेक आणि वळण ठरवतात.',
        topics: [
          {
            topicTitle: '१. कॅमेरा, LiDAR आणि रडार (Sensor Fusion)',
            explanation:
              'कॅमेरा लाल-हिरवे सिग्नल ओळखतो, LiDAR लेझरच्या साहाय्याने वस्तूंचा अचूक ३D नकाशा बनवतो आणि रडार पाऊस किंवा धुक्यातही पुढील वाहनाचा वेग मोजतो.',
            example: 'रात्रीच्या धुक्यात कॅमेरा अस्पष्ट झाला तरी रडार आणि LiDAR पुढील ट्रकचे अंतर अचूक मोजतात.',
          },
          {
            topicTitle: '२. सेकंदाला ६० फ्रेम्सचे जलद आकलन',
            explanation:
              'महामार्गावर गाडी एका सेकंदात ३० मीटर अंतर पार करते. म्हणूनच वाहनातील AI सेकंदाला ३० ते ६० चित्रांचे विश्लेषण करून पादचारी आणि रेषा ओळखतो.',
            example: 'रस्त्यावर अचानक आलेला चेंडू पाहून मूल धावत येईल याचा अंदाज आधीच घेतला जातो.',
          },
          {
            topicTitle: '३. सुरक्षित मार्ग आणि वेग नियंत्रण',
            explanation:
              'अडथळे ओळखल्यानंतर संगणक किती वळायचे, किती अंतर ठेवायचे आणि कधी ब्रेक दाबायचा याचा काही मिलिसेकंदांत निर्णय घेतो.',
            example: 'झेंब्रा क्रॉसिंगवर पादचारी दिसताच गाडी आपोआप शांतपणे थांबते.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: झेंब्रा क्रॉसिंगवर सुरक्षित थांबा',
            scenario: 'पिवळ्या सिग्नलसमोर एक पादचारी रस्ता ओलांडण्यास येत आहे.',
            howItWorks: 'कॅमेरा सिग्नल व पादचारी ओळखतो, LiDAR १८ मीटर अंतर मोजतो आणि ब्रेक हळुवारपणे लागतात.',
          },
          {
            title: 'प्रात्यक्षिक २: पावसाळी धुक्यातील प्रवास',
            scenario: 'दाट धुक्यामुळे समोर १५ मीटरपेक्षा जास्त स्पष्ट दिसत नाही.',
            howItWorks: 'रडार लहरी धुक्यातून आरपार जाऊन पुढील वाहनाचा नेमका वेग तपासत राहतात.',
          },
        ],
        keyPoints: [
          'स्वयंचलित वाहने कॅमेरे, LiDAR लेझर आणि रडार यांचे एकत्रित तंत्रज्ञान वापरतात.',
          'LiDAR लेझर किरण सोडून परिसराचा अचूक ३D नकाशा तयार करते.',
          'सेकंदाला ३०–६० फ्रेम्स तपासून पादचारी, लेन आणि सिग्नल ओळखले जातात.',
          'निर्णय प्रणाली मानवी प्रतिसादापेक्षा वेगाने सुरक्षित वळण व ब्रेक नियंत्रित करते.',
        ],
        summary:
          'कॅमेऱ्याची रंगदृष्टी, LiDAR चे ३D अंतर आणि रडारची अचूकता एकत्र करून स्वयंचलित वाहने सेकंदाला ६० वेळा रस्ता समजून घेतात.',
        revision: {
          quickRecap: 'कॅमेरा (रंग/पाट्या) + LiDAR (३D लेझर) + रडार (धुक्यात वेग) = सुरक्षित स्वयंचलित प्रवास.',
          glossary: [
            { term: 'LiDAR', meaning: 'लेझर प्रकाशाने सभोवतालच्या वस्तूंचे अचूक ३D अंतर मोजणारे तंत्रज्ञान.' },
            { term: 'सेन्सर फ्युजन', meaning: 'अधिक अचूकतेसाठी विविध संवेदकांची माहिती एकत्र जोडण्याची प्रक्रिया.' },
            { term: 'बाउंडिंग बॉक्स', meaning: 'AI ने ओळखलेल्या वस्तूभोवती काढलेली चौकोनी ओळख चौकट.' },
          ],
          memoryTip: 'C–L–R लक्षात ठेवा: कॅमेरा (Color), LiDAR (Laser 3D), रडार (Rain आणि वेग)!',
        },
        practiceActivity: {
          title: 'शाळेजवळच्या रस्त्याचा सुरक्षा नकाशा तयार करा',
          steps: [
            'वहीत वरून दिसणाऱ्या कारचे चित्र काढा.',
            'समोरचा कॅमेरा (सिग्नल), छतावरील LiDAR (३६०° अडथळे) आणि पुढचा रडार (वेग) यांचे बाण दाखवा.',
            'शाळेच्या फाटकाजवळ कारने कोणते ३ धोके चुकवले पाहिजेत त्यांची यादी करा.',
          ],
          reflectionQuestion: 'पावसात किंवा धुक्यात फक्त कॅमेऱ्यावर अवलंबून राहणे धोकादायक का ठरू शकते?',
        },
        visualCaption: 'LiDAR रिंग्ज, कॅमेरा बाउंडिंग बॉक्स आणि रडारसह स्वयंचलित कारचा ३६०° रस्ता आढावा.',
        visualAccessibilityDescription: 'आकृतीमध्ये स्वयंचलित वाहन, ३६० अंश LiDAR लेझर कडी, पादचारी व सिग्नलवरील ओळख चौकटी आणि सुरक्षित मार्ग दाखवला आहे.',
      },
      Hindi: {
        title: 'स्वायत्त वाहन: खुद चलने वाली कारें',
        subtitle: 'कैमरा, LiDAR लेज़र स्कैन और रडार की मदद से सुरक्षित सड़क संचालन',
        introduction:
          'कल्पना कीजिए एक ऐसी कार की जिसका ध्यान कभी फोन से नहीं भटकता, जिसे कभी नींद नहीं आती और जो एक साथ चारों दिशाओं में देख सकती है! आइए जानें कि कंप्यूटर विज़न सेल्फ-ड्राइविंग कारों को कैसे सुरक्षित बनाता है।',
        simpleExplanation:
          'खुद चलने वाली कार केवल एक कैमरे पर निर्भर नहीं रहती। यह तीन सेंसर मिलाती है (Sensor Fusion): ऑप्टिकल कैमरे (रंग और साइन बोर्ड पढ़ने के लिए), LiDAR (लेज़र किरणों से सटीक 3D दूरी मापने के लिए) और रडार (कोहरे व बारिश में गति नापने के लिए)। कार का AI प्रति सेकंड 30 से 60 फ्रेम जांचकर ब्रेक और स्टीयरिंग चलाता है।',
        topics: [
          {
            topicTitle: '1. कैमरा, LiDAR और रडार (Sensor Fusion)',
            explanation:
              'कैमरा लाल-हरी बत्ती पहचानता है, LiDAR लेज़र से 3D नक्शा बनाता है और रडार धुंध में भी आगे की गाड़ी की गति मापता है।',
            example: 'तेज़ बारिश या रात के कोहरे में भी रडार और LiDAR आगे के वाहन की दूरी साफ मापते हैं।',
          },
          {
            topicTitle: '2. प्रति सेकंड 60 फ्रेम पर तेज़ पहचान',
            explanation:
              'हाईवे पर कार एक सेकंड में 30 मीटर चलती है। इसलिए AI प्रति सेकंड 30 से 60 बार तस्वीर जांचकर पैदल यात्रियों और लेन की पहचान करता है।',
            example: 'सड़क पर लुढ़कती गेंद देखकर AI बच्चे के आने से पहले ही कार धीमी कर देता है।',
          },
          {
            topicTitle: '3. पथ योजना और सुरक्षित ब्रेक नियंत्रण',
            explanation:
              'बाधाओं का नक्शा बनते ही सॉफ्टवेयर कुछ ही मिलीसेकंड में सुरक्षित मोड़, दूरी और ब्रेक लगाने का निर्णय लेता है।',
            example: 'ज़ेबरा क्रॉसिंग पर पैदल यात्री देखते ही कार आराम से रुक जाती है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: ज़ेबरा क्रॉसिंग पर रुकना',
            scenario: 'पीले सिग्नल के सामने एक पैदल यात्री क्रॉसिंग की ओर बढ़ रहा है।',
            howItWorks: 'कैमरा लाइट और यात्री को टैग करता है, LiDAR 18 मीटर दूरी मापता है और कार धीरे से रुक जाती है।',
          },
          {
            title: 'प्रदर्शन 2: मानसून के कोहरे में ड्राइविंग',
            scenario: 'घने कोहरे में दृश्यता सिर्फ 15 मीटर रह जाती है।',
            howItWorks: 'रडार तरंगें कोहरे को पार करके आगे वाले वाहन की सही गति की जानकारी देती रहती हैं।',
          },
        ],
        keyPoints: [
          'सेल्फ-ड्राइविंग कारें ऑप्टिकल कैमरे, LiDAR लेज़र और रडार का संयोजन उपयोग करती हैं।',
          'LiDAR लेज़र किरणों से आसपास का सटीक 3D दूरी मानचित्र बनाता है।',
          'परसेप्शन सिस्टम प्रति सेकंड 30–60 फ्रेम का विश्लेषण कर सड़क चिह्न व यात्री पहचानता है।',
          'निर्णय अल्गोरिदम इंसान से तेज़ गति से सुरक्षित स्टीयरिंग व ब्रेक नियंत्रित करते हैं।',
        ],
        summary:
          'कैमरे की रंग पहचान, LiDAR की 3D गहराई और रडार की मौसम-रोधी ट्रैकिंग को प्रति सेकंड 60 फ्रेम पर मिलाकर स्वायत्त वाहन सुरक्षित चलते हैं।',
        revision: {
          quickRecap: 'कैमरा (रंग/बोर्ड) + LiDAR (3D लेज़र) + रडार (कोहरा/गति) = सुरक्षित स्वायत्त ड्राइविंग।',
          glossary: [
            { term: 'LiDAR', meaning: 'लेज़र किरणों से 3D दूरी मापने वाला सेंसर।' },
            { term: 'सेंसर फ़्यूज़न', meaning: 'बेहतर सुरक्षा के लिए कई सेंसर के डेटा को एक साथ जोड़ना।' },
            { term: 'बाउंडिंग बॉक्स', meaning: 'पहचानी गई वस्तु के चारों ओर AI द्वारा बनाया गया चौकोर फ्रेम।' },
          ],
          memoryTip: 'C–L–R: कैमरा (Color), LiDAR (Laser 3D), रडार (Rain व गति)!',
        },
        practiceActivity: {
          title: 'स्कूल क्रॉसिंग सेंसर चेकलिस्ट बनाएं',
          steps: [
            'कॉपी में ऊपर से दिखती कार का चित्र बनाएं।',
            'कैमरा (ट्रैफिक साइन), रूफ LiDAR (360° बाधाएं) और बंपर रडार (गति) की दिशाएं दर्शाएं।',
            'स्कूल के पास 3 मुख्य सावधानियां लिखें जिन्हें कार को ज़रूर पहचानना चाहिए।',
          ],
          reflectionQuestion: 'खराब मौसम में केवल कैमरे के भरोसे कार चलाना जोखिम भरा क्यों होगा?',
        },
        visualCaption: 'LiDAR लेज़र रिंग्स, कैमरा बाउंडिंग बॉक्स और रडार युक्त स्वायत्त वाहन बोध चित्र।',
        visualAccessibilityDescription: 'चित्र जिसमें सेल्फ-ड्राइविंग कार, 360° LiDAR तरंगें, ट्रैफिक लाइट व पैदल यात्री के बॉक्स और सुरक्षित मार्ग दिखाया गया है।',
      },
    },
  },

  'ai-les-10': {
    lessonId: 'ai-les-10',
    classBand: 'Classes 5–10 · Language AI',
    diagramTitle: 'Tokenization Pipeline & 2D Word Embedding Semantic Map',
    visualSteps: [
      { label: 'Step 1 · Split into Tokens', detail: 'Sentences break into small pieces called tokens ("Smart", "AI", "learn", "s").' },
      { label: 'Step 2 · Numeric Vectors', detail: 'Each token maps to a list of coordinates in mathematical meaning space.' },
      { label: 'Step 3 · Semantic Neighbors', detail: 'Related words like "Doctor" and "Hospital" land close together; opposites sit apart.' },
    ],
    localized: {
      English: {
        title: 'Tokenization and Text Embeddings',
        subtitle: 'Turning human words into numbered building blocks and meaning maps for AI',
        introduction:
          'Computers are brilliant at numbers, yet letters like "A", "क", or "म" mean nothing to silicon chips by themselves. So how does AI read essays, answer questions, and translate between English, Marathi, and Hindi? Everything begins with Tokenization and Embeddings!',
        simpleExplanation:
          'First, AI chops long sentences into manageable chunks called Tokens (whole words or common word pieces). Next, Word Embeddings turn every token into coordinates on a giant meaning map so words with related ideas—like "Doctor" and "Hospital", or "Mango" and "Banana"—stand right next to each other!',
        topics: [
          {
            topicTitle: '1. Tokenization: Slicing Sentences Smartly',
            explanation:
              'Splitting only on spaces creates too many rare words like "unbelievably". Modern tokenizers split into common roots and endings ("un", "believ", "ably") and assign each piece a unique ID number.',
            example: '"Students love learning!" → ["Students", " love", " learn", "ing", "!"] → [4812, 1892, 4120, 278, 0].',
          },
          {
            topicTitle: '2. Word Embeddings: Coordinates of Meaning',
            explanation:
              'An embedding places each word at coordinates representing dozens of properties (living/non-living, food/science, positive/negative). Similar meanings sit near one another.',
            example: 'On the meaning map, "King − Man + Woman" lands remarkably close to "Queen"!',
          },
          {
            topicTitle: '3. Bridging Multilingual Vocabularies',
            explanation:
              'Because meanings sit at geometric points, multilingual models align "Water", "पाणी", and "पानी" in matching semantic neighborhoods across languages.',
            example: 'Searching "Solar Energy" can retrieve helpful notes even if the document says "सौर ऊर्जा".',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Finding Related Study Terms',
            scenario: 'A student searches a digital library for "rainforest trees".',
            howItWorks: 'Embedding distance connects "rainforest" closely to "jungle canopy" and "evergreen", returning smart matches even without exact keywords.',
          },
          {
            title: 'Demonstration 2: Why Word-Vector Math Works',
            scenario: 'Comparing capital cities and countries.',
            howItWorks: 'The vector jump from "India → New Delhi" points in nearly the same geometric direction as "Japan → Tokyo".',
          },
        ],
        keyPoints: [
          'Tokenization splits raw sentences into smaller text pieces or sub-word tokens.',
          'Each token receives a numeric ID so neural networks can process language mathematically.',
          'Word Embeddings represent semantic meanings as vector coordinates in geometric space.',
          'Words with related meanings ("Doctor" and "Hospital") sit close together in embedding space.',
        ],
        summary:
          'Tokenization breaks language into numeric units, while Word Embeddings arrange words on a geometric meaning map so AI grasps relationships between concepts.',
        revision: {
          quickRecap: 'Sentence → Tokens (Word Pieces) → Numeric IDs → Embedding Meaning Map.',
          glossary: [
            { term: 'Tokenization', meaning: 'Breaking text into smaller words or sub-word chunks.' },
            { term: 'Token', meaning: 'A single word or common sub-word piece processed by a language model.' },
            { term: 'Word Embedding', meaning: 'A numerical coordinate vector capturing a word’s semantic meaning.' },
          ],
          memoryTip: 'Tokens = Puzzle Pieces of Words; Embeddings = GPS Coordinates of Meaning!',
        },
        practiceActivity: {
          title: 'Plot Your Own 2D Word Meaning Map',
          steps: [
            'Draw an X–Y graph on paper: X-axis = Living ↔ Non-Living; Y-axis = Indoor ↔ Outdoor.',
            'Place 6 words on your map: Cat, Mango Tree, Desk, Chalk, Eagle, Laptop.',
            'Circle the two words that landed closest together and explain why their meaning coordinates match!',
          ],
          reflectionQuestion: 'Why is splitting rare words into roots and suffixes ("play" + "ing") smarter than memorizing every ending separately?',
        },
        visualCaption: 'Tokenization pipeline splitting text into chunks and plotting related meanings on a 2D embedding map.',
        visualAccessibilityDescription: 'Diagram showing a sentence broken into token chips with IDs on the left and a 2D vector plot grouping Doctor near Hospital and King near Queen on the right.',
      },
      Marathi: {
        title: 'टोकनायझेशन आणि शब्द एम्बेडिंग्स (Embeddings)',
        subtitle: 'शब्दांचे तुकडे करणे आणि अर्थाचा गणिती नकाशा तयार करणे',
        introduction:
          'संगणक फक्त आकडेच समजू शकतात; "अ", "क" किंवा "A" या अक्षरांचा त्यांना स्वतःहून अर्थ कळत नाही. मग AI मराठी, हिंदी आणि इंग्रजीतील परिच्छेद कसे वाचतो आणि भाषांतर कसे करतो? त्याचे उत्तर आहे टोकनायझेशन आणि वर्ड एम्बेडिंग्स!',
        simpleExplanation:
          'प्रथम AI लांब वाक्यांचे "टोकन" नावाच्या लहान तुकड्यांत रूपांतर करतो. त्यानंतर वर्ड एम्बेडिंग प्रत्येक टोकनला अर्थाच्या एका मोठ्या नकाशावर स्थान (Coordinates) देते—ज्यामुळे "डॉक्टर" आणि "रुग्णालय" किंवा "आंबा" आणि "केळे" हे संबंधित शब्द नकाशावर एकमेकांच्या अगदी शेजारी येतात!',
        topics: [
          {
            topicTitle: '१. टोकनायझेशन: वाक्यांचे स्मार्ट तुकडे',
            explanation:
              'प्रत्येक पूर्ण शब्दाऐवजी मूळ शब्द आणि प्रत्यय वेगळे केले जातात (उदा. "शिकवणे" = "शिकव" + "णे") आणि प्रत्येक तुकड्याला एक विशिष्ट क्रमांक दिला जातो.',
            example: '"विद्यार्थी शिकतात" → ["विद्यार्थी", "शिक", "तात"] → [१०४२, ३९८, ९१].',
          },
          {
            topicTitle: '२. वर्ड एम्बेडिंग्स: अर्थाचे सहनिर्देशांक',
            explanation:
              'एम्बेडिंगमध्ये शब्दांचा अर्थ संख्यांच्या यादीत (Vector) साठवला जातो. समान अर्थ असलेले शब्द या गणिती जागेत जवळपास राहतात.',
            example: '"राजा − पुरुष + स्त्री" हे गणित नकाशावर "राणी" शब्दाजवळ पोहोचते!',
          },
          {
            topicTitle: '३. बहुभाषिक शब्दांचा सेतू',
            explanation:
              'अर्थावर आधारित स्थानामुळे विविध भाषांतील समानार्थी संकल्पना—जसे "Water", "पाणी" आणि "पानी"—एकाच अर्थक्षेत्राजवळ जोडल्या जातात.',
            example: 'तुम्ही मराठीत शोधल्यास त्या अर्थाशी संबंधित इंग्रजी किंवा हिंदी संदर्भही AI सहज शोधतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: अभ्यास संदर्भांचा स्मार्ट शोध',
            scenario: 'विद्यार्थी डिजिटल लायब्ररीत "पर्जन्यवन झाडे" शोधतो.',
            howItWorks: 'एम्बेडिंग मधील जवळीकीमुळे AI "सदाहरित जंगल" आणि "घनदाट वृक्ष" असलेले पाठही बरोबर शोधून देतो.',
          },
          {
            title: 'प्रात्यक्षिक २: राजधानी आणि देशांचे नाते',
            scenario: 'भारत आणि नवी दिल्ली यांतील नाते तपासणे.',
            howItWorks: '"भारत → नवी दिल्ली" ही दिशा नकाशावर "जपान → टोकियो" या दिशेशी तंतोतंत जुळते.',
          },
        ],
        keyPoints: [
          'टोकनायझेशन मजकुराचे छोटे शब्द किंवा उप-शब्द तुकड्यांत विभाजन करते.',
          'प्रत्येक टोकनला संख्यात्मक आयडी मिळतो जेणेकरून न्यूरल नेटवर्क गणित करू शकेल.',
          'वर्ड एम्बेडिंग्स शब्दांचा अर्थ बहु-आयामी संख्यात्मक बिंदूंत साठवतात.',
          'संबंधित शब्द ("डॉक्टर" आणि "रुग्णालय") अर्थाच्या नकाशावर शेजारी असतात.',
        ],
        summary:
          'टोकनायझेशन भाषेला संख्यात्मक तुकड्यांत बदलते आणि एम्बेडिंग्स शब्दांना अर्थाच्या नकाशावर मांडून AI ला संदर्भ समजण्याची शक्ती देतात.',
        revision: {
          quickRecap: 'वाक्य → टोकन्स (तुकडे) → संख्या आयडी → अर्थाचा एम्बेडिंग नकाशा.',
          glossary: [
            { term: 'टोकनायझेशन', meaning: 'वाक्याचे लहान शब्द किंवा उप-शब्द तुकड्यांत रूपांतर करण्याची प्रक्रिया.' },
            { term: 'टोकन (Token)', meaning: 'भाषा मॉडेलने वाचलेला सर्वात लहान शब्द किंवा प्रत्यय घटक.' },
            { term: 'वर्ड एम्बेडिंग', meaning: 'शब्दाचा अर्थ दर्शवणारे संख्यात्मक स्थान (Vector).' },
          ],
          memoryTip: 'टोकन म्हणजे शब्दांचे तुकडे, आणि एम्बेडिंग म्हणजे त्यांच्या अर्थाचा GPS पत्ता!',
        },
        practiceActivity: {
          title: 'कागदावर २D शब्द-अर्थ नकाशा बनवा',
          steps: [
            'कागदावर X-अक्ष (सजीव ↔ निर्जीव) आणि Y-अक्ष (घरात ↔ बाहेर) काढा.',
            'त्यावर ६ शब्द बसवा: मांजर, आंब्याचे झाड, बाक, खडू, गरुड, लॅपटॉप.',
            'एकमेकांच्या सर्वात जवळ आलेल्या दोन शब्दांभोवती वर्तुळ करा आणि ते जवळ का आले ते लिहा!',
          ],
          reflectionQuestion: 'प्रत्येक शब्दाचे रूप वेगळे लक्षात ठेवण्यापेक्षा मूळ शब्द व प्रत्यय वेगळे करणे अधिक स्मार्ट का आहे?',
        },
        visualCaption: 'वाक्याचे टोकन्समध्ये रूपांतर आणि २D एम्बेडिंग नकाशावरील संबंधित शब्दांची मांडणी.',
        visualAccessibilityDescription: 'आकृतीमध्ये डावीकडे टोकन्स आणि उजवीकडे डॉक्टर-रुग्णालय तसेच राजा-राणी या शब्दांचा २D अर्थ नकाशा दाखवला आहे.',
      },
      Hindi: {
        title: 'टोकनाइजेशन और टेक्स्ट एम्बेडिंग्स',
        subtitle: 'मानवीय शब्दों को संख्याओं के टुकड़ों और अर्थ के मानचित्र में बदलना',
        introduction:
          'कंप्यूटर संख्याओं को तो तुरंत समझते हैं, लेकिन "अ", "म" या "A" अक्षरों का चिप्स के लिए अपने आप कोई अर्थ नहीं होता। फिर AI निबंध कैसे पढ़ता है और अंग्रेजी, मराठी व हिंदी में अनुवाद कैसे करता है? इसकी कुंजी है टोकनाइजेशन और एम्बेडिंग्स!',
        simpleExplanation:
          'पहले AI लंबे वाक्यों को "टोकन" नामक छोटे टुकड़ों में काटता है। इसके बाद वर्ड एम्बेडिंग्स हर टोकन को अर्थ के एक नक्शे पर स्थान (Coordinates) देते हैं, जिससे जुड़े हुए शब्द—जैसे "डॉक्टर" और "अस्पताल" या "आम" और "केला"—एक साथ पास-पास आ जाते हैं!',
        topics: [
          {
            topicTitle: '1. टोकनाइजेशन: शब्दों को स्मार्ट हिस्सों में बांटना',
            explanation:
              'हर पूरे शब्द को अलग रखने के बजाय आधुनिक टोकनाइज़र मूल शब्द और प्रत्यय को अलग टुकड़ों में बांटते हैं और हर टुकड़े को एक संख्या ID देते हैं।',
            example: '"छात्र सीखते हैं" → ["छात्र", "सीख", "ते", "हैं"] → [2104, 845, 312, 98]।',
          },
          {
            topicTitle: '2. वर्ड एम्बेडिंग्स: अर्थ के निर्देशांक',
            explanation:
              'एम्बेडिंग हर शब्द को बहु-आयामी संख्याओं की सूची (Vector) में बदलती है ताकि समान भाव वाले शब्द गणितीय रूप से पास रहें।',
            example: 'अर्थ नक्शे पर "राजा − पुरुष + स्त्री" लगभग "रानी" के स्थान पर पहुंचता है!',
          },
          {
            topicTitle: '3. बहुभाषी शब्दों का जुड़ाव',
            explanation:
              'क्योंकि एम्बेडिंग अर्थ पर आधारित होती है, इसलिए अलग-अलग भाषाओं के समान शब्द ("Water", "पाणी", "पानी") एक ही अर्थ क्षेत्र के पास जुड़ जाते हैं।',
            example: 'हिंदी में "सौर ऊर्जा" खोजने पर AI अंग्रेजी के "Solar Energy" पाठ का सही संदर्भ भी पहचान लेता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: अर्थ के आधार पर सही पाठ ढूंढना',
            scenario: 'छात्र डिजिटल लाइब्रेरी में "वर्षावन वृक्ष" खोजता है।',
            howItWorks: 'एम्बेडिंग दूरी "वर्षावन" को "सदाबहार जंगल" और "घने पेड़" से जोड़कर सटीक परिणाम दिखाती है।',
          },
          {
            title: 'प्रदर्शन 2: देश और राजधानी का वेक्टर संबंध',
            scenario: 'भारत और नई दिल्ली के बीच ज्यामितीय संबंध देखना।',
            howItWorks: '"भारत → नई दिल्ली" की दिशा नक्शे पर लगभग "जापान → टोक्यो" की दिशा जैसी होती है।',
          },
        ],
        keyPoints: [
          'टोकनाइजेशन कच्चे वाक्यों को छोटे शब्द या उप-शब्द टोकनों में तोड़ता है।',
          'प्रत्येक टोकन को एक संख्यात्मक ID दी जाती है।',
          'वर्ड एम्बेडिंग्स शब्दों के अर्थ को गणितीय सदिश (Vector) निर्देशांकों में बदलते हैं।',
          'समान अर्थ वाले शब्द ("डॉक्टर" और "अस्पताल") एम्बेडिंग स्पेस में पास-पास स्थित होते हैं।',
        ],
        summary:
          'टोकनाइजेशन भाषा को संख्यात्मक इकाइयों में बांटता है और एम्बेडिंग्स शब्दों के अर्थ को मानचित्र पर रखकर AI को संदर्भ समझने योग्य बनाते हैं।',
        revision: {
          quickRecap: 'वाक्य → टोकन (शब्द खंड) → संख्या ID → एम्बेडिंग अर्थ नक्शा।',
          glossary: [
            { term: 'टोकनाइजेशन', meaning: 'टेक्स्ट को छोटे शब्दों या उप-शब्द टुकड़ों में विभाजित करना।' },
            { term: 'टोकन', meaning: 'भाषा मॉडल द्वारा पढ़ा जाने वाला टेक्स्ट का छोटा खंड।' },
            { term: 'वर्ड एम्बेडिंग', meaning: 'शब्द के अर्थ को दर्शाने वाला संख्यात्मक सदिश।' },
          ],
          memoryTip: 'टोकन = शब्दों के पज़ल टुकड़े, और एम्बेडिंग = अर्थ का GPS पता!',
        },
        practiceActivity: {
          title: 'अपना 2D शब्द-अर्थ नक्शा बनाएं',
          steps: [
            'कागज पर X-अक्ष (सजीव ↔ निर्जीव) और Y-अक्ष (घर के अंदर ↔ बाहर) बनाएं।',
            'इस पर 6 शब्द रखें: बिल्ली, आम का पेड़, डेस्क, चॉक, बाज़, लैपटॉप।',
            'सबसे पास आए दो शब्दों पर गोला लगाएं और बताएं कि उनके अर्थ क्यों मिलते हैं!',
          ],
          reflectionQuestion: 'हर शब्द का रूप अलग रटने के बजाय मूल शब्द और प्रत्यय को अलग करना अधिक बुद्धिमानी क्यों है?',
        },
        visualCaption: 'वाक्य से टोकन विभाजन और 2D एम्बेडिंग वेक्टर नक्शे में शब्दों के अर्थ की दूरी।',
        visualAccessibilityDescription: 'चित्र जिसमें बाईं ओर वाक्य के टोकन और दाईं ओर 2D अर्थ मानचित्र में डॉक्टर-अस्पताल व राजा-रानी की निकटता दिखाई गई है।',
      },
    },
  },

  'ai-les-11': {
    lessonId: 'ai-les-11',
    classBand: 'Classes 5–10 · Language AI',
    diagramTitle: 'Speech-to-Intent Audio Pipeline & Sentiment Classification Meter',
    visualSteps: [
      { label: 'Step 1 · Acoustic Waveform', detail: 'Microphone captures voice vibrations and splits sound into tiny millisecond slices.' },
      { label: 'Step 2 · Speech-to-Text', detail: 'Acoustic and language models transcribe spoken sound waves into written words.' },
      { label: 'Step 3 · Intent & Sentiment', detail: 'NLP extracts the user’s action intent (SET_ALARM) or emotional tone (Positive/Neutral/Negative).' },
    ],
    localized: {
      English: {
        title: 'Sentiment Analysis & Speech Recognition',
        subtitle: 'How AI transcribes spoken sound waves into words and detects emotional tone',
        introduction:
          'When you say "Hey assistant, set an alarm for 6 AM!" or leave a glowing 5-star review for your favorite storybook, how does software understand both your voice sounds and your feelings? Two core NLP pillars make that possible.',
        simpleExplanation:
          'Speech Recognition listens to sound waves through a microphone, breaks them into tiny frequency patterns called phonemes, and turns them into written text. Then Sentiment Analysis and Intent Parsing read those words to understand what you want to do—and whether the tone is joyful, neutral, or frustrated.',
        topics: [
          {
            topicTitle: '1. Converting Sound Waves into Text (ASR)',
            explanation:
              'Automatic Speech Recognition analyzes audio frequencies every few milliseconds, matches phonetic sounds like /k/, /æ/, /t/, and uses context to pick "right" vs. "write".',
            example: 'Saying "Play cricket highlights" converts air vibrations into exact searchable text.',
          },
          {
            topicTitle: '2. Intent & Parameter Extraction',
            explanation:
              'Once speech becomes text, smart assistants identify the core Intent (action verb) and Parameters (slots like time, city, or song name).',
            example: '"Set alarm for 7 AM" → Intent: SET_ALARM | Parameter: Time = 07:00 AM.',
          },
          {
            topicTitle: '3. Sentiment Analysis (Positive, Negative, Neutral)',
            explanation:
              'Sentiment classifiers examine emotional clue words and phrasing ("thrilled", "broken", "average") to summarize thousands of feedback reviews automatically.',
            example: 'School feedback dashboards spotting positive excitement vs. confusing chapters.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Smart Voice Command Breakdown',
            scenario: 'Student says: "Remind me to practice maths at 5 PM."',
            howItWorks: 'Speech-to-text outputs the sentence → Intent = CREATE_REMINDER → Task = "practice maths", Time = "5:00 PM".',
          },
          {
            title: 'Demonstration 2: Book Review Sentiment Meter',
            scenario: '"The science diagrams were colorful and super clear!" vs. "Audio stopped midway."',
            howItWorks: 'The first scores +0.92 (Positive) while the second scores −0.78 (Negative), helping creators fix issues fast.',
          },
        ],
        keyPoints: [
          'Speech Recognition converts spoken acoustic waveforms into written digital text.',
          'Intent recognition extracts the user’s goal (e.g., SET_ALARM, PLAY_VIDEO) and key details.',
          'Sentiment Analysis classifies emotional tone as Positive, Negative, or Neutral.',
          'Context models help speech AI tell apart similar-sounding words like "two" and "too".',
        ],
        summary:
          'Together, Speech Recognition and Sentiment Analysis let machines listen accurately to human voices, extract actionable commands, and read emotional tone in text.',
        revision: {
          quickRecap: 'Voice Wave → Phonemes → Written Text → Intent / Sentiment Score.',
          glossary: [
            { term: 'Speech Recognition', meaning: 'Converting spoken audio waveforms into written text strings.' },
            { term: 'Sentiment Analysis', meaning: 'Determining whether text carries positive, negative, or neutral emotion.' },
            { term: 'Intent Parsing', meaning: 'Identifying the core action requested inside a natural sentence.' },
          ],
          memoryTip: 'Ears = Speech Recognition (Audio → Text); Empathy Reader = Sentiment Analysis (Text → Emotion)!',
        },
        practiceActivity: {
          title: 'Decode Intents & Sentiments Like an AI',
          steps: [
            'Write 3 voice commands you might say to a study assistant (e.g., "Read Lesson 4 in Marathi at normal speed").',
            'Under each command, label Intent (READ_LESSON) and Parameters (Lesson = 4, Language = Marathi).',
            'Write 1 cheerful review and 1 disappointed review of a movie and mark the exact sentiment clue words!',
          ],
          reflectionQuestion: 'Why might a simple keyword-only sentiment analyzer misunderstand sarcasm like "Oh great, my bus broke down again!"?',
        },
        visualCaption: 'Audio waveform conversion to transcribed text, command intent slots, and positive/negative sentiment meter.',
        visualAccessibilityDescription: 'Diagram tracking sound waves entering Speech-to-Text, splitting into Intent SET_ALARM plus Time 7:00 AM, and flowing into a Positive/Neutral/Negative sentiment gauge.',
      },
      Marathi: {
        title: 'भावना विश्लेषण आणि भाषण ओळख (Speech Recognition)',
        subtitle: 'ध्वनी लहरींचे शब्दांत रूपांतर आणि मजकुरातील भावना समजून घेण्याची कला',
        introduction:
          'जेव्हा तुम्ही म्हणता "सकाळी ६ चा गजर लाव" किंवा एखाद्या पुस्तकाबद्दल आनंदाने ५-स्टार अभिप्राय लिहिता, तेव्हा संगणक तुमचा आवाज आणि तुमची भावना दोन्ही कसे ओळखतो? यामागे NLP मधील दोन महत्त्वाची तंत्रे काम करतात.',
        simpleExplanation:
          'भाषण ओळख (Speech Recognition) मायक्रोफोनमधील ध्वनी लहरी ऐकून त्यांचे सूक्ष्म उच्चारांत विभाजन करते आणि लिखित वाक्यात रूपांतर करते. त्यानंतर भावना विश्लेषण (Sentiment Analysis) त्या शब्दांमधील आनंद, राग किंवा उदासीनता ओळखते आणि कृतीचा हेतू (Intent) समजून घेते.',
        topics: [
          {
            topicTitle: '१. ध्वनी लहरींपासून लिखित मजकूर (ASR)',
            explanation:
              'स्वयंचलित भाषण ओळख प्रणाली आवाजाच्या वारंवारतेचे विश्लेषण करते, ध्वनीचे तुकडे ओळखते आणि संदर्भावरून सारखे उच्चार असलेले शब्द अचूक निवडते.',
            example: '"क्रिकेटचे ठळक क्षण दाखव" या आवाजाचे अचूक लिखित आज्ञेत रूपांतर करणे.',
          },
          {
            topicTitle: '२. हेतू आणि तपशील वेगळे करणे (Intent Extraction)',
            explanation:
              'मजकूर मिळाल्यावर AI त्यातून मुख्य कृती (उदा. अलार्म लावणे) आणि आवश्यक तपशील (उदा. वेळ = सकाळी ७) वेगळे काढतो.',
            example: '"७ वाजताचा अलार्म लाव" → हेतू: SET_ALARM | वेळ: ७:०० AM.',
          },
          {
            topicTitle: '३. भावना विश्लेषण (सकारात्मक, नकारात्मक, तटस्थ)',
            explanation:
              'मजकुरातील "सुंदर", "उत्कृष्ट" किंवा "तुटलेले", "कंटाळवाणे" अशा शब्दांवरून AI अभिप्रायाचा भावनिक सूर ओळखतो.',
            example: 'हजारो विद्यार्थी अभिप्रायांतून कोणता धडा सर्वाधिक आवडला हे चटकन समजते.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: अभ्यास स्मरणपत्र आज्ञा',
            scenario: 'विद्यार्थी बोलतो: "मला संध्याकाळी ५ वाजता गणिताचा सराव आठवून दे."',
            howItWorks: 'भाषण प्रणाली वाक्य लिहून काढते → हेतू: CREATE_REMINDER → विषय: गणित सराव, वेळ: ५:०० PM.',
          },
          {
            title: 'प्रात्यक्षिक २: अभिप्राय भावना मापक',
            scenario: '"विज्ञानाच्या आकृत्या खूप स्पष्ट आहेत!" विरुद्ध "ऑडिओ मध्येच थांबला."',
            howItWorks: 'पहिल्या वाक्याला सकारात्मक गुण तर दुसऱ्याला नकारात्मक गुण मिळतात, ज्यामुळे त्वरित सुधारणा करता येते.',
          },
        ],
        keyPoints: [
          'भाषण ओळख बोललेल्या ध्वनी लहरींचे लिखित शब्दांत रूपांतर करते.',
          'इंटेंट पार्सिंग वाक्यातील मुख्य कृती आणि वेळ/ठिकाण यांसारखे तपशील शोधते.',
          'सेंटिमेंट अ‍ॅनालिसिस मजकुरातील सकारात्मक, नकारात्मक किंवा तटस्थ भावना ओळखते.',
          'संदर्भामुळे सारखे उच्चार असलेल्या शब्दांमधील योग्य शब्द निवडला जातो.',
        ],
        summary:
          'भाषण ओळख आणि भावना विश्लेषण एकत्र येऊन यंत्रांना मानवी आवाज ऐकण्याची, आज्ञा समजण्याची आणि भावनांचा सूर ओळखण्याची क्षमता देतात.',
        revision: {
          quickRecap: 'आवाज लहरी → ध्वनी → लिखित मजकूर → हेतू / भावना मापन.',
          glossary: [
            { term: 'भाषण ओळख', meaning: 'बोललेल्या आवाजाचे लिखित मजकुरात रूपांतर करणारे तंत्रज्ञान.' },
            { term: 'भावना विश्लेषण', meaning: 'मजकूर आनंदी, नाराज किंवा तटस्थ आहे हे ओळखण्याची पद्धत.' },
            { term: 'हेतू विश्लेषण (Intent)', meaning: 'वापरात असलेल्या वाक्यातून वापरकर्त्याची नेमकी इच्छा/कृती ओळखणे.' },
          ],
          memoryTip: 'कान = भाषण ओळख (आवाज → अक्षर); मन वाचणारा = भावना विश्लेषण (अक्षर → भावना)!',
        },
        practiceActivity: {
          title: 'AI सारखे हेतू आणि भावना ओळखा',
          steps: [
            'अभ्यास मदतनीस अ‍ॅपला देण्यासाठी ३ बोलक्या आज्ञा लिहा (उदा. "पाठ ४ मराठीत वाचून दाखव").',
            'त्याखाली हेतू (READ_LESSON) आणि तपशील (पाठ = ४, भाषा = मराठी) लिहा.',
            'एखाद्या गोष्टीचा १ आनंदी व १ निराश अभिप्राय लिहून भावना दर्शवणारे शब्द अधोरेखित करा!',
          ],
          reflectionQuestion: '"वाह, माझी बस पुन्हा चुकली!" या उपरोधिक वाक्यात फक्त शब्द मोजणारा AI का गोंधळू शकतो?',
        },
        visualCaption: 'ध्वनी लहरींचे मजकुरात रूपांतर, हेतू वेगळा काढणे आणि भावना मापक यंत्रणा.',
        visualAccessibilityDescription: 'आकृतीमध्ये आवाज तरंग, शब्द रूपांतरण, SET_ALARM हेतू व भावना मापक दाखवले आहेत.',
      },
      Hindi: {
        title: 'भावना विश्लेषण और वाक् पहचान (Speech Recognition)',
        subtitle: 'ध्वनि तरंगों को टेक्स्ट में बदलना और शब्दों के पीछे की भावना पढ़ना',
        introduction:
          'जब आप कहते हैं "सुबह 6 बजे का अलार्म लगाओ" या किसी किताब पर 5-स्टार खुशी की समीक्षा लिखते हैं, तो कंप्यूटर आपकी आवाज़ और आपकी भावना दोनों कैसे समझ लेता है? यह NLP के दो प्रमुख स्तंभों से संभव होता है।',
        simpleExplanation:
          'वाक् पहचान (Speech Recognition) माइक से ध्वनि तरंगों को पकड़कर उन्हें सूक्ष्म ध्वनियों में बांटती है और लिखित शब्दों में बदलती है। इसके बाद भावना विश्लेषण (Sentiment Analysis) और इरादा पहचान (Intent Parsing) शब्दों को पढ़कर मुख्य काम तथा खुशी या नाराज़गी का पता लगाते हैं।',
        topics: [
          {
            topicTitle: '1. ध्वनि तरंगों से लिखित पाठ (ASR)',
            explanation:
              'ऑटोमैटिक स्पीच रिकग्निशन हर कुछ मिलीसेकंड में आवाज़ की आवृत्ति मापकर ध्वनि पहचानता है और संदर्भ के हिसाब से सही वर्तनी चुनता है।',
            example: '"क्रिकेट हाइलाइट्स चलाओ" बोलने पर ध्वनि कंपन सटीक टेक्स्ट आदेश बन जाते हैं।',
          },
          {
            topicTitle: '2. इरादा (Intent) और मुख्य विवरण निकालना',
            explanation:
              'वाक्य मिलने के बाद असिस्टेंट मुख्य क्रिया (Intent) और आवश्यक जानकारी (जैसे समय या शहर) अलग करता है।',
            example: '"7 बजे का अलार्म लगाओ" → इरादा: SET_ALARM | समय: 7:00 AM।',
          },
          {
            topicTitle: '3. भावना विश्लेषण (सकारात्मक, नकारात्मक, तटस्थ)',
            explanation:
              'समीक्षाओं में "शानदार", "स्पष्ट" या "खराब", "टूटा हुआ" जैसे भाव शब्दों को पढ़कर AI तुरंत भावना का वर्गीकरण कर देता है।',
            example: 'हज़ारों छात्र प्रतिक्रियाओं से यह पता लगाना कि कौन-सा पाठ सबसे अधिक पसंद किया गया।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: बोलकर रिमाइंडर बनाना',
            scenario: 'छात्र कहता है: "मुझे शाम 5 बजे गणित का अभ्यास करने की याद दिलाना।"',
            howItWorks: 'स्पीच-टू-टेक्स्ट वाक्य बनाता है → इरादा: CREATE_REMINDER → कार्य: गणित अभ्यास, समय: 5:00 PM।',
          },
          {
            title: 'प्रदर्शन 2: समीक्षा भावना मीटर',
            scenario: '"विज्ञान के चित्र बहुत सुंदर और स्पष्ट हैं!" बनाम "आवाज़ बीच में रुक गई।"',
            howItWorks: 'पहला वाक्य सकारात्मक स्कोर (+0.92) और दूसरा नकारात्मक स्कोर (−0.78) पाता है जिससे तुरंत सुधार हो पाता है।',
          },
        ],
        keyPoints: [
          'वाक् पहचान बोली गई ध्वनि तरंगों को लिखित डिजिटल टेक्स्ट में बदलती है।',
          'इंटेंट पहचान वाक्य से मुख्य उद्देश्य और जरूरी पैरामीटर निकालती है।',
          'भावना विश्लेषण पाठ के भाव को सकारात्मक, नकारात्मक या तटस्थ श्रेणी में रखता है।',
          'संदर्भ मॉडल समान ध्वनि वाले शब्दों में सही शब्द चुनने में मदद करते हैं।',
        ],
        summary:
          'वाक् पहचान और भावना विश्लेषण मिलकर मशीनों को इंसान की आवाज़ सुनने, आदेश समझने और भावनात्मक स्वर पहचानने की क्षमता देते हैं।',
        revision: {
          quickRecap: 'आवाज़ तरंग → ध्वनि पहचान → लिखित शब्द → इरादा व भावना स्कोर।',
          glossary: [
            { term: 'वाक् पहचान', meaning: 'बोली गई आवाज़ को लिखित पाठ में बदलने की प्रक्रिया।' },
            { term: 'भावना विश्लेषण', meaning: 'लेख में छिपे सकारात्मक, नकारात्मक या तटस्थ भाव को पहचानना।' },
            { term: 'इंटेंट पार्सिंग', meaning: 'वाक्य से उपयोगकर्ता के मुख्य उद्देश्य या कार्य की पहचान करना।' },
          ],
          memoryTip: 'कान = वाक् पहचान (आवाज़ → पाठ); भाव-पाठक = भावना विश्लेषण (पाठ → भावना)!',
        },
        practiceActivity: {
          title: 'AI की तरह इरादा और भावना पहचानें',
          steps: [
            'अध्ययन सहायक को देने के लिए 3 बोलने वाले आदेश लिखें (जैसे: "पाठ 4 हिंदी में सामान्य गति से सुनाओ")।',
            'हर आदेश के नीचे उसका इरादा (READ_LESSON) और विवरण (पाठ = 4, भाषा = हिंदी) लिखें।',
            'किसी फिल्म की 1 खुश और 1 निराश समीक्षा लिखकर भावना दर्शाने वाले शब्दों को रेखांकित करें!',
          ],
          reflectionQuestion: '"वाह, मेरी बस फिर छूट गई!" जैसे व्यंग्य वाले वाक्य में केवल शब्द गिनने वाला AI गलती क्यों कर सकता है?',
        },
        visualCaption: 'ध्वनि तरंग से टेक्स्ट रूपांतरण, कमांड इरादा पहचान और भावना स्कोर मीटर।',
        visualAccessibilityDescription: 'चित्र जिसमें ध्वनि तरंग का टेक्स्ट में बदलना, SET_ALARM इरादा निकलना और भावना मीटर दिखाया गया है।',
      },
    },
  },

  'ai-les-12': {
    lessonId: 'ai-les-12',
    classBand: 'Classes 6–10 · Language AI',
    diagramTitle: 'Transformer Self-Attention: Connecting Related Words Across a Sentence',
    visualSteps: [
      { label: 'Step 1 · Parallel Tokens', detail: 'Unlike old sequential readers, Transformers look at every word in the sentence at once.' },
      { label: 'Step 2 · Self-Attention Arcs', detail: 'Attention weights link pronouns like "it" directly back to the matching noun ("robot").' },
      { label: 'Step 3 · Next-Token Output', detail: 'Using rich full-sentence context, Large Language Models generate fluent answers.' },
    ],
    localized: {
      English: {
        title: 'Transformers & Large Language Models (LLMs)',
        subtitle: 'The 2017 Self-Attention breakthrough behind Gemini and modern language AI',
        introduction:
          'Read this sentence: "The tired rover could not climb the steep crater because it needed solar charging." How do you know "it" refers to the rover—not the crater? Older AI models struggled when sentences grew long, until the Transformer architecture changed everything in 2017!',
        simpleExplanation:
          'Before 2017, AI read words slowly one by one like reading through a tiny pinhole, forgetting the start of long paragraphs. The Transformer introduced "Self-Attention"—letting every word look simultaneously at all other words and draw strong attention links between related ideas. Scaling Transformers on massive text created Large Language Models (LLMs).',
        topics: [
          {
            topicTitle: '1. Why Old Sequential Models Forgot Long Context',
            explanation:
              'Older Recurrent Networks passed memory word-by-word down a chain. By word #80, details from word #5 faded away, causing messy translations and broken summaries.',
            example: 'Trying to remember the first word of a 40-word riddle while someone reads one word per second.',
          },
          {
            topicTitle: '2. Self-Attention: Every Word Connects at Once',
            explanation:
              'Self-Attention computes relevance scores between every pair of tokens simultaneously. In "rover... because it needed charging", strong attention arcs link "it" directly to "rover" and "charging".',
            example: 'Notice how changing "needed charging" to "was too rocky" shifts attention from "rover" to "crater"!',
          },
          {
            topicTitle: '3. From Transformers to Large Language Models (LLMs)',
            explanation:
              'Stacking dozens of Transformer attention blocks and training on books, science articles, and code allows LLMs like Gemini to summarize chapters, translate languages, and explain math clearly.',
            example: 'Predicting the next helpful word using billions of learned grammar and factual connections.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Resolving Ambiguous Pronouns',
            scenario: 'Compare: "The trophy did not fit in the suitcase because it was too big" vs. "too small".',
            howItWorks: 'Self-Attention weights link "it" to "trophy" when "too big" appears, and shift to "suitcase" when "too small" appears!',
          },
          {
            title: 'Demonstration 2: Parallel Training Speed',
            scenario: 'Processing a 500-word science passage.',
            howItWorks: 'Transformers inspect all 500 positions in parallel on GPUs instead of waiting word-by-word, accelerating learning dramatically.',
          },
        ],
        keyPoints: [
          'The Transformer architecture introduced in 2017 revolutionized language processing.',
          'Self-Attention connects every word in a context window directly to related words.',
          'Parallel processing allows Transformers to train far faster on GPUs than older chains.',
          'LLM stands for Large Language Model—powering summarization, translation, and coding help.',
        ],
        summary:
          'By replacing slow word-by-word reading with parallel Self-Attention links across entire passages, the Transformer launched the era of Large Language Models.',
        revision: {
          quickRecap: '2017 Transformer → Self-Attention Links Across All Words → Parallel GPU Speed → Large Language Models (LLMs).',
          glossary: [
            { term: 'Transformer', meaning: '2017 neural architecture using parallel attention instead of slow sequential chains.' },
            { term: 'Self-Attention', meaning: 'Mechanism computing how strongly each word relates to every other word in context.' },
            { term: 'LLM', meaning: 'Large Language Model trained on vast text datasets to understand and generate language.' },
          ],
          memoryTip: 'Self-Attention = Drawing bright highlighter lines from "it" straight back to the exact noun it stands for!',
        },
        practiceActivity: {
          title: 'Draw Self-Attention Arcs on Paper',
          steps: [
            'Write this sentence across a wide page: "The student opened the science book because it had clear diagrams."',
            'Draw thick arcs from the word "it" to the words it relates to most ("book", "diagrams") and thin dotted arcs to less related words.',
            'Now change "diagrams" to "curiosity" and see where "it" points instead!',
          ],
          reflectionQuestion: 'Even though an LLM writes fluent sentences, why should students still verify important science or history facts?',
        },
        visualCaption: 'Self-Attention attention-weight arcs connecting "it" across long context to "rover" and "solar charging".',
        visualAccessibilityDescription: 'Diagram displaying sentence tokens horizontally with bright curved Self-Attention arcs linking "it" back to "rover" and "charging", feeding into a Transformer LLM prediction block.',
      },
      Marathi: {
        title: 'ट्रान्सफॉर्मर आणि लार्ज लँग्वेज मॉडेल्स (LLMs)',
        subtitle: '२०१७ मधील सेल्फ-अटेंशन क्रांती ज्यामुळे आधुनिक भाषा AI घडली',
        introduction:
          'हे वाक्य वाचा: "थकलेले रोव्हर उंच खड्ड्यावर चढू शकले नाही कारण त्याला सौर चार्जिंगची गरज होती." यात "त्याला" हा शब्द रोव्हरसाठी वापरला आहे—खड्ड्यासाठी नाही—हे तुम्हाला कसे कळले? लांब वाक्यांतील हाच संबंध समजण्यासाठी २०१७ मध्ये ट्रान्सफॉर्मर तंत्रज्ञान आले!',
        simpleExplanation:
          '२०१७ पूर्वी संगणक वाक्य एकेका शब्दाने हळूहळू वाचत असे आणि परिच्छेदाची सुरुवात विसरून जात असे. ट्रान्सफॉर्मरने "सेल्फ-अटेंशन" (Self-Attention) ही संकल्पना आणली, ज्यामुळे वाक्यातील प्रत्येक शब्द इतर सर्व शब्दांशी थेट लक्ष केंद्रित करून अर्थ जोडतो. यातूनच Gemini सारखी लार्ज लँग्वेज मॉडेल्स (LLMs) तयार झाली.',
        topics: [
          {
            topicTitle: '१. जुनी मॉडेल्स मोठे संदर्भ का विसरत असत?',
            explanation:
              'जुनी मॉडेल्स एका शब्दाचा संदेश पुढच्या शब्दाकडे एका साखळीतून देत असत; त्यामुळे ८० व्या शब्दापर्यंत पोहोचेपर्यंत सुरुवातीची माहिती अस्पष्ट होत असे.',
            example: 'लांब कोड्याचा पहिला शब्द शेवटपर्यंत लक्षात ठेवणे कठीण होणे.',
          },
          {
            topicTitle: '२. सेल्फ-अटेंशन: सर्व शब्दांची थेट जोडणी',
            explanation:
              'सेल्फ-अटेंशन एकाच वेळी सर्व शब्दांच्या जोड्यांमधील संबंध मोजते. संदर्भानुसार सर्वनामे नेमक्या नामाशी त्वरित जोडली जातात.',
            example: '"चार्जिंगची गरज होती" ऐवजी "खड्डा खूप खोल होता" लिहिल्यास लक्ष लगेच खड्ड्याकडे वळते!',
          },
          {
            topicTitle: '३. ट्रान्सफॉर्मर ते लार्ज लँग्वेज मॉडेल्स (LLM)',
            explanation:
              'अनेक सेल्फ-अटेंशन थर एकत्र जोडून आणि पुस्तके, विज्ञान लेख व कोडवरून सराव करून LLMs सारांश लिहिणे, भाषांतर व स्पष्टीकरण देणे सहज करतात.',
            example: 'पुढील सर्वात योग्य शब्द अचूक निवडून पूर्ण व अर्थपूर्ण उत्तर तयार करणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: संदिग्ध सर्वनामाचा अर्थ लावणे',
            scenario: '"ट्रॉफी बॅगेत बसली नाही कारण ती खूप मोठी होती" विरुद्ध "खूप लहान होती".',
            howItWorks: '"मोठी" शब्दावेळी सेल्फ-अटेंशन "ती" ला ट्रॉफीशी जोडते, तर "लहान" शब्दावेळी बॅगेशी जोडते!',
          },
          {
            title: 'प्रात्यक्षिक २: समांतर प्रक्रियेचा वेग',
            scenario: '५०० शब्दांचा विज्ञान परिच्छेद तपासणे.',
            howItWorks: 'ट्रान्सफॉर्मर GPU वर सर्व ५०० शब्द एकाच वेळी तपासतो, ज्यामुळे प्रशिक्षणाचा वेग प्रचंड वाढतो.',
          },
        ],
        keyPoints: [
          '२०१७ मध्ये आलेल्या ट्रान्सफॉर्मर रचनेने भाषा AI मध्ये क्रांती घडवली.',
          'सेल्फ-अटेंशन वाक्यातील संबंधित शब्दांना लांब अंतरावरही थेट जोडते.',
          'समांतर प्रक्रियेमुळे ट्रान्सफॉर्मर जुन्या प्रणालींपेक्षा खूप वेगाने शिकतो.',
          'LLM म्हणजे Large Language Model—सारांश, भाषांतर व कोडसाठी उपयुक्त.',
        ],
        summary:
          'एक-एक शब्द वाचण्याऐवजी संपूर्ण परिच्छेदात एकाच वेळी सेल्फ-अटेंशन जोडणी करून ट्रान्सफॉर्मरने आधुनिक लार्ज लँग्वेज मॉडेल्सना जन्म दिला.',
        revision: {
          quickRecap: '२०१७ ट्रान्सफॉर्मर → सेल्फ-अटेंशन कमान → समांतर GPU वेग → Large Language Models (LLMs).',
          glossary: [
            { term: 'ट्रान्सफॉर्मर', meaning: 'सेल्फ-अटेंशन वापरून संपूर्ण मजकूर एकाच वेळी समजणारी २०१७ ची AI रचना.' },
            { term: 'सेल्फ-अटेंशन', meaning: 'वाक्यातील प्रत्येक शब्दाचा इतर शब्दांशी असलेला संबंध मोजणारी यंत्रणा.' },
            { term: 'LLM', meaning: 'प्रचंड मजकुरावर प्रशिक्षित Large Language Model.' },
          ],
          memoryTip: 'सेल्फ-अटेंशन म्हणजे वाक्यातील सर्वनामापासून खऱ्या नामापर्यंत हायलाइटरने रेष ओढणे!',
        },
        practiceActivity: {
          title: 'कागदावर सेल्फ-अटेंशनच्या कमानी काढा',
          steps: [
            'मोठ्या पानावर वाक्य लिहा: "विद्यार्थ्याने विज्ञानाचे पुस्तक उघडले कारण त्यात स्पष्ट आकृत्या होत्या."',
            '"त्यात" या शब्दापासून "पुस्तक" आणि "आकृत्या" कडे जाड कमानी काढा आणि इतरांकडे पातळ रेषा काढा.',
            'आता "आकृत्या" ऐवजी "त्याच्यात उत्सुकता" असे बदलून पाहा संबंध कसा बदलतो!',
          ],
          reflectionQuestion: 'LLM कितीही अस्खलित वाक्ये लिहित असले तरी विद्यार्थ्यांनी महत्त्वाची वैज्ञानिक तथ्ये तपासून का घ्यावीत?',
        },
        visualCaption: 'संपूर्ण वाक्यात "it" ला "rover" आणि "charging" शी जोडणाऱ्या ट्रान्सफॉर्मर सेल्फ-अटेंशन कमानी.',
        visualAccessibilityDescription: 'आकृतीमध्ये वाक्यातील टोकन्स आणि त्यांना जोडणाऱ्या चमकदार सेल्फ-अटेंशन कमानी दाखवल्या आहेत.',
      },
      Hindi: {
        title: 'ट्रांसफ़ॉर्मर और लार्ज लैंग्वेज मॉडल (LLMs)',
        subtitle: '2017 की सेल्फ-अटेंशन क्रांति जिसने आधुनिक भाषा AI को जन्म दिया',
        introduction:
          'यह वाक्य पढ़ें: "थका हुआ रोवर खड़ी चट्टान पर नहीं चढ़ सका क्योंकि उसे सौर चार्जिंग की ज़रूरत थी।" आप तुरंत समझ गए कि "उसे" रोवर के लिए है, चट्टान के लिए नहीं। 2017 से पहले AI लंबे वाक्यों में उलझ जाता था, जिसे ट्रांसफ़ॉर्मर ने हमेशा के लिए बदल दिया!',
        simpleExplanation:
          '2017 से पहले के मॉडल शब्द-दर-शब्द पढ़ते थे और लंबे पैराग्राफ की शुरुआत भूल जाते थे। ट्रांसफ़ॉर्मर ने "सेल्फ-अटेंशन" (Self-Attention) की खोज की—जिसमें वाक्य का हर शब्द एक साथ बाकी सभी शब्दों को देखता है और संबंधित शब्दों के बीच मजबूत ध्यान-रेखा जोड़ता है। इसी से Gemini जैसे बड़े लैंग्वेज मॉडल (LLMs) बने।',
        topics: [
          {
            topicTitle: '1. पुराने मॉडल लंबा संदर्भ क्यों भूल जाते थे?',
            explanation:
              'पुराने मॉडल एक-एक करके जानकारी आगे बढ़ाते थे, जिससे 80वें शब्द तक पहुंचते-पहुंचते शुरुआती शब्दों की याद धुंधली पड़ जाती थी।',
            example: '40 शब्दों की पहेली को एक-एक शब्द सुनकर शुरुआत याद रखने की कठिनाई।',
          },
          {
            topicTitle: '2. सेल्फ-अटेंशन: पूरे वाक्य में सीधी कड़ियाँ',
            explanation:
              'सेल्फ-अटेंशन एक ही समय में हर शब्द-जोड़े के बीच महत्व स्कोर मापता है, जिससे सर्वनाम सीधे सही संज्ञा से जुड़ जाते हैं।',
            example: '"चार्जिंग की ज़रूरत" बदलकर "बहुत फिसलन भरी थी" लिखने पर ध्यान तुरंत चट्टान पर चला जाता है!',
          },
          {
            topicTitle: '3. ट्रांसफ़ॉर्मर से लार्ज लैंग्वेज मॉडल (LLM)',
            explanation:
              'अनेक सेल्फ-अटेंशन परतों को जोड़कर और किताबों व कोड से प्रशिक्षण देकर LLMs सारांश, अनुवाद और शिक्षण में उत्कृष्ट मदद करते हैं।',
            example: 'पूरे संदर्भ के आधार पर अगला सबसे उपयुक्त और सटीक शब्द चुनना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: सर्वनाम का सही अर्थ पहचानना',
            scenario: '"ट्रॉफी सूटकेस में नहीं आई क्योंकि वह बहुत बड़ी थी" बनाम "बहुत छोटा था"।',
            howItWorks: '"बड़ी" आने पर सेल्फ-अटेंशन "वह" को ट्रॉफी से जोड़ता है और "छोटा" आने पर सूटकेस से!',
          },
          {
            title: 'प्रदर्शन 2: समानांतर प्रोसेसिंग की रफ़्तार',
            scenario: '500 शब्दों के विज्ञान अनुच्छेद को समझना।',
            howItWorks: 'ट्रांसफ़ॉर्मर GPU पर सभी 500 शब्दों को एक साथ प्रोसेस करता है, जिससे सीखना कई गुना तेज़ हो जाता है।',
          },
        ],
        keyPoints: [
          '2017 में आई ट्रांसफ़ॉर्मर संरचना ने आधुनिक भाषा AI में क्रांति ला दी।',
          'सेल्फ-अटेंशन लंबे पाठ में भी जुड़े शब्दों के बीच संबंध अंक जोड़ता है।',
          'समानांतर गणना से ट्रांसफ़ॉर्मर GPU पर बहुत तेज़ी से प्रशिक्षित होते हैं।',
          'LLM का पूरा नाम Large Language Model है।',
        ],
        summary:
          'धीमे शब्द-दर-शब्द पढ़ने की जगह पूरे संदर्भ में एक साथ सेल्फ-अटेंशन जोड़कर ट्रांसफ़ॉर्मर ने लार्ज लैंग्वेज मॉडल का युग शुरू किया।',
        revision: {
          quickRecap: '2017 ट्रांसफ़ॉर्मर → सेल्फ-अटेंशन लिंक → समानांतर GPU गति → Large Language Models (LLMs)।',
          glossary: [
            { term: 'ट्रांसफ़ॉर्मर', meaning: 'सेल्फ-अटेंशन द्वारा पूरे पाठ को एक साथ समझने वाला न्यूरल आर्किटेक्चर।' },
            { term: 'सेल्फ-अटेंशन', meaning: 'हर शब्द का वाक्य के अन्य शब्दों से जुड़ाव मापने की तकनीक।' },
            { term: 'LLM', meaning: 'विशाल टेक्स्ट डेटा पर प्रशिक्षित Large Language Model।' },
          ],
          memoryTip: 'सेल्फ-अटेंशन = सर्वनाम से सही संज्ञा तक चमकती हाइलाइटर रेखा खींचना!',
        },
        practiceActivity: {
          title: 'कागज पर सेल्फ-अटेंशन चाप बनाएं',
          steps: [
            'चौड़े पन्ने पर लिखें: "छात्र ने विज्ञान की किताब खोली क्योंकि उसमें स्पष्ट चित्र थे।"',
            '"उसमें" से "किताब" और "चित्र" की ओर मोटे चाप (Arcs) खींचें और बाकी शब्दों की ओर हल्की रेखाएं।',
            'अब "स्पष्ट चित्र थे" बदलकर "पढ़ने की जिज्ञासा थी" लिखकर देखें कि संबंध कैसे बदलता है!',
          ],
          reflectionQuestion: 'LLM के बहुत सुंदर वाक्य लिखने के बावजूद छात्रों को विज्ञान और इतिहास के तथ्य खुद क्यों जांचने चाहिए?',
        },
        visualCaption: 'पूरे वाक्य में "it" को "rover" और "charging" से जोड़ने वाले ट्रांसफ़ॉर्मर सेल्फ-अटेंशन चाप।',
        visualAccessibilityDescription: 'चित्र जिसमें वाक्य के टोकन और उन्हें जोड़ने वाले चमकीले सेल्फ-अटेंशन चाप दिखाए गए हैं।',
      },
    },
  },
};
