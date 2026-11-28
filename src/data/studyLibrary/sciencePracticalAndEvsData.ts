import type { EducationBoard } from '../../types';

export type ScienceTopicDomainId =
  | 'environmental_studies'
  | 'general_science'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'environmental_awareness'
  | 'human_body'
  | 'plants_and_animals'
  | 'natural_resources'
  | 'everyday_science'
  | 'scientific_concepts';

export interface ScienceEvsClassModule {
  id: string;
  domainId: ScienceTopicDomainId;
  domainLabel: string;
  title: string;
  marathiTitle: string;
  hindiTitle: string;
  minClass: number;
  maxClass: number;
  difficulty: 'Foundation' | 'Standard' | 'Advanced';
  boards: EducationBoard[];
  diagramType:
    | 'photosynthesis_plant'
    | 'water_cycle_resources'
    | 'human_digestive_respiratory'
    | 'electric_circuit_physics'
    | 'atom_matter_chemistry'
    | 'ecosystem_food_chain';
  diagramCaption: string;
  diagramLabels: string[];
  explanation: {
    english: string[];
    marathi: string[];
    hindi: string[];
  };
  classroomActivity: string;
  teacherPedagogyNote: string;
  revisionExercises: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface SciencePracticalExperiment {
  id: string;
  branch: 'Physics' | 'Chemistry' | 'Biology';
  experimentNumber: number;
  title: string;
  marathiTitle: string;
  hindiTitle: string;
  minClass: number; // 8..10
  maxClass: number; // 8..10
  boards: EducationBoard[];
  verifiedSyllabusTopic: string;
  aim: string;
  apparatusRequired: string[];
  scientificPrinciple: string;
  procedureSteps: string[];
  observationTable: {
    headers: string[];
    rows: string[][];
  };
  resultConclusion: string;
  precautions: string[];
  diagramSvgType:
    | 'ohms_law_circuit'
    | 'convex_lens_bench'
    | 'glass_slab_refraction'
    | 'ph_acid_base_test'
    | 'chemical_displacement'
    | 'stomata_microscope_mount'
    | 'respiration_co2_limewater';
  diagramLabels: string[];
  vivaQuestions: {
    id: string;
    question: string;
    answer: string;
    options: string[];
    correctIndex: number;
  }[];
  teacherLabGuidance: string;
}

export interface HindiMarathiLiteratureModule {
  id: string;
  language: 'marathi' | 'hindi';
  category: 'poetry_explanation' | 'reading_comprehension' | 'sentence_and_vocabulary';
  title: string;
  minClass: number;
  maxClass: number;
  boards: EducationBoard[];
  difficulty: 'Foundation' | 'Standard' | 'Advanced';
  stanzaOrPassage: string;
  poetOrSourceNote: string;
  wordMeanings: { word: string; meaning: string }[];
  simpleExplanation: string;
  centralIdeaAndMessage: string;
  teacherClassroomNote: string;
  exercises: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

// ============================================================================
// 1. SCIENCE & EVS CLASS-WISE LEARNING MODULES (CLASSES 1–10)
// ============================================================================
export const SCIENCE_EVS_CLASS_MODULES: ScienceEvsClassModule[] = [
  {
    id: 'sci-evs-plants-animals',
    domainId: 'plants_and_animals',
    domainLabel: 'Environmental Studies · Plants & Animals',
    title: 'Parts of a Plant, Photosynthesis & Animal Habitats',
    marathiTitle: 'वनस्पतींचे अवयव, प्रकाशसंश्लेषण आणि प्राण्यांचे अधिवास',
    hindiTitle: 'पौधों के अंग, प्रकाश-संश्लेषण और जंतुओं के आवास',
    minClass: 1,
    maxClass: 5,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'photosynthesis_plant',
    diagramCaption: 'Labelled Plant System: Root System (Tap/Fibrous) & Shoot System (Stem, Leaf, Flower, Fruit)',
    diagramLabels: ['1. Sunlight (सूर्यप्रकाश)', '2. Carbon Dioxide (CO₂)', '3. Green Leaf (Chlorophyll)', '4. Oxygen (O₂ Released)', '5. Roots Absorbing Water & Minerals'],
    explanation: {
      english: [
        'Every green plant has two main parts: the Root System below the soil and the Shoot System above the soil.',
        'Roots anchor the plant firmly in the ground and absorb water and dissolved mineral salts from the soil.',
        'Green leaves are called the food factory (kitchen) of the plant. Using sunlight, water, carbon dioxide, and green chlorophyll, leaves prepare food (glucose) and release life-giving oxygen—this process is called Photosynthesis.',
      ],
      marathi: [
        'प्रत्येक वनस्पतीचे जमिनीखालील "मूळ संस्था" (Root System) आणि जमिनीवरील "खोड संस्था" (Shoot System) असे दोन मुख्य भाग असतात.',
        'मुळे वनस्पतीला जमिनीत घट्ट धरून ठेवतात आणि मातीतून पाणी व क्षार शोषून घेतात.',
        'हिरव्या पानांत हरितद्रव्य (Chlorophyll) असते. सूर्यप्रकाश, पाणी आणि कार्बन डायऑक्साइड यांच्या मदतीने पाने स्वतःचे अन्न तयार करतात व ऑक्सिजन वायू बाहेर सोडतात; यालाच "प्रकाशसंश्लेषण" म्हणतात.',
      ],
      hindi: [
        'प्रत्येक हरे पौधे के दो मुख्य भाग होते हैं—मिट्टी के नीचे "जड़ तंत्र" और मिट्टी के ऊपर "प्ररोह तंत्र" (तना, पत्ती, फूल, फल)।',
        'जड़ें पौधे को मिट्टी में मजबूती से स्थिर रखती हैं तथा जल और खनिज लवण अवशोषित करती हैं।',
        'हरी पत्तियाँ सूर्य के प्रकाश, जल, कार्बन डाइऑक्साइड और पर्णहरित (क्लोरोफिल) की सहायता से भोजन बनाती हैं और ऑक्सीजन छोड़ती हैं। इस प्रक्रिया को "प्रकाश-संश्लेषण" कहते हैं।',
      ],
    },
    classroomActivity: 'Bring a fresh hibiscus leaf and a germinated gram seedling to class; identify veins, petiole, tap root, and root hairs with a hand lens.',
    teacherPedagogyNote: 'For Classes 1–3 focus on identifying Root, Stem, Leaf, Flower, and Fruit; for Classes 4–5 introduce the word equation of Photosynthesis and terrestrial vs aquatic adaptations.',
    revisionExercises: [
      {
        id: 'evs-pa-q1',
        question: 'Which part of a plant is known as its "food factory" and releases Oxygen during photosynthesis?',
        options: ['Root hair', 'Green leaf containing chlorophyll', 'Dry bark', 'Seed coat'],
        correctIndex: 1,
        explanation: 'Green leaves contain chlorophyll that traps sunlight to synthesize food and release oxygen.',
      },
      {
        id: 'evs-pa-q2',
        question: 'What is the primary function of a plant’s root system?',
        options: [
          'To anchor the plant and absorb water and minerals from soil',
          'To attract pollinators with bright petals',
          'To absorb sunlight underground',
          'To produce flowers directly',
        ],
        correctIndex: 0,
        explanation: 'Roots hold the plant firmly in soil and absorb water and dissolved minerals.',
      },
    ],
  },
  {
    id: 'sci-evs-human-body',
    domainId: 'human_body',
    domainLabel: 'Human Body, Organ Systems & Hygiene',
    title: 'Human Organ Systems: Digestion, Respiration, Circulation & Balanced Diet',
    marathiTitle: 'मानवी शरीर, इंद्रिय संस्था (पचन, श्वसन, रक्ताभिसरण) व संतुलित आहार',
    hindiTitle: 'मानव शरीर, अंग-तंत्र (पाचन, श्वसन, परिसंचरण) एवं संतुलित आहार',
    minClass: 1,
    maxClass: 8,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'human_digestive_respiratory',
    diagramCaption: 'Labelled Human Respiratory & Digestive Pathway (Lungs, Diaphragm, Stomach, Small Intestine)',
    diagramLabels: ['1. Nasal Cavity & Trachea (Windpipe)', '2. Right & Left Lungs (Alveoli Gas Exchange)', '3. Diaphragm Muscle', '4. Oesophagus & Stomach', '5. Small Intestine (Nutrient Absorption)'],
    explanation: {
      english: [
        'Our body functions like a coordinated team of organ systems. The Skeletal system (206 bones in an adult) gives shape and protects delicate internal organs.',
        'The Digestive system breaks down food from the mouth through the oesophagus, stomach, and small intestine so nutrients enter the blood.',
        'The Respiratory system (nose, windpipe, lungs, and diaphragm) takes in oxygen to release energy from food, while the Heart pumps blood continuously through arteries and veins.',
      ],
      marathi: [
        'आपले शरीर विविध इंद्रिय संस्थांच्या समन्वयाने चालते. अस्थिसंस्था (प्रौढ व्यक्तीत २०६ हाडे) शरीराला आकार देते व नाजूक अवयवांचे रक्षण करते.',
        'पचनसंस्थेमध्ये तोंड, ग्रासिका, जठर आणि लहान आतडे अन्नाचे पचन करून पोषक घटक रक्तात शोषून घेतात.',
        'श्वसनसंस्थेद्वारे फुफ्फुसे हवेतील ऑक्सिजन रक्तात मिसळतात आणि हृदय संपूर्ण शरीरात रक्तपुरवठा करते. कर्बोदके, प्रथिने, स्निग्ध पदार्थ, जीवनसत्त्वे व खनिजे असलेला आहार म्हणजे संतुलित आहार होय.',
      ],
      hindi: [
        'हमारा शरीर विभिन्न अंग-तंत्रों के समन्वय से कार्य करता है। कंकाल तंत्र (वयस्क में २०६ हड्डियाँ) शरीर को आधार और आंतरिक अंगों को सुरक्षा देता है।',
        'पाचन तंत्र मुख, ग्रासनली, आमाशय और छोटी आँत के माध्यम से भोजन को पचाकर पोषक तत्वों को रक्त में पहुँचाता है।',
        'श्वसन तंत्र (फेफड़े) ऑक्सीजन ग्रहण करता है और हृदय रक्त परिसंचरण द्वारा पूरे शरीर की कोशिकाओं तक ऑक्सीजन व पोषण पहुँचाता है।',
      ],
    },
    classroomActivity: 'Count your pulse rate at the wrist for 60 seconds at rest (typically 72–80 beats/min) and compare it after 20 jumping jacks.',
    teacherPedagogyNote: 'For Classes 1–3 teach the 5 sense organs and personal hygiene; for Classes 4–8 trace the path of food and air using the labelled organ system chart.',
    revisionExercises: [
      {
        id: 'evs-hb-q1',
        question: 'Where does the complete digestion and absorption of food nutrients primarily take place in the human body?',
        options: ['Windpipe (Trachea)', 'Small Intestine', 'Kidneys', 'Lungs'],
        correctIndex: 1,
        explanation: 'The small intestine completes digestion and absorbs nutrients into the bloodstream through finger-like villi.',
      },
      {
        id: 'evs-hb-q2',
        question: 'Which nutrient group is primarily responsible for body-building and repairing worn-out tissues?',
        options: ['Proteins (Pulses, Milk, Soybeans)', 'Roughage only', 'Pure water', 'Table salt'],
        correctIndex: 0,
        explanation: 'Proteins are body-building nutrients essential for growth and tissue repair.',
      },
    ],
  },
  {
    id: 'sci-evs-natural-resources',
    domainId: 'natural_resources',
    domainLabel: 'Natural Resources, Water Cycle & Environmental Awareness',
    title: 'Water Cycle, Soil Conservation, Renewable Energy & Environmental Awareness',
    marathiTitle: 'जलचक्र, नैसर्गिक संसाधने, मृदा संवर्धन आणि पर्यावरण जागरूकता',
    hindiTitle: 'जल-चक्र, प्राकृतिक संसाधन, मृदा संरक्षण एवं पर्यावरण जागरूकता',
    minClass: 1,
    maxClass: 8,
    difficulty: 'Foundation',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'water_cycle_resources',
    diagramCaption: 'Complete Labelled Water Cycle: Evaporation → Transpiration → Condensation → Precipitation → Groundwater Percolation',
    diagramLabels: ['1. Solar Heating & Evaporation', '2. Plant Transpiration', '3. Cloud Condensation', '4. Rain Precipitation', '5. Percolation into Aquifer'],
    explanation: {
      english: [
        'Air, water, soil, forests, and sunlight are vital Natural Resources. The Water Cycle continuously circulates water through Evaporation (liquid to vapour by sun’s heat), Condensation (vapour cooling into clouds), and Precipitation (rainfall).',
        'Renewable resources like Solar, Wind, and Hydro energy never run out and produce zero smoke, whereas non-renewable fossil fuels (coal, petroleum) take millions of years to form.',
        'Practising the 3Rs—Reduce, Reuse, and Recycle—along with rainwater harvesting and tree plantation protects our environment.',
      ],
      marathi: [
        'हवा, पाणी, मृदा, जंगले आणि सूर्यप्रकाश ही आपली महत्त्वाची नैसर्गिक संसाधने आहेत. सूर्याच्या उष्णतेने पाण्याचे बाष्पीभवन (Evaporation), ढगांत संघनन (Condensation) आणि पर्जन्यवृष्टी (Precipitation) यांतून निसर्गाचे जलचक्र अखंड सुरू राहते.',
        'सौरऊर्जा व पवनऊर्जा ही अपारंपरिक (नवीकरणीय) ऊर्जासाधने प्रदूषणमुक्त आहेत.',
        'कमी वापर (Reduce), पुनर्वापर (Reuse) आणि चक्रीकरण (Recycle) या त्रिसूत्रीचा वापर करून आपण पर्यावरण वाचवू शकतो.',
      ],
      hindi: [
        'वायु, जल, मृदा, वन और सूर्य का प्रकाश हमारे प्रमुख प्राकृतिक संसाधन हैं। सूर्य की ऊष्मा से वाष्पीकरण, बादलों में संघनन और वर्षा (वर्षण) द्वारा प्रकृति का जल-चक्र निरंतर चलता रहता है।',
        'सौर ऊर्जा और पवन ऊर्जा नवीकरणीय एवं स्वच्छ ऊर्जा स्रोत हैं, जबकि कोयला व पेट्रोलियम सीमित जीवाश्म ईंधन हैं।',
        'वर्षा-जल संचयन, वृक्षारोपण और प्लास्टिक का त्याग पर्यावरण संरक्षण के सबसे प्रभावी उपाय हैं।',
      ],
    },
    classroomActivity: 'Create a mini water-cycle terrarium inside a transparent jar with moist soil and a small plant placed near morning sunlight.',
    teacherPedagogyNote: 'Connect the water cycle directly to local monsoon rainwater harvesting pits and school water audits.',
    revisionExercises: [
      {
        id: 'evs-nr-q1',
        question: 'In the water cycle, what is the process by which water vapour cools high in the sky to form tiny cloud droplets?',
        options: ['Evaporation', 'Condensation', 'Percolation', 'Filtration'],
        correctIndex: 1,
        explanation: 'Condensation is the cooling of water vapour into liquid water droplets that form clouds.',
      },
      {
        id: 'evs-nr-q2',
        question: 'Which of the following is a clean, renewable source of energy?',
        options: ['Coal', 'Diesel', 'Solar Energy', 'Petrol'],
        correctIndex: 2,
        explanation: 'Solar energy is renewable and emission-free.',
      },
    ],
  },
  {
    id: 'sci-general-everyday',
    domainId: 'everyday_science',
    domainLabel: 'General Science & Everyday Scientific Applications',
    title: 'Everyday Science: States of Matter, Physical vs Chemical Changes, Simple Machines & Magnets',
    marathiTitle: 'दैनंदिन विज्ञान: पदार्थांच्या अवस्था, भौतिक व रासायनिक बदल, साधी यंत्रे व चुंबकत्व',
    hindiTitle: 'दैनिक विज्ञान: पदार्थ की अवस्थाएँ, भौतिक व रासायनिक परिवर्तन, सरल मशीनें व चुंबक',
    minClass: 3,
    maxClass: 8,
    difficulty: 'Standard',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'ecosystem_food_chain',
    diagramCaption: 'Everyday Science & Ecosystem Energy Flow: Producers → Herbivores → Carnivores → Decomposers',
    diagramLabels: ['1. Solar Energy', '2. Green Plants (Producers)', '3. Primary Consumer (Herbivore)', '4. Secondary Consumer', '5. Decomposers (Nutrient Recycling)'],
    explanation: {
      english: [
        'Everyday Science explains how tools and materials around us work. Simple machines—Lever, Pulley, Inclined Plane, Wheel & Axle, Wedge, and Screw—multiply force or change its direction to make work easier.',
        'A Physical Change (like melting ice or dissolving salt in water) is reversible and forms no new substance. A Chemical Change (like rusting of iron, curdling of milk, or burning paper) forms a new substance with new properties.',
        'In a magnet, like poles repel (N–N or S–S) and unlike poles attract (N–S). A freely suspended bar magnet always aligns in the North–South direction.',
      ],
      marathi: [
        'आपल्या दैनंदिन जीवनातील कामे सोपी करणारी साधने म्हणजे साधी यंत्रे (तरफ, कप्पी, उतरण, चाक आणि आस, पाचर).',
        'भौतिक बदलामध्ये (उदा. बर्फाचे पाणी होणे) मूळ पदार्थाचे गुणधर्म कायम राहतात व नवीन पदार्थ तयार होत नाही. रासायनिक बदलामध्ये (उदा. दुधाचे दही होणे, लोखंड गंजणे) नवीन गुणधर्मांचा पदार्थ तयार होतो.',
        'चुंबकाच्या सजातीय ध्रुवांमध्ये प्रतिकर्षण (N-N) आणि विजातीय ध्रुवांमध्ये आकर्षण (N-S) असते.',
      ],
      hindi: [
        'दैनिक जीवन में कार्य को सरल बनाने वाले उपकरण सरल मशीनें कहलाते हैं—उत्तोलक (Lever), घिरनी (Pulley), नत समतल (Inclined Plane), पहिया और धुरी।',
        'भौतिक परिवर्तन (जैसे बर्फ का पिघलना) में कोई नया पदार्थ नहीं बनता और यह उत्क्रमणीय है। रासायनिक परिवर्तन (जैसे दूध से दही बनना, लोहे में जंग लगना) में नया पदार्थ बनता है।',
        'चुंबक के समान ध्रुवों में प्रतिकर्षण और असमान ध्रुवों (N–S) में आकर्षण होता है।',
      ],
    },
    classroomActivity: 'Test 8 classroom objects (wooden pencil, steel clip, brass key, iron nail, eraser, coin) with a bar magnet and classify magnetic vs non-magnetic materials.',
    teacherPedagogyNote: 'Demonstrate all three classes of levers using a pair of scissors (Class I), a nutcracker/lemon squeezer (Class II), and tweezers/tongs (Class III).',
    revisionExercises: [
      {
        id: 'sci-ed-q1',
        question: 'Which of the following everyday processes is an irreversible Chemical Change?',
        options: [
          'Melting of an ice cube',
          'Rusting of an iron gate in moist air',
          'Folding a sheet of chart paper',
          'Dissolving sugar in warm water',
        ],
        correctIndex: 1,
        explanation: 'Rusting of iron forms a new chemical compound (hydrated iron(III) oxide), so it is a chemical change.',
      },
      {
        id: 'sci-ed-q2',
        question: 'Which simple machine is used at the top of a school flagpole to hoist the National Flag smoothly?',
        options: ['Fixed Pulley', 'Wedge', 'Screw', 'Class III Lever'],
        correctIndex: 0,
        explanation: 'A fixed pulley at the top of a flagpole changes the direction of force so pulling downward raises the flag upward.',
      },
    ],
  },
  {
    id: 'sci-physics-laws',
    domainId: 'physics',
    domainLabel: 'Physics · Force, Work, Energy, Light & Electricity',
    title: 'Physics Foundations: Laws of Motion, Work & Energy, Light Reflection/Refraction & Electric Current',
    marathiTitle: 'भौतिकशास्त्र: गतीचे नियम, कार्य व ऊर्जा, प्रकाशाचे परावर्तन/अपवर्तन आणि विद्युतधारा',
    hindiTitle: 'भौतिक विज्ञान: गति के नियम, कार्य एवं ऊर्जा, प्रकाश का परावर्तन/अपवर्तन तथा विद्युत धारा',
    minClass: 6,
    maxClass: 10,
    difficulty: 'Advanced',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'electric_circuit_physics',
    diagramCaption: 'Closed Electric Circuit Diagram with Battery, Ammeter (Series), Resistor R, Voltmeter (Parallel) & Switch',
    diagramLabels: ['1. Battery Cell (+ / −)', '2. Ammeter (A) in Series', '3. Resistor (R)', '4. Voltmeter (V) in Parallel', '5. Closed Plug Key (K)'],
    explanation: {
      english: [
        'Newton’s Laws of Motion govern mechanics: First Law defines Inertia; Second Law gives Force F = m × a (SI unit: Newton); Third Law states that every action has an equal and opposite reaction.',
        'Law of Conservation of Energy: Energy can neither be created nor destroyed; it only transforms from one form to another (Kinetic Energy KE = ½mv², Potential Energy PE = mgh).',
        'Ohm’s Law in Electricity: At constant temperature, potential difference V across a conductor is directly proportional to current I flowing through it (V = I × R, where R is Resistance in Ohms Ω).',
      ],
      marathi: [
        'न्यूटनचे गतीविषयक नियम: पहिला नियम जडत्व (Inertia) स्पष्ट करतो; दुसरा नियम बल F = m × a (एकक: न्यूटन) देतो; तिसरा नियम सांगतो की प्रत्येक क्रियेला समान व विरुद्ध प्रतिक्रिया असते.',
        'ऊर्जा अक्षय्यतेचा नियम: ऊर्जा निर्माण करता येत नाही किंवा नष्टही करता येत नाही. गतिज ऊर्जा KE = ½mv² आणि स्थितिज ऊर्जा PE = mgh.',
        'ओहमचा नियम (Ohm’s Law): वाहकाची भौतिक अवस्था कायम असताना वाहकाच्या दोन टोकांमधील विभवांतर (V) हे त्यातून वाहणाऱ्या विद्युतधारेच्या (I) समानुपाती असते (V = I × R).',
      ],
      hindi: [
        'न्यूटन के गति नियम: प्रथम नियम जड़त्व (Inertia) को परिभाषित करता है; द्वितीय नियम बल F = m × a (मात्रक: न्यूटन) देता है; तृतीय नियम के अनुसार प्रत्येक क्रिया के बराबर और विपरीत प्रतिक्रिया होती है।',
        'ऊर्जा संरक्षण का नियम: गतिज ऊर्जा KE = ½mv² तथा स्थितिज ऊर्जा PE = mgh का कुल योग संरक्षित रहता है।',
        'ओम का नियम (Ohm’s Law): नियत ताप पर किसी चालक के सिरों के बीच विभवांतर (V) उसमें प्रवाहित धारा (I) के समानुपाती होता है (V = I × R, प्रतिरोध का मात्रक ओम Ω है)।',
      ],
    },
    classroomActivity: 'Connect a dry cell, a 5 Ω resistor, a key, an ammeter in series, and a voltmeter in parallel to verify how doubling cells doubles current.',
    teacherPedagogyNote: 'Emphasize why an ideal Ammeter has near-zero resistance (connected in series) whereas an ideal Voltmeter has very high resistance (connected in parallel).',
    revisionExercises: [
      {
        id: 'sci-phy-q1',
        question: 'If a current of 2 A flows through a resistor of 6 Ω, what is the potential difference V across it according to Ohm’s Law?',
        options: ['3 V', '8 V', '12 V', '4 V'],
        correctIndex: 2,
        explanation: 'By Ohm’s Law, V = I × R = 2 A × 6 Ω = 12 V.',
      },
      {
        id: 'sci-phy-q2',
        question: 'What is the Kinetic Energy of a ball of mass 2 kg moving with a velocity of 3 m/s?',
        options: ['6 J', '9 J', '18 J', '3 J'],
        correctIndex: 1,
        explanation: 'KE = ½ × m × v² = ½ × 2 × (3²) = 9 Joules.',
      },
    ],
  },
  {
    id: 'sci-chemistry-foundations',
    domainId: 'chemistry',
    domainLabel: 'Chemistry · Atomic Structure, Acids/Bases/Salts & Chemical Reactions',
    title: 'Chemistry Foundations: Atomic Structure, Periodic Table, Acids–Bases–Salts & Chemical Equations',
    marathiTitle: 'रसायनशास्त्र: अणूची संरचना, आम्ल-आम्लारी-क्षार, रासायनिक अभिक्रिया आणि मूलद्रव्यांचे वर्गीकरण',
    hindiTitle: 'रसायन विज्ञान: परमाणु संरचना, अम्ल-क्षारक-लवण, रासायनिक अभिक्रियाएँ एवं आवर्त सारणी',
    minClass: 6,
    maxClass: 10,
    difficulty: 'Advanced',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'atom_matter_chemistry',
    diagramCaption: 'Bohr Atomic Model (Nucleus with Protons + Neutrons; K, L, M Electron Shells) & pH Scale (0–14)',
    diagramLabels: ['1. Central Nucleus (Protons + Neutrons)', '2. K Shell (Max 2 e⁻)', '3. L Shell (Max 8 e⁻)', '4. Valence Electrons', '5. pH Scale: Acidic (<7) · Neutral (7) · Basic (>7)'],
    explanation: {
      english: [
        'An Atom consists of a positively charged central nucleus containing Protons (p⁺) and Neutrons (n⁰), surrounded by negatively charged Electrons (e⁻) revolving in shells K, L, M, N (capacity 2n²).',
        'Law of Conservation of Mass: In every balanced chemical reaction, the total mass and number of atoms of each element on the Reactant side equals that on the Product side.',
        'The pH Scale (0 to 14) measures acidity or alkalinity: Acids have pH < 7 (turn blue litmus red), pure water is Neutral at pH = 7, and Bases have pH > 7 (turn red litmus blue). Acid + Base → Salt + Water (Neutralization).',
      ],
      marathi: [
        'अणूच्या केंद्रकात धनप्रभारित प्रोटॉन (p⁺) व प्रभाररहित न्यूट्रॉन (n⁰) असतात, तर ऋणप्रभारित इलेक्ट्रॉन (e⁻) केंद्रकाभोवती K, L, M, N कवचांमध्ये (2n² सूत्रानुसार) फिरतात.',
        'रासायनिक अभिक्रियेत अभिक्रियाकारकांमधील व उत्पादित पदार्थांमधील प्रत्येक मूलद्रव्याच्या अणूंची संख्या समान असते (वस्तुमान अक्षय्यतेचा नियम).',
        'pH मापनश्रेणी (० ते १४): आम्लाचा pH ७ पेक्षा कमी असतो (निळा लिटमस तांबडा होतो), शुद्ध पाण्याचा pH ७ (उदासीन) असतो, आणि आम्लारीचा pH ७ पेक्षा जास्त असतो. आम्ल + आम्लारी → क्षार + पाणी (उदासिनीकरण).',
      ],
      hindi: [
        'परमाणु के नाभिक में धनावेशित प्रोटॉन (p⁺) और उदासीन न्यूट्रॉन (n⁰) होते हैं, जबकि ऋणावेशित इलेक्ट्रॉन (e⁻) K, L, M, N कोशों में (2n² नियम से) चक्कर लगाते हैं।',
        'द्रव्यमान संरक्षण के नियम के अनुसार प्रत्येक संतुलित रासायनिक समीकरण में अभिकारकों और उत्पादों के परमाणुओं की संख्या समान होती है।',
        'pH स्केल (० से १४): अम्ल का pH 7 से कम (नीले लिटमस को लाल करता है), उदासीन जल का pH = 7, तथा क्षारक का pH 7 से अधिक होता है। अम्ल + क्षारक → लवण + जल (उदासीनीकरण अभिक्रिया)।',
      ],
    },
    classroomActivity: 'Draw the electronic configuration (2, 8, 1 for Sodium Z=11 and 2, 8, 7 for Chlorine Z=17) to visualize how 1 electron transfer forms ionic NaCl.',
    teacherPedagogyNote: 'Use the mnemonic "BAR = Blue to Acid Red" so students never confuse litmus colour transitions.',
    revisionExercises: [
      {
        id: 'sci-chem-q1',
        question: 'What is the pH of a neutral solution such as pure distilled water at 25°C?',
        options: ['pH = 2', 'pH = 7', 'pH = 12', 'pH = 0'],
        correctIndex: 1,
        explanation: 'On the 0–14 pH scale, 7 represents a neutral solution; below 7 is acidic and above 7 is basic.',
      },
      {
        id: 'sci-chem-q2',
        question: 'According to the 2n² rule, what is the maximum number of electrons that can be accommodated in the L shell (n = 2)?',
        options: ['2 electrons', '8 electrons', '18 electrons', '32 electrons'],
        correctIndex: 1,
        explanation: 'For the L shell, n = 2, so maximum electrons = 2 × (2²) = 8.',
      },
    ],
  },
  {
    id: 'sci-biology-cells-life',
    domainId: 'biology',
    domainLabel: 'Biology · Cell Structure, Life Processes, Genetics & Classification',
    title: 'Biology Foundations: Plant vs Animal Cell, Life Processes, Heredity & Biodiversity',
    marathiTitle: 'जीवशास्त्र: वनस्पती व प्राणी पेशी, जीवनप्रक्रिया, आनुवंशिकता आणि जैवविविधता',
    hindiTitle: 'जीव विज्ञान: पादप एवं जंतु कोशिका, जैव प्रक्रम, आनुवंशिकता तथा जैव-विविधता',
    minClass: 6,
    maxClass: 10,
    difficulty: 'Advanced',
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    diagramType: 'photosynthesis_plant',
    diagramCaption: 'Cellular Organelles & Stomatal Guard Cells: Cell Wall, Nucleus, Mitochondria (ATP Powerhouse) & Chloroplast',
    diagramLabels: ['1. Cell Wall & Plasma Membrane', '2. Nucleus (Chromosomes / DNA)', '3. Mitochondria (Powerhouse - ATP)', '4. Chloroplast (Photosynthesis)', '5. Vacuole & Cytoplasm'],
    explanation: {
      english: [
        'The Cell is the structural and functional unit of all living organisms. Plant cells have a rigid cellulose Cell Wall, Chloroplasts, and a large central Vacuole, which are absent in Animal cells.',
        'Key Organelles: The Nucleus controls cell activities and holds DNA chromosomes; Mitochondria generate energy in the form of ATP ("Powerhouse of the Cell"); Ribosomes synthesize proteins.',
        'Core Life Processes in organisms include Nutrition (Autotrophic & Heterotrophic), Cellular Respiration, Transportation (Xylem & Phloem in plants; Heart & Blood vessels in humans), and Excretion (Nephrons in kidneys).',
      ],
      marathi: [
        'पेशी (Cell) हा सर्व सजीवांचा रचनात्मक आणि कार्यात्मक मूलभूत घटक आहे. वनस्पती पेशीभोवती पेशीभित्तिका (Cell Wall) व हरितलवके (Chloroplasts) असतात, जी प्राणी पेशीत नसतात.',
        'पेशीतील मुख्य अंगके: केंद्रक (Nucleus) पेशीच्या सर्व कार्यांवर नियंत्रण ठेवते; तंतुकणिका (Mitochondria) ATP स्वरूपात ऊर्जा निर्माण करतात ("पेशीचे ऊर्जाकेंद्र").',
        'वनस्पतींमध्ये जलवाहिन्या (Xylem) पाण्याचे वहन करतात, तर रसवाहिन्या (Phloem) पानांत तयार झालेल्या अन्नाचे वहन करतात.',
      ],
      hindi: [
        'कोशिका (Cell) सभी जीवधारियों की संरचनात्मक और कार्यात्मक इकाई है। पादप कोशिका में कोशिका भित्ति (Cell Wall) और हरितलवक (Chloroplast) पाए जाते हैं, जो जंतु कोशिका में नहीं होते।',
        'प्रमुख कोशिकांग: केंद्रक (Nucleus) आनुवंशिक गुणों (DNA) का वाहक व नियंत्रक है; माइटोकॉन्ड्रिया को "कोशिका का बिजलीघर" (ATP ऊर्जा) और लाइसोसोम को "आत्मघाती थैली" कहते हैं।',
        'पौधों में जाइलम (Xylem) जड़ों से जल का वहन करता है और फ्लोएम (Phloem) पत्तियों में बने भोजन का संवहन करता है।',
      ],
    },
    classroomActivity: 'Compare an onion peel slide (rectangular plant cells with distinct cell walls) with a human cheek cell chart in the biology lab.',
    teacherPedagogyNote: 'Use the easy memory pair: "Xylem = Jal (Water) upward; Phloem = Food both ways".',
    revisionExercises: [
      {
        id: 'sci-bio-q1',
        question: 'Which cell organelle is known as the "Powerhouse of the Cell" because it releases energy in the form of ATP?',
        options: ['Golgi apparatus', 'Mitochondria', 'Ribosome', 'Cell wall'],
        correctIndex: 1,
        explanation: 'Mitochondria carry out aerobic cellular respiration and store energy as ATP molecules.',
      },
      {
        id: 'sci-bio-q2',
        question: 'In vascular plants, which tissue transports water and dissolved minerals upward from the roots to the leaves?',
        options: ['Phloem', 'Xylem', 'Epidermis', 'Cork'],
        correctIndex: 1,
        explanation: 'Xylem vessels conduct water and minerals upward from roots to stems and leaves.',
      },
    ],
  },
];

// ============================================================================
// 2. HIGHER-CLASS SCIENCE PRACTICAL LABORATORY (CLASSES 8–10, ALL 3 BOARDS)
// ============================================================================
export const SCIENCE_PRACTICAL_EXPERIMENTS: SciencePracticalExperiment[] = [
  {
    id: 'prac-phy-ohms-law',
    branch: 'Physics',
    experimentNumber: 1,
    title: 'Verification of Ohm’s Law & Determination of Unknown Resistance (V = I × R)',
    marathiTitle: 'ओहमच्या नियमाची पडताळणी करणे व अज्ञात रोधाचे (Resistance) मूल्य काढणे',
    hindiTitle: 'ओम के नियम का सत्यापन करना तथा अज्ञात प्रतिरोध (R) का मान ज्ञात करना',
    minClass: 9,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Effects of Electric Current / Electricity (Classes 9–10 Physics Practical)',
    aim: 'To study the dependence of potential difference (V) across a resistor on the electric current (I) passing through it, determine its resistance R, and plot a V–I graph.',
    apparatusRequired: [
      'Battery Eliminator or Dry Cells (0–6 V)',
      'DC Milliammeter / Ammeter (0–3 A)',
      'DC Voltmeter (0–5 V)',
      'Rheostat (Variable Resistor)',
      'Unknown Resistance Coil (R ≈ 4 Ω)',
      'One-Way Plug Key & Connecting Copper Wires',
    ],
    scientificPrinciple:
      'According to Ohm’s Law, at constant temperature, the electric current (I) flowing through a metallic conductor is directly proportional to the potential difference (V) applied across its ends: V ∝ I  ⇒  V / I = R (Constant Resistance in Ohms Ω). The V–I graph is a straight line passing through the origin.',
    procedureSteps: [
      'Draw the circuit diagram and arrange the apparatus neatly on the laboratory table with the plug key OPEN.',
      'Clean the ends of connecting copper wires with sandpaper and check the zero error and least count of both Ammeter and Voltmeter.',
      'Connect the battery, plug key, rheostat, ammeter, and unknown resistor R in SERIES. Connect the Voltmeter in PARALLEL across the resistor R observing (+ to +) polarity.',
      'Insert the plug key, adjust the rheostat slider for a small current I₁, and record the Ammeter reading (I) and Voltmeter reading (V).',
      'Shift the rheostat contact in 4 steps to obtain four sets of (I, V) readings and compute R = V / I for each observation.',
    ],
    observationTable: {
      headers: ['Obs. No.', 'Current I (Amperes)', 'Potential Difference V (Volts)', 'Resistance R = V / I (Ohms Ω)'],
      rows: [
        ['1', '0.25 A', '1.00 V', '4.00 Ω'],
        ['2', '0.50 A', '2.00 V', '4.00 Ω'],
        ['3', '0.75 A', '3.00 V', '4.00 Ω'],
        ['4', '1.00 A', '4.00 V', '4.00 Ω'],
      ],
    },
    resultConclusion:
      '1. The ratio V / I remains constant at 4.00 Ω for all observations, verifying Ohm’s Law.\n2. The V–I graph is a straight line passing through the origin (0,0), confirming V ∝ I.\n3. Mean resistance of the given resistor coil R = 4.00 Ω.',
    precautions: [
      'Always connect the Ammeter in SERIES and the Voltmeter in PARALLEL with correct (+ / −) terminal polarity.',
      'Do not pass current continuously for a long time; remove the plug key immediately after taking each reading so the resistor wire does not heat up and change its resistance.',
      'Ensure all terminal screw connections are tight and wire ends are free of insulation coating.',
    ],
    diagramSvgType: 'ohms_law_circuit',
    diagramLabels: [
      'Battery (B)',
      'Plug Key (K)',
      'Rheostat (Rh)',
      'Ammeter (A) in Series',
      'Resistance Coil (R)',
      'Voltmeter (V) in Parallel',
    ],
    vivaQuestions: [
      {
        id: 'viva-ohm-1',
        question: 'Why do we remove the plug key immediately after recording each V and I reading?',
        answer: 'Continuous current heats the resistor wire (Joule heating), and resistance of a metal increases with temperature, violating the constant-temperature condition of Ohm’s Law.',
        options: [
          'To prevent heating of the resistor wire so temperature and resistance stay constant',
          'To make the voltmeter spin faster',
          'Because electrons evaporate into air',
          'To convert DC into AC',
        ],
        correctIndex: 0,
      },
      {
        id: 'viva-ohm-2',
        question: 'How are the Ammeter and Voltmeter connected in an Ohm’s Law circuit?',
        answer: 'Ammeter has very low resistance and is connected in SERIES; Voltmeter has very high resistance and is connected in PARALLEL across the resistor.',
        options: [
          'Both in parallel',
          'Ammeter in Series and Voltmeter in Parallel',
          'Ammeter in Parallel and Voltmeter in Series',
          'Without a battery',
        ],
        correctIndex: 1,
      },
    ],
    teacherLabGuidance:
      'Before students close the plug key, inspect two things at every lab bench: (1) Voltmeter is in parallel across R (not in series), and (2) Positive red terminals of both meters face the positive terminal of the battery.',
  },
  {
    id: 'prac-phy-convex-lens',
    branch: 'Physics',
    experimentNumber: 2,
    title: 'Determination of Focal Length of a Convex Lens by Distant Object Method',
    marathiTitle: 'दूरवरील वस्तूची प्रतिमा पडद्यावर घेऊन बहिर्वक्र भिंगाचे नाभीय अंतर (Focal Length) मोजणे',
    hindiTitle: 'दूरस्थ वस्तु का प्रतिबिंब पर्दे पर प्राप्त कर उत्तल लेंस की फोकस दूरी (f) ज्ञात करना',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Lenses / Light – Reflection and Refraction (Classes 8–10 Physics Practical)',
    aim: 'To determine the focal length (f) of a given converging (convex) lens by obtaining a sharp real and inverted image of a distant object (tree or window grille) on a white screen.',
    apparatusRequired: [
      'Double Convex Lens',
      'Optical Bench or Metre Scale (0–100 cm)',
      'Lens Holder Stand',
      'White Cardboard Screen on Stand',
    ],
    scientificPrinciple:
      'Light rays coming from a distant object (u ≈ ∞) are practically parallel to one another. When parallel rays pass through a convex lens, they converge after refraction to form a sharp, real, inverted, and diminished image at its Principal Focus (F₂). Hence the distance between the optical centre (O) of the lens and the screen equals the focal length (f) of the lens.',
    procedureSteps: [
      'Mount the given convex lens vertically in the lens holder and place it on the metre scale facing a well-lit distant tree or building outside the laboratory window.',
      'Place the white screen behind the lens on the same optical axis.',
      'Move the white screen slowly forward and backward until a crisp, sharp, inverted, and coloured image of the distant object is formed on the screen.',
      'Read the position of the Lens Stand (L₁) and the Screen Stand (L₂) on the metre scale. Compute focal length f = |L₂ − L₁|.',
      'Repeat the experiment three times by shifting the lens position on the scale and calculate the mean focal length f.',
    ],
    observationTable: {
      headers: ['Obs. No.', 'Lens Position L₁ (cm)', 'Screen Position L₂ (cm)', 'Focal Length f = L₂ − L₁ (cm)'],
      rows: [
        ['1', '20.0 cm', '35.0 cm', '15.0 cm'],
        ['2', '30.0 cm', '45.1 cm', '15.1 cm'],
        ['3', '40.0 cm', '54.9 cm', '14.9 cm'],
      ],
    },
    resultConclusion:
      '1. A real, inverted, and diminished image of the distant object is formed at the principal focus.\n2. Mean Focal Length of the given Convex Lens f = (15.0 + 15.1 + 14.9) / 3 = 15.0 cm = 0.15 m.\n3. Power of the lens P = 1 / f(m) = +6.67 Dioptre (D).',
    precautions: [
      'Select a distant object that is well-illuminated by daylight while keeping the white screen in relative shade inside the room.',
      'Ensure the principal axis of the convex lens is horizontal and perpendicular to the plane of the white screen.',
      'Avoid parallax error while reading the metre scale markings at the base of the stands.',
    ],
    diagramSvgType: 'convex_lens_bench',
    diagramLabels: [
      'Parallel Rays from Distant Object (∞)',
      'Convex Lens (Optical Centre O)',
      'Refracted Converging Rays',
      'White Screen at Principal Focus F₂',
      'Focal Length f = 15.0 cm',
    ],
    vivaQuestions: [
      {
        id: 'viva-lens-1',
        question: 'What is the nature of the image of a distant tree formed on the screen by a convex lens?',
        answer: 'The image is Real, Inverted, and highly Diminished at the principal focus F₂.',
        options: [
          'Virtual, erect, and magnified',
          'Real, inverted, and diminished at the focus',
          'Same size as the tree',
          'No image is formed on a screen',
        ],
        correctIndex: 1,
      },
      {
        id: 'viva-lens-2',
        question: 'If the focal length of a convex lens is +20 cm (0.20 m), what is its optical power P in Dioptres?',
        answer: 'P = 1 / f(in metres) = 1 / 0.20 = +5.0 D.',
        options: ['+5.0 D', '−5.0 D', '+20 D', '+0.2 D'],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Show students that a virtual image cannot be caught on a cardboard screen; the fact that the inverted tree appears on the white screen proves it is a REAL image.',
  },
  {
    id: 'prac-phy-glass-slab',
    branch: 'Physics',
    experimentNumber: 3,
    title: 'Refraction of Light Through a Rectangular Glass Slab (∠i = ∠e & Lateral Displacement)',
    marathiTitle: 'काचेच्या आयताकृती चिपेमधून होणारे प्रकाशाचे अपवर्तन व निर्गत कोन मोजणे',
    hindiTitle: 'आयताकार काँच के गुटके (Glass Slab) से प्रकाश का अपवर्तन एवं पार्श्विक विस्थापन का अध्ययन',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Refraction of Light (Classes 8–10 Physics Practical)',
    aim: 'To trace the path of a ray of light passing obliquely through a rectangular glass slab for different angles of incidence and measure the angle of refraction (∠r), angle of emergence (∠e), and lateral displacement (d).',
    apparatusRequired: [
      'Rectangular Glass Slab',
      'Soft Drawing Board, White Sheet & Drawing Pins',
      '4 Common Office Pins (Alpins)',
      'Protractor, Ruler & Sharp Pencil',
    ],
    scientificPrinciple:
      'When a light ray enters from an optically rarer medium (air) into a denser medium (glass), it bends TOWARDS the normal (∠r < ∠i). When it emerges from the parallel opposite face back into air, it bends AWAY from the normal such that the Angle of Incidence equals the Angle of Emergence (∠i = ∠e). Thus the emergent ray is parallel to the original incident ray, shifted sideways by Lateral Displacement (d).',
    procedureSteps: [
      'Fix a white sheet on the drawing board, place the rectangular glass slab in the middle, and trace its boundary ABCD with a sharp pencil.',
      'Draw a normal NN₁ on face AB and draw an incident ray making an Angle of Incidence ∠i = 30° with the normal. Fix two vertical pins P₁ and P₂ on this ray at least 5 cm apart.',
      'Place the glass slab back on ABCD. Looking through the opposite face CD, fix two more pins P₃ and P₄ such that the feet of all four pins P₁, P₂, P₃, and P₄ appear in one straight line.',
      'Remove the slab and pins, encircle the pin-pricks, join P₃P₄ to meet CD, and draw the refracted ray inside the slab and the normal at the point of emergence.',
      'Measure ∠r and ∠e with a protractor and repeat for ∠i = 45° and ∠i = 60°.',
    ],
    observationTable: {
      headers: ['Obs. No.', 'Angle of Incidence ∠i', 'Angle of Refraction ∠r', 'Angle of Emergence ∠e', 'Lateral Shift d (cm)'],
      rows: [
        ['1', '30°', '19°', '30°', '1.1 cm'],
        ['2', '45°', '28°', '45°', '1.7 cm'],
        ['3', '60°', '35°', '60°', '2.4 cm'],
      ],
    },
    resultConclusion:
      '1. In every observation, ∠r < ∠i because light bends towards the normal on entering glass.\n2. Within experimental accuracy, Angle of Incidence equals Angle of Emergence (∠i = ∠e), proving the emergent ray is parallel to the incident ray.\n3. Lateral displacement increases as the angle of incidence increases.',
    precautions: [
      'Fix all four pins strictly vertically and keep a minimum distance of 5 cm between P₁–P₂ and P₃–P₄.',
      'While aligning pins through the glass slab, look at the FEET (base) of the pins rather than their heads.',
      'Use a finely sharpened pencil and measure angles carefully from the Normal (not from the glass surface).',
    ],
    diagramSvgType: 'glass_slab_refraction',
    diagramLabels: [
      'Incident Ray (Pins P₁, P₂) · ∠i',
      'Glass Slab ABCD (Refracted Ray · ∠r)',
      'Emergent Ray (Pins P₃, P₄) · ∠e = ∠i',
      'Parallel Extended Incident Path',
      'Lateral Displacement (d)',
    ],
    vivaQuestions: [
      {
        id: 'viva-slab-1',
        question: 'Why is the emergent ray parallel to the original incident ray in a rectangular glass slab?',
        answer: 'Because the two opposite refracting faces AB and CD of the rectangular slab are parallel, so the bending towards the normal at the first face is exactly equal and opposite to the bending away from the normal at the second face (∠i = ∠e).',
        options: [
          'Because opposite faces of the slab are parallel, making ∠i = ∠e',
          'Because glass does not refract light',
          'Because angle of refraction is 90°',
          'Because light stops moving inside glass',
        ],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Remind students to measure ∠i, ∠r, and ∠e between the ray and the dashed NORMAL line (perpendicular to the slab edge), never between the ray and the glass boundary.',
  },
  {
    id: 'prac-chem-ph-indicators',
    branch: 'Chemistry',
    experimentNumber: 4,
    title: 'Determination of pH of Acids, Bases & Salts Using pH Paper / Universal Indicator',
    marathiTitle: 'वैश्विक दर्शक (Universal Indicator) व pH पट्टीच्या साहाय्याने विविध द्रावणांचा pH ठरवणे',
    hindiTitle: 'सार्वत्रिक सूचक (Universal Indicator) एवं pH पत्र द्वारा विभिन्न विलयनों का pH मान ज्ञात करना',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Acids, Bases and Salts (Classes 8–10 Chemistry Practical)',
    aim: 'To find the pH of given samples—(a) Dilute Hydrochloric Acid (HCl), (b) Dilute Sodium Hydroxide (NaOH), (c) Lemon Juice, (d) Distilled Water, and (e) Sodium Bicarbonate solution—using pH paper / Universal Indicator.',
    apparatusRequired: [
      '5 Clean Test Tubes in a Test-Tube Stand',
      'pH Paper Strips & Standard pH Colour Chart (0–14)',
      'Universal Indicator Solution & Glass Dropper',
      'Glazed White Tile & Distilled Water for rinsing',
    ],
    scientificPrinciple:
      'Universal Indicator is a mixture of several indicators that exhibits a smooth spectrum of colours from pH 0 to 14 (VIBGYOR in reverse: Red for strong acid pH 1–2, Orange/Yellow for weak acid pH 3–6, Green for neutral pH 7, Blue for weak base pH 8–10, and Violet/Purple for strong alkali pH 13–14).',
    procedureSteps: [
      'Place 5 clean dry strips of pH paper on a white glazed tile and label them A, B, C, D, and E.',
      'Using a clean rinsed glass dropper, put one drop of Sample A (Dilute HCl) onto strip A.',
      'Rinse the dropper thoroughly with distilled water before testing each subsequent sample B, C, D, and E.',
      'Compare the colour developed on each pH strip with the standard pH colour chart and record the pH value and acid/base nature.',
    ],
    observationTable: {
      headers: ['Sample', 'Solution Tested', 'Colour on pH Paper', 'Approx. pH Value', 'Chemical Nature'],
      rows: [
        ['A', 'Dilute HCl', 'Dark Red', 'pH = 1', 'Strong Acid'],
        ['B', 'Lemon Juice (Citric Acid)', 'Orange-Red', 'pH = 2.5', 'Weak Acid'],
        ['C', 'Distilled Water', 'Emerald Green', 'pH = 7', 'Neutral'],
        ['D', 'Sodium Bicarbonate (NaHCO₃)', 'Greenish Blue', 'pH = 9', 'Weak Base'],
        ['E', 'Dilute NaOH Solution', 'Deep Violet', 'pH = 14', 'Strong Base (Alkali)'],
      ],
    },
    resultConclusion:
      '1. Acidic samples (Dilute HCl and Lemon Juice) have pH < 7 and turn pH paper red/orange.\n2. Pure distilled water is neutral with pH = 7 (green colour).\n3. Basic samples (NaHCO₃ and dilute NaOH) have pH > 7 and turn pH paper blue/violet.',
    precautions: [
      'Wash and rinse the glass dropper with distilled water before transferring every new sample to prevent cross-contamination.',
      'Never dip the pH paper strip directly into the reagent stock bottle; always transfer a drop onto the strip placed on a white tile.',
      'Match the colour within 30 seconds while the strip is still moist.',
    ],
    diagramSvgType: 'ph_acid_base_test',
    diagramLabels: [
      'Tube A: Dil. HCl (pH 1 · Red)',
      'Tube B: Lemon Juice (pH 2.5 · Orange)',
      'Tube C: Distilled Water (pH 7 · Green)',
      'Tube D: Baking Soda (pH 9 · Blue)',
      'Tube E: Dil. NaOH (pH 14 · Violet)',
    ],
    vivaQuestions: [
      {
        id: 'viva-ph-1',
        question: 'What colour does Universal Indicator show in pure neutral distilled water (pH = 7)?',
        answer: 'Universal indicator turns green in a neutral solution of pH 7.',
        options: ['Dark Red', 'Green', 'Deep Violet', 'Black'],
        correctIndex: 1,
      },
      {
        id: 'viva-ph-2',
        question: 'Which has a higher concentration of H⁺ (hydronium) ions: a solution of pH 1 or a solution of pH 5?',
        answer: 'A solution of pH 1 has a higher H⁺ ion concentration (10⁴ times more acidic than pH 5). Lower pH means stronger acidity.',
        options: [
          'Solution of pH 1',
          'Solution of pH 5',
          'Both have zero H⁺ ions',
          'Solution of pH 14',
        ],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Highlight why a white glazed tile is placed underneath the pH strips: the neutral white background prevents wooden table colours from distorting the subtle orange/green/blue tint reading.',
  },
  {
    id: 'prac-chem-displacement',
    branch: 'Chemistry',
    experimentNumber: 5,
    title: 'Single Displacement Reaction: Iron Nail in Aqueous Copper Sulphate Solution (Fe + CuSO₄ → FeSO₄ + Cu)',
    marathiTitle: 'विस्थापन अभिक्रिया: कॉपर सल्फेटच्या (CuSO₄) निळ्या द्रावणात लोखंडी खिळा ठेवल्यास होणारा बदल अभ्यासणे',
    hindiTitle: 'विस्थापन अभिक्रिया: कॉपर सल्फेट (CuSO₄) के जलीय विलयन में लोहे की कील रखने पर होने वाली अभिक्रिया का अध्ययन',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Chemical Reactions and Equations (Classes 8–10 Chemistry Practical)',
    aim: 'To study the chemical reaction when a clean iron nail is immersed in an aqueous solution of Copper Sulphate (CuSO₄) and classify the type of reaction.',
    apparatusRequired: [
      '2 Clean Test Tubes (Test Tube A & Control Tube B)',
      '2 Iron Nails cleaned with Sandpaper',
      'Aqueous Copper Sulphate Solution (CuSO₄ · Blue)',
      'Thread & Test-Tube Stand',
    ],
    scientificPrinciple:
      'In the reactivity series of metals, Iron (Fe) is more reactive than Copper (Cu). Therefore, Iron displaces Copper from its blue aqueous Copper(II) Sulphate solution to form pale green Iron(II) Sulphate (FeSO₄) and reddish-brown metallic Copper deposits on the iron nail:\nFe(s) + CuSO₄(aq) [Blue] → FeSO₄(aq) [Pale Green] + Cu(s) [Reddish-Brown Deposit].',
    procedureSteps: [
      'Rub two iron nails with sandpaper until their surface appears shiny grey.',
      'Take 10 mL of blue Copper Sulphate solution in two test tubes A and B. Keep Tube B and one nail aside as a reference control.',
      'Tie the first clean iron nail with a thread and immerse it completely inside Test Tube A containing CuSO₄ solution for 20 minutes.',
      'After 20 minutes, take out the iron nail from Tube A and compare the colour of the solution and the nail surface against Control Tube B.',
    ],
    observationTable: {
      headers: ['Property Observed', 'Before Experiment (Control Tube B)', 'After 20 Minutes (Reaction Tube A)'],
      rows: [
        ['Colour of Solution', 'Bright Sky Blue (CuSO₄)', 'Light / Pale Green (FeSO₄)'],
        ['Surface of Iron Nail', 'Shiny Silvery-Grey (Fe)', 'Reddish-Brown Coating of Copper (Cu)'],
      ],
    },
    resultConclusion:
      '1. The blue colour of CuSO₄ fades to pale green due to the formation of Ferrous Sulphate (FeSO₄).\n2. A reddish-brown layer of metallic Copper (Cu) is deposited on the iron nail.\n3. This is a Single Displacement (and Redox) reaction demonstrating that Iron is more reactive than Copper.',
    precautions: [
      'Clean the iron nail thoroughly with sandpaper before immersion to remove any rust or grease layer.',
      'Do not touch or taste Copper Sulphate solution as it is mildly toxic.',
    ],
    diagramSvgType: 'chemical_displacement',
    diagramLabels: [
      'Tube A (Before): Blue CuSO₄ + Grey Iron Nail',
      'Thread Suspending Iron Nail',
      'Tube B (After 20 min): Pale Green FeSO₄ Solution',
      'Reddish-Brown Copper (Cu) Deposit on Nail',
      'Equation: Fe + CuSO₄ → FeSO₄ + Cu',
    ],
    vivaQuestions: [
      {
        id: 'viva-disp-1',
        question: 'Why does the blue colour of Copper Sulphate solution turn pale green when an iron nail is dipped in it?',
        answer: 'Because more reactive Iron displaces Copper from CuSO₄ to form aqueous Ferrous Sulphate (FeSO₄), which is pale green in colour.',
        options: [
          'Formation of pale green Ferrous Sulphate (FeSO₄) by displacement',
          'Evaporation of water',
          'Iron dissolves into blue gas',
          'Copper turns green on cooling',
        ],
        correctIndex: 0,
      },
      {
        id: 'viva-disp-2',
        question: 'What would happen if a Copper wire were dipped into a solution of Ferrous Sulphate (FeSO₄)?',
        answer: 'No reaction takes place because Copper is less reactive than Iron and cannot displace Iron from FeSO₄.',
        options: [
          'No reaction occurs because Copper is less reactive than Iron',
          'Vigorous explosion occurs',
          'Solution turns dark purple',
          'Iron precipitates immediately',
        ],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Always keep Control Tube B right next to Reaction Tube A on a white sheet of paper so students can clearly contrast the original sky-blue CuSO₄ against the pale green FeSO₄.',
  },
  {
    id: 'prac-bio-stomata-peel',
    branch: 'Biology',
    experimentNumber: 6,
    title: 'Preparation of a Temporary Stained Mount of Leaf Epidermal Peel to Observe Stomata',
    marathiTitle: 'पानाच्या बाह्यत्वचेचा तात्पुरता काचपट्टी नमुना (Slide) तयार करून पर्णरंध्रांचे (Stomata) निरीक्षण करणे',
    hindiTitle: 'पत्ती की झिल्ली (Epidermal Peel) का अस्थायी अभिरंजित स्लाइड बनाकर रंध्रों (Stomata) का सूक्ष्मदर्शी से निरीक्षण',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Life Processes in Living Organisms / Transpiration & Gas Exchange (Classes 8–10 Biology Practical)',
    aim: 'To prepare a temporary stained mount of a leaf epidermal peel (Tradescantia / Rhoeo / Lily leaf) and observe stomatal pores, guard cells, and epidermal cells under a compound microscope.',
    apparatusRequired: [
      'Fresh Turgid Leaf of Rhoeo / Tradescantia / Lily',
      'Compound Microscope, Clean Glass Slide & Coverslip',
      'Watch Glass, Forceps, Dissecting Needle & Camel-Hair Brush',
      'Safranin Stain, Glycerine, Dropper & Blotting Paper',
    ],
    scientificPrinciple:
      'Stomata are minute pores present abundantly on the lower epidermis of dorsiventral leaves. Each stomatal pore (stoma) is flanked by two kidney-shaped (bean-shaped in dicots, dumbbell-shaped in monocots) Guard Cells containing chloroplasts. Guard cells regulate the opening and closing of the stomatal pore for gaseous exchange (CO₂ / O₂) and transpiration.',
    procedureSteps: [
      'Take a fresh turgid leaf, fold it, and tear it with a single gentle oblique pull so a transparent thin epidermal peel projects along the torn edge.',
      'Using forceps, transfer a small piece of the lower epidermal peel into a watch glass containing water, then add 1–2 drops of Safranin stain for 1 minute.',
      'Wash off excess stain by transferring the peel back into plain water using a soft brush, then place it flat at the centre of a clean glass slide.',
      'Add one drop of Glycerine over the peel and gently lower the coverslip at a 45° angle using a needle to avoid trapping air bubbles.',
      'Blot excess glycerine from the edges and examine under Low Power (10×) and then High Power (45×) of the compound microscope.',
    ],
    observationTable: {
      headers: ['Structure Observed', 'Shape & Wall Thickness', 'Presence of Chloroplasts', 'Primary Function'],
      rows: [
        ['Epidermal Cells', 'Irregular jigsaw-puzzle cells with uniform thin walls', 'Absent', 'Protective outer layer without intercellular spaces'],
        ['Guard Cells (Pair)', 'Kidney / Bean-shaped; inner wall thick, outer wall thin', 'Present (Green dots) + Nucleus', 'Regulate opening & closing of stomatal pore'],
        ['Stomatal Pore (Stoma)', 'Minute elliptical aperture between two guard cells', '—', 'Exchange of O₂/CO₂ and water vapour transpiration'],
      ],
    },
    resultConclusion:
      'Under the compound microscope, numerous stomata are seen interspersed among tightly packed epidermal cells. Each stoma is enclosed by two nucleated, chloroplast-bearing kidney-shaped Guard Cells.',
    precautions: [
      'Never allow the epidermal peel to fold or dry up; transfer it using a wet camel-hair brush and mount in glycerine.',
      'Lower the coverslip slowly at a 45° angle with a needle so no dark round air bubbles enter the field of view.',
      'Do not over-stain with Safranin; blot excess glycerine before placing the slide on the microscope stage.',
    ],
    diagramSvgType: 'stomata_microscope_mount',
    diagramLabels: [
      'Epidermal Cell (No Chloroplasts)',
      'Two Kidney-Shaped Guard Cells',
      'Thick Inner Wall & Thin Outer Wall',
      'Chloroplasts & Nucleus inside Guard Cell',
      'Open Stomatal Pore (Stoma)',
    ],
    vivaQuestions: [
      {
        id: 'viva-stom-1',
        question: 'Why do we use Glycerine as the mounting medium when preparing a temporary slide of leaf peel?',
        answer: 'Glycerine is hygroscopic (prevents the delicate peel from drying out under the microscope lamp) and has a good refractive index for clear viewing.',
        options: [
          'It prevents the peel from drying out and gives clear optical visibility',
          'It kills the glass slide',
          'It turns the leaf into metal',
          'It dissolves the glass coverslip',
        ],
        correctIndex: 0,
      },
      {
        id: 'viva-stom-2',
        question: 'How do Guard Cells differ from surrounding Epidermal Cells?',
        answer: 'Guard cells are bean/kidney-shaped, have differentially thickened walls (inner wall thick, outer wall thin), and contain chloroplasts, whereas epidermal cells lack chloroplasts.',
        options: [
          'Guard cells contain chloroplasts and have thick inner walls, unlike epidermal cells',
          'Guard cells have no nucleus',
          'Epidermal cells are larger than the whole leaf',
          'There is no difference',
        ],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Show students how an air bubble looks under the microscope (a thick black ring with a bright centre) so they never mistake an air bubble for a guard cell.',
  },
  {
    id: 'prac-bio-respiration-co2',
    branch: 'Biology',
    experimentNumber: 7,
    title: 'Experimental Demonstration That Carbon Dioxide (CO₂) Is Released During Respiration',
    marathiTitle: 'श्वसनक्रियेदरम्यान कार्बन डायऑक्साइड (CO₂) वायू बाहेर टाकला जातो हे प्रयोगाने सिद्ध करणे',
    hindiTitle: 'प्रयोग द्वारा दर्शाना कि श्वसन क्रिया के दौरान कार्बन डाइऑक्साइड (CO₂) गैस मुक्त होती है',
    minClass: 9,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    verifiedSyllabusTopic: 'Life Processes – Cellular Respiration (Classes 9–10 Biology Practical)',
    aim: 'To verify experimentally that germinating gram seeds release Carbon Dioxide (CO₂) gas during aerobic cellular respiration.',
    apparatusRequired: [
      'Conical Flask (250 mL) & Airtight Single-Hole Rubber Cork',
      '30–40 Moist Germinating Gram (Chana) Seeds',
      'Small Ignition Tube containing Freshly Prepared KOH (Potassium Hydroxide) Solution',
      'Twice-Bent Delivery Glass Tube & Beaker containing Coloured Water',
      'Thread & Vaseline (for airtight sealing)',
    ],
    scientificPrinciple:
      'Germinating seeds respire actively by taking in Oxygen (O₂) inside the airtight conical flask and releasing an equal volume of Carbon Dioxide (CO₂) gas: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy. The KOH solution suspended inside the small tube absorbs all the released CO₂ gas (2KOH + CO₂ → K₂CO₃ + H₂O). This creates a partial vacuum inside the flask, pulling the water level UP inside the bent delivery tube.',
    procedureSteps: [
      'Place 35 moist germinating gram seeds on a wet cotton bed at the bottom of the conical flask.',
      'Pour 4 mL of freshly prepared 20% KOH solution into a small test tube and suspend it inside the flask using a thread held by the rubber cork.',
      'Insert one end of the twice-bent glass delivery tube through the cork into the flask and dip the other longer end into a beaker of water. Apply vaseline around the cork to make the setup 100% airtight.',
      'Mark the initial level of water (h₁) in the delivery tube and leave the apparatus undisturbed for 2 hours.',
      'Observe and record the final risen level of water (h₂) in the bent delivery tube.',
    ],
    observationTable: {
      headers: ['TimeElapsed', 'Initial Water Level h₁ (cm)', 'Final Water Level h₂ (cm)', 'Rise in Water Column (h₂ − h₁)'],
      rows: [
        ['0 Hours (Start)', '2.0 cm', '2.0 cm', '0.0 cm'],
        ['After 1 Hour', '2.0 cm', '3.8 cm', '+1.8 cm'],
        ['After 2 Hours', '2.0 cm', '5.4 cm', '+3.4 cm (Clear Rise)'],
      ],
    },
    resultConclusion:
      'The water level in the bent delivery tube rises by 3.4 cm because the CO₂ gas released by the respiring germinating seeds is absorbed by KOH, creating a partial vacuum in the flask. This proves that Carbon Dioxide is given out during respiration.',
    precautions: [
      'Keep the germinating seeds moist throughout the experiment; dry seeds do not respire actively.',
      'Use freshly prepared KOH solution and seal all cork joints with vaseline so outside air cannot leak into the flask.',
    ],
    diagramSvgType: 'respiration_co2_limewater',
    diagramLabels: [
      'Airtight Conical Flask with Cork',
      'Moist Germinating Gram Seeds (Respiring)',
      'Suspended Tube with KOH (Absorbs CO₂)',
      'Twice-Bent Glass Delivery Tube',
      'Beaker with Water (Water Level Rises ↑)',
    ],
    vivaQuestions: [
      {
        id: 'viva-resp-1',
        question: 'What is the role of the KOH (Potassium Hydroxide) solution suspended inside the conical flask?',
        answer: 'KOH absorbs the Carbon Dioxide (CO₂) gas released by the germinating seeds, creating a partial vacuum that causes water to rise in the delivery tube.',
        options: [
          'It absorbs CO₂ gas released by seeds, creating a partial vacuum in the flask',
          'It provides food to the seeds',
          'It releases oxygen gas',
          'It colours the water blue',
        ],
        correctIndex: 0,
      },
      {
        id: 'viva-resp-2',
        question: 'Why do we use germinating seeds instead of dry dormant seeds or green leaves in this experiment?',
        answer: 'Germinating seeds respire rapidly and do not perform photosynthesis, so CO₂ released by respiration is not consumed internally.',
        options: [
          'Germinating seeds respire actively and do not perform photosynthesis',
          'Dry seeds respire faster',
          'Germinating seeds do not need oxygen',
          'Green leaves never respire',
        ],
        correctIndex: 0,
      },
    ],
    teacherLabGuidance:
      'Alongside the KOH suction setup, also show students the simple breath-through-straw test into freshly prepared Limewater [Ca(OH)₂], which turns milky white due to insoluble CaCO₃.',
  },
];

// ============================================================================
// 3. HINDI & MARATHI POETRY EXPLANATION, COMPREHENSION & LANGUAGE MODULES
// ============================================================================
export const HINDI_MARATHI_LITERATURE_MODULES: HindiMarathiLiteratureModule[] = [
  {
    id: 'lit-mr-poem-primary',
    language: 'marathi',
    category: 'poetry_explanation',
    title: 'कविता रसग्रहण (इयत्ता १ ते ५): "देवा तुझे किती सुंदर आकाश" — निसर्गकविता व भावार्थ',
    minClass: 1,
    maxClass: 5,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    difficulty: 'Foundation',
    stanzaOrPassage:
      'सुंदर प्रकाश सूर्य देतो आम्हां ।\nचंद्र आणि तारे रात्री देती शोभा ॥\nहिरवीगार झाडे, रंगीत ही फुले ।\nवाऱ्यावरती आनंदाने डोलती ही मुले ॥',
    poetOrSourceNote: 'प्राथमिक मराठी पद्य विभाग — निसर्गातील सौंदर्य व कृतज्ञता भाव',
    wordMeanings: [
      { word: 'प्रकाश', meaning: 'उजेड, तेज (Light)' },
      { word: 'शोभा', meaning: 'सौंदर्य, गोड रूप (Beauty)' },
      { word: 'हिरवीगार', meaning: 'दाट हिरव्या रंगाची (Lush green)' },
      { word: 'डोलणे', meaning: 'आनंदाने हलणे (Swaying joyfully)' },
    ],
    simpleExplanation:
      'या कवितेत कवी निसर्गाच्या सुंदर देणग्यांचे वर्णन करत आहे. दिवसा सूर्य आपल्याला तेजस्वी प्रकाश व ऊब देतो, तर रात्रीच्या वेळी आकाशातील चंद्र आणि लुकलुकणारे तारे आकाशाची शोभा वाढवतात. धरतीवरील हिरवीगार झाडे आणि रंगीबेरंगी फुले पाहून लहान मुलेही वाऱ्यावर आनंदाने डोलू लागतात.',
    centralIdeaAndMessage:
      'निसर्गाने आपल्याला सूर्य, चंद्र, झाडे, फुले आणि स्वच्छ हवा दिली आहे; त्याबद्दल आपण कृतज्ञ राहून निसर्गावर प्रेम केले पाहिजे.',
    teacherClassroomNote:
      'इयत्ता १ ते ५ च्या विद्यार्थ्यांकडून ही कविता तालासुरात व हावभावांसह म्हणून घ्यावी आणि कवितेतील यमक जुळणारे शब्द (आम्हां-शोभा, फुले-मुले) फळ्यावर लिहून दाखवावेत.',
    exercises: [
      {
        id: 'lit-mr-p1-q1',
        question: 'कवितेनुसार रात्रीच्या वेळी आकाशाची शोभा कोण वाढवतात?',
        options: ['चंद्र आणि तारे', 'ढग आणि धूर', 'केवळ पाऊस', 'इमारती'],
        correctIndex: 0,
        explanation: '"चंद्र आणि तारे रात्री देती शोभा" — रात्री चंद्र व तारे आकाश सुंदर करतात.',
      },
      {
        id: 'lit-mr-p1-q2',
        question: '"फुले" या शब्दाशी यमक जुळणारा कवितेतील शब्द कोणता?',
        options: ['आकाश', 'तारे', 'मुले', 'झाडे'],
        correctIndex: 2,
        explanation: '"फुले — मुले" ही कवितेतील यमक जुळणारी शब्दजोडी आहे.',
      },
    ],
  },
  {
    id: 'lit-mr-poem-secondary',
    language: 'marathi',
    category: 'poetry_explanation',
    title: 'पद्य रसग्रहण व कृती (इयत्ता ६ ते १०): संतवाणी व श्रमप्रतिष्ठा — "प्रयत्नांती परमेश्वर"',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    difficulty: 'Advanced',
    stanzaOrPassage:
      'असाध्य ते साध्य करिता सायास ।\nकारण अभ्यास तुका म्हणे ॥\nकष्टाविण फळ नाहीं रे जगात ।\nउजळे प्रभात उद्योगाने ॥',
    poetOrSourceNote: 'माध्यमिक मराठी संतवाणी व पद्य विश्लेषण — अभंग व काव्यसौंदर्य',
    wordMeanings: [
      { word: 'असाध्य', meaning: 'जे करणे अत्यंत कठीण किंवा अशक्य वाटते ते (Seemingly impossible)' },
      { word: 'सायास', meaning: 'प्रामाणिक प्रयत्न, कष्ट (Diligent effort)' },
      { word: 'अभ्यास', meaning: 'सातत्यपूर्ण सराव (Continuous practice)' },
      { word: 'उद्योग', meaning: 'मेहनत, कार्यशीलता (Hard work / industry)' },
    ],
    simpleExplanation:
      'जगद्गुरू संत तुकाराम महाराज सांगतात की, जगात कोणतीही कठीण किंवा अशक्य वाटणारी गोष्ट प्रामाणिक प्रयत्नांनी (सायास) साध्य करता येते. त्यामागचे मूळ कारण म्हणजे सातत्यपूर्ण "अभ्यास" आणि सराव होय. जगात कष्टाशिवाय कोणतेही उत्तम फळ मिळत नाही; सतत उद्योग व परिश्रम करणाऱ्याच्याच जीवनात यशाची सोनेरी पहाट उजाडते.',
    centralIdeaAndMessage:
      'सातत्यपूर्ण सराव, चिकाटी आणि प्रामाणिक परिश्रम यांच्या बळावर विद्यार्थी कोणतेही मोठे ध्येय गाठू शकतो.',
    teacherClassroomNote:
      'इयत्ता ८ वी ते १० वी बोर्ड परीक्षेच्या "रसग्रहण" प्रश्नासाठी विद्यार्थ्यांना (१) कवितेचा विषय, (२) ओळींचा सरळ अर्थ आणि (३) काव्यातील विचारसौंदर्य व संदेश या तीन मुद्द्यांत उत्तर लिहिण्याचा सराव द्यावा.',
    exercises: [
      {
        id: 'lit-mr-p2-q1',
        question: 'संत तुकाराम महाराजांच्या मते "असाध्य" गोष्ट कशामुळे "साध्य" होते?',
        options: [
          'केवळ नशिबावर अवलंबून राहिल्याने',
          'सातत्यपूर्ण अभ्यास आणि प्रामाणिक प्रयत्नांनी (सायास)',
          'काम उद्यावर ढकलल्याने',
          'कोणतेही कष्ट न केल्याने',
        ],
        correctIndex: 1,
        explanation: '"असाध्य ते साध्य करिता सायास । कारण अभ्यास तुका म्हणे" — प्रयत्न व सरावाने कठीण गोष्ट साध्य होते.',
      },
      {
        id: 'lit-mr-p2-q2',
        question: 'वरील पद्यपंक्तीतील "सायास" या शब्दाचा अचूक अर्थ काय?',
        options: ['आळस', 'प्रयत्न / कष्ट', 'झोप', 'विश्रांती'],
        correctIndex: 1,
        explanation: '"सायास" म्हणजे प्रयत्न किंवा परिश्रम.',
      },
    ],
  },
  {
    id: 'lit-hi-poem-primary',
    language: 'hindi',
    category: 'poetry_explanation',
    title: 'कविता भावार्थ (कक्षा १ से ५): "सूरज निकला मिटा अँधेरा" — प्रकृति और अनुशासन',
    minClass: 1,
    maxClass: 5,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    difficulty: 'Foundation',
    stanzaOrPassage:
      'पूरब में सूरज मुस्काया, किरणों ने सोने-सा रंग फैलाया।\nचिड़ियों ने मीठा गीत सुनाया, आलस छोड़ो—समय ने सिखाया॥\nफूलों से सीखो नित हँसना, भँवरों से सीखो नित गाना।\nसच्ची मेहनत और लगन से, अपना सुंदर भविष्य बनाना॥',
    poetOrSourceNote: 'प्राथमिक हिन्दी पद्य — प्रकृति से सीख और समय का महत्व',
    wordMeanings: [
      { word: 'पूरब', meaning: 'पूर्व दिशा (East)' },
      { word: 'किरणें', meaning: 'सूर्य की रश्मियाँ (Sunbeams)' },
      { word: 'नित', meaning: 'प्रतिदिन, सदा (Always / Daily)' },
      { word: 'लगन', meaning: 'निष्ठा, एकाग्रता (Dedication)' },
    ],
    simpleExplanation:
      'प्रातःकाल पूर्व दिशा में सूर्य उदय होते ही चारों ओर सुनहरा प्रकाश फैल जाता है और अंधकार मिट जाता है। पक्षी चहचहाकर मीठे गीत गाते हैं और हमें आलस्य त्यागकर जागने का संदेश देते हैं। खिले हुए फूल हमें सदा मुस्कुराते रहना सिखाते हैं। इसी प्रकार हमें भी सच्ची मेहनत और लगन से पढ़ाई करके अपना भविष्य उज्ज्वल बनाना चाहिए।',
    centralIdeaAndMessage:
      'प्रकृति का प्रत्येक अंग समय का पालन करता है और प्रसन्न रहता है; बच्चों को भी आलस्य छोड़कर परिश्रमी व प्रसन्नचित्त बनना चाहिए।',
    teacherClassroomNote:
      'प्राथमिक कक्षाओं में कविता का सस्वर वाचन कराएँ तथा तुकांत शब्दों (मुस्काया-फैलाया, हँसना-गाना) और पर्यायवाची शब्दों (सूरज = रवि, फूल = सुमन) का अभ्यास कराएँ।',
    exercises: [
      {
        id: 'lit-hi-p1-q1',
        question: 'कविता में फूलों से हमें क्या सीखने की प्रेरणा दी गई है?',
        options: ['नित हँसना और प्रसन्न रहना', 'आलस्य करना', 'क्रोध करना', 'देर से जागना'],
        correctIndex: 0,
        explanation: '"फूलों से सीखो नित हँसना" — फूल हमें हर परिस्थिति में मुस्कुराते रहने की सीख देते हैं.',
      },
      {
        id: 'lit-hi-p1-q2',
        question: '"सूरज" शब्द का सही पर्यायवाची शब्द चुनिए:',
        options: ['शशि', 'दिवाकर / रवि', 'पवन', 'जलज'],
        correctIndex: 1,
        explanation: 'दिवाकर, रवि, दिनकर और भास्कर "सूरज" के पर्यायवाची शब्द हैं.',
      },
    ],
  },
  {
    id: 'lit-hi-poem-secondary',
    language: 'hindi',
    category: 'poetry_explanation',
    title: 'पद्य व्याख्या एवं काव्य-सौंदर्य (कक्षा ६ से १०): नीति दोहे और कर्मवीर की पहचान',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    difficulty: 'Advanced',
    stanzaOrPassage:
      'करत-करत अभ्यास के, जड़मति होत सुजान।\nरसरी आवत जात ते, सिल पर परत निसान॥\nदेखकर बाधा विविध, बहु विघ्न घबराते नहीं।\nरह भरोसे भाग के, दुख भोग पछताते नहीं॥',
    poetOrSourceNote: 'माध्यमिक हिन्दी पद्य — नीति दोहा एवं कर्मवीर काव्य-भावार्थ',
    wordMeanings: [
      { word: 'जड़मति', meaning: 'मंदबुद्धि या कम जानने वाला (Uninitiated learner)' },
      { word: 'सुजान', meaning: 'चतुर, विद्वान, कुशल (Wise / Skilled scholar)' },
      { word: 'सिल', meaning: 'कुएँ की मुँडेर का कठोर पत्थर (Hard stone slab)' },
      { word: 'विघ्न', meaning: 'रुकावट, संकट (Obstacles)' },
    ],
    simpleExplanation:
      'प्रथम दोहे में कवि कहते हैं कि जिस प्रकार कुएँ से पानी खींचते समय कोमल रस्सी के बार-बार आने-जाने से कठोर पत्थर (सिल) पर भी निशान पड़ जाता है, उसी प्रकार निरंतर अभ्यास करने से साधारण विद्यार्थी भी विद्वान और निपुण (सुजान) बन जाता है। द्वितीय पद्यांश के अनुसार सच्चे कर्मवीर मार्ग की बाधाओं को देखकर कभी घबराते नहीं हैं; वे भाग्य के भरोसे बैठकर पछताने के बजाय अपने पुरुषार्थ से सफलता प्राप्त करते हैं।',
    centralIdeaAndMessage:
      'निरंतर अभ्यास और अटूट आत्मविश्वास से कठिन-से-कठिन विषय में दक्षता प्राप्त की जा सकती है।',
    teacherClassroomNote:
      'कक्षा ६ से १० के छात्रों को पद्य व्याख्या में (१) संदर्भ व प्रसंग, (२) सरल भावार्थ और (३) विशेष / काव्य-सौंदर्य (दृष्टांत अलंकार, अनुप्रास अलंकार एवं प्रेरणादायी भाषा) लिखने का अभ्यास कराएँ।',
    exercises: [
      {
        id: 'lit-hi-p2-q1',
        question: '"रसरी आवत जात ते, सिल पर परत निसान" पंक्ति के माध्यम से किस गुण का महत्व बताया गया है?',
        options: [
          'निरंतर अभ्यास और धैर्य का महत्व',
          'रस्सी खरीदने का महत्व',
          'भाग्य के भरोसे बैठने का',
          'बिना पढ़े परीक्षा देने का',
        ],
        correctIndex: 0,
        explanation: 'कोमल रस्सी भी बार-बार घिसने से पत्थर पर निशान बना देती है; यह दृष्टांत निरंतर अभ्यास का महत्व दर्शाता है.',
      },
      {
        id: 'lit-hi-p2-q2',
        question: '"सुजान" शब्द का अर्थ क्या है?',
        options: ['अज्ञानी', 'विद्वान / चतुर', 'आलसी', 'पत्थर'],
        correctIndex: 1,
        explanation: '"सुजान" का अर्थ विद्वान, गुणी या कुशल व्यक्ति होता है.',
      },
    ],
  },
];
