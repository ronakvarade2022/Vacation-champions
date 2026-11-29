import aiSmartWorldImg from '../../assets/images/ai_academy_smart_world_1795955253673.jpg';
import aiNeuralNetworkImg from '../../assets/images/ai_neural_network_brain_1795955253135.jpg';
import aiVisionAutonomousImg from '../../assets/images/ai_computer_vision_autonomous_1795955254029.jpg';
import aiNlpTransformerImg from '../../assets/images/ai_nlp_speech_transformer_1795955253729.jpg';
import aiGenerativeStudioImg from '../../assets/images/ai_generative_creative_studio_1795955255230.jpg';
import aiRoboticsSpaceRoverImg from '../../assets/images/ai_robotics_space_rover_1795955254751.jpg';
import type { AcademyLanguage } from '../../data/aiAcademyTypes';

export interface LessonHdArtwork {
  src: string;
  alt: Record<AcademyLanguage, string>;
  badge: Record<AcademyLanguage, string>;
  fallbackCode: string;
}

export const AI_ACADEMY_HERO_ARTWORK = {
  src: aiSmartWorldImg,
  alt: 'AI Learning Academy educational technology scene with Indian students exploring neural networks, robotics, and smart visual learning tools',
};

// Strictly 1-to-1 topic-matched HD illustrations (no repeated generic stock images on unrelated lessons)
const LESSON_HD_ARTWORK_MAP: Record<string, LessonHdArtwork> = {
  'ai-les-1': {
    src: aiSmartWorldImg,
    alt: {
      English: 'Students interacting with everyday AI systems including voice helpers, map routing, and visual pattern recognition.',
      Marathi: 'आवाज सहाय्यक, नकाशा मार्गदर्शन आणि नमुने ओळख यांसारख्या दैनंदिन AI साधनांचा वापर करणारे विद्यार्थी.',
      Hindi: 'आवाज़ सहायक, मानचित्र मार्गदर्शन और पैटर्न पहचान जैसे दैनिक AI साधनों का उपयोग करते छात्र।',
    },
    badge: {
      English: 'HD Topic Illustration · Everyday AI',
      Marathi: 'HD विषय चित्र · दैनंदिन AI',
      Hindi: 'HD विषय चित्र · दैनिक AI',
    },
    fallbackCode: 'AI-01',
  },
  'ai-les-2': {
    src: aiNeuralNetworkImg,
    alt: {
      English: 'Biological brain neurons connected with layered Artificial Neural Network nodes and silicon processing circuits.',
      Marathi: 'मानवी मेंदूतील न्यूरॉन्स आणि कृत्रिम न्यूरल नेटवर्कच्या स्तरांची तुलनात्मक रचना.',
      Hindi: 'मानव मस्तिष्क के न्यूरॉन्स और कृत्रिम न्यूरल नेटवर्क की परतों की तुलनात्मक संरचना।',
    },
    badge: {
      English: 'HD Topic Illustration · Neural Networks',
      Marathi: 'HD विषय चित्र · न्यूरल नेटवर्क',
      Hindi: 'HD विषय चित्र · न्यूरल नेटवर्क',
    },
    fallbackCode: 'AI-02',
  },
  'ai-les-9': {
    src: aiVisionAutonomousImg,
    alt: {
      English: 'Autonomous vehicle scanning pedestrians, lane lines, and traffic signs through LiDAR and computer vision bounding boxes.',
      Marathi: 'कॅमेरा आणि LiDAR सेन्सर्सच्या सहाय्याने रस्ता, लेन आणि पादचारी ओळखणारी स्वयंचलित कार.',
      Hindi: 'कैमरा और LiDAR सेंसर से सड़क, लेन और पैदल यात्रियों की पहचान करती स्वचालित कार।',
    },
    badge: {
      English: 'HD Topic Illustration · Autonomous Vision',
      Marathi: 'HD विषय चित्र · स्वयंचलित दृष्टी',
      Hindi: 'HD विषय चित्र · स्वायत्त दृष्टि',
    },
    fallbackCode: 'AI-09',
  },
  'ai-les-12': {
    src: aiNlpTransformerImg,
    alt: {
      English: 'Transformer architecture connecting multilingual speech tokens with Self-Attention arcs in a Large Language Model.',
      Marathi: 'सेल्फ-अटेंशन जोडण्यांद्वारे बहुभाषिक शब्द समजणारे ट्रान्सफॉर्मर लार्ज लँग्वेज मॉडेल.',
      Hindi: 'सेल्फ-अटेंशन कड़ियों द्वारा बहुभाषी शब्दों को जोड़ता ट्रांसफ़ॉर्मर लार्ज लैंग्वेज मॉडल।',
    },
    badge: {
      English: 'HD Topic Illustration · Transformer LLMs',
      Marathi: 'HD विषय चित्र · ट्रान्सफॉर्मर LLM',
      Hindi: 'HD विषय चित्र · ट्रांसफ़ॉर्मर LLM',
    },
    fallbackCode: 'AI-12',
  },
  'ai-les-13': {
    src: aiGenerativeStudioImg,
    alt: {
      English: 'Diffusion AI creative studio transforming random pixel static into a vibrant educational artwork from text prompts.',
      Marathi: 'लेखी सूचनेनुसार अस्पष्ट ठिपक्यांमधून स्पष्ट आणि सुंदर चित्र साकारणारा डिफ्यूजन स्टुडिओ.',
      Hindi: 'टेक्स्ट प्रॉम्प्ट के अनुसार बिंदुओं से स्पष्ट एवं आकर्षक चित्र बनाता डिफ्यूज़न स्टूडियो।',
    },
    badge: {
      English: 'HD Topic Illustration · Diffusion Art',
      Marathi: 'HD विषय चित्र · डिफ्यूजन निर्मिती',
      Hindi: 'HD विषय चित्र · डिफ्यूज़न कला',
    },
    fallbackCode: 'AI-13',
  },
  'ai-les-17': {
    src: aiRoboticsSpaceRoverImg,
    alt: {
      English: 'Autonomous planetary rover navigating rocky alien craters using onboard stereo vision cameras and solar wings.',
      Marathi: 'ऑनबोर्ड स्टीरिओ कॅमेऱ्यांच्या मदतीने खडक व खड्डे टाळून पुढे जाणारा अंतराळ रोव्हर.',
      Hindi: 'ऑनबोर्ड स्टीरियो कैमरों की मदद से चट्टानें और गड्ढे पार करता अंतरिक्ष रोवर।',
    },
    badge: {
      English: 'HD Topic Illustration · Space Autonomy',
      Marathi: 'HD विषय चित्र · अंतराळ रोव्हर',
      Hindi: 'HD विषय चित्र · अंतरिक्ष रोवर',
    },
    fallbackCode: 'AI-17',
  },
};

export function getLessonHdArtwork(lessonId: string): LessonHdArtwork | null {
  return LESSON_HD_ARTWORK_MAP[lessonId] || null;
}
