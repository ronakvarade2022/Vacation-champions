import { AcademyLessonRichData } from './aiAcademyTypes';

export const AI_ACADEMY_LESSONS_13_TO_24: Record<string, AcademyLessonRichData> = {
  'ai-les-13': {
    lessonId: 'ai-les-13',
    classBand: 'Classes 5–10 · Generative AI',
    diagramTitle: 'Text-to-Image Diffusion: Random Static Noise to Crisp Artwork',
    visualSteps: [
      { label: 'Step 1 · Random Static Canvas', detail: 'Generation starts from pure Gaussian pixel noise paired with a text prompt vector.' },
      { label: 'Step 2 · Iterative Denoising', detail: 'At each step, a U-Net model predicts and subtracts noise guided by prompt concepts.' },
      { label: 'Step 3 · High-Resolution Output', detail: 'After 20–50 denoising steps, clean shapes, lighting, and textures emerge.' },
    ],
    localized: {
      English: {
        title: 'How Image Generation Works: Diffusion Models',
        subtitle: 'Turning text descriptions into original images by gradually sculpting away static noise',
        introduction:
          'Imagine typing "A golden lion wearing a scientist coat in a space library" and watching an AI draw a brand-new picture in seconds! Does the AI copy-paste photos from the internet? No—it paints completely original pixels using a clever mathematical idea called Diffusion.',
        simpleExplanation:
          'Think of watching a foggy window clear up—or watching a sculptor carve a statue out of a rough stone block. During training, a diffusion AI watches millions of clear photos slowly get covered in random static noise until they look like TV snow, learning how to reverse each tiny grain of noise. When you type a prompt, the AI starts with pure static and step-by-step removes the noise until your exact scene appears.',
        topics: [
          {
            topicTitle: '1. Forward Noise vs. Reverse Denoising',
            explanation:
              'In training, computers add tiny speckles of static over hundreds of steps until a photo disappears. A neural network practices predicting which speckles to subtract so the clean image returns.',
            example: 'Turning blurry static step 50 → faint outline at step 25 → sharp sunlit tiger at step 0.',
          },
          {
            topicTitle: '2. How Your Text Prompt Guides Every Brushstroke',
            explanation:
              'A language encoder turns your prompt words into meaning numbers, steering every denoising step toward matching colors, objects, and mood.',
            example: 'Adding "watercolor painting" or "evening sunlight" changes the pixel textures and warm orange tones.',
          },
          {
            topicTitle: '3. Why Generative Art Is Truly New',
            explanation:
              'Because the canvas starts from fresh random noise every time, diffusion models synthesize original pixel arrangements rather than copying stored files.',
            example: 'Asking for the same prompt twice produces two distinct compositions with fresh poses and lighting.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Science Poster Illustration',
            scenario: 'A student wants a clear diagram-style scene of pollination for a school science fair.',
            howItWorks: 'The prompt "honeybee pollinating bright sunflower, educational illustration style" guides the denoising model to form petals, pollen grains, and clear lighting.',
          },
          {
            title: 'Demonstration 2: Prompt Seed Variation',
            scenario: 'Using the prompt "mountain valley with river at sunrise" with two different random starting noises.',
            howItWorks: 'Starting noise A creates pine trees on the left; starting noise B places snow peaks higher on the horizon.',
          },
        ],
        keyPoints: [
          'Diffusion models do not copy and paste existing internet photos.',
          'They learn by adding noise to images during training and practicing how to reverse it.',
          'Your text prompt is converted into vectors that steer each denoising step.',
          'Every run starts from random static, generating fresh, original compositions.',
        ],
        summary:
          'Image diffusion models generate brand-new artwork by starting from random pixel static and iteratively subtracting noise under the direction of a text prompt.',
        revision: {
          quickRecap: 'Random Static → Text-Guided Denoising Loop (U-Net) → Brand-New Picture.',
          glossary: [
            { term: 'Diffusion Model', meaning: 'Generative AI that creates images by gradually removing static noise.' },
            { term: 'Denoising', meaning: 'The reverse mathematical process of stripping static away to reveal sharp details.' },
            { term: 'Prompt', meaning: 'The text instruction telling a generative AI what scene, subject, and style to create.' },
          ],
          memoryTip: 'Like wiping mist off a mirror: Random fog → faint shapes → crystal-clear scene!',
        },
        practiceActivity: {
          title: 'Design a Diffusion Storyboard Card',
          steps: [
            'Draw three squares side by side on paper.',
            'In Square 1, fill the box with dense pencil dots (static noise).',
            'In Square 2, lightly sketch rough shapes emerging through fewer dots; in Square 3, draw the clean finished object for your favorite prompt.',
          ],
          reflectionQuestion: 'Why is it important to label AI-generated images clearly when sharing them in a school report?',
        },
        visualCaption: 'Three-stage diffusion pipeline transforming random static noise into a prompt-guided illustration.',
        visualAccessibilityDescription: 'Horizontal flow diagram showing Square 1 filled with scattered static noise pixels, leading through a prompt-guided U-Net denoising loop to Square 2 rough outlines and Square 3 crisp illustrated mountain sunrise.',
      },
      Marathi: {
        title: 'प्रतिमा निर्मिती कशी चालते: डिफ्यूजन मॉडेल्स',
        subtitle: 'विस्कळीत कणांमधून हळूहळू अस्पष्टता काढून शब्दांनुसार नवे चित्र साकारण्याचे तंत्रज्ञान',
        introduction:
          'कल्पना करा तुम्ही संगणकाला सांगितले, "अंतराळातील ग्रंथालयात अभ्यास करणारा वैज्ञानिक सिंह"—आणि काही सेकंदांत AI ने अगदी नवे चित्र काढले! AI इंटरनेटवरून जुने फोटो कॉपी-पेस्ट करतो का? अजिबात नाही; तो "डिफ्यूजन" (Diffusion) नावाच्या गणिताच्या पद्धतीने प्रत्येक पिक्सेल नव्याने घडवतो.',
        simpleExplanation:
          'जसे शिल्पकार ओबडधोबड दगडातून नको असलेला भाग तासून सुंदर मूर्ती घडवतो किंवा धुक्याचे काच पुसल्यावर चित्र स्पष्ट दिसू लागते, तसेच डिफ्यूजन मॉडेल काम करते. प्रशिक्षणादरम्यान AI स्पष्ट फोटोंवर हळूहळू ठिपक्यांचा गोंधळ (Noise) पसरवतो आणि तो गोंधळ उलट्या क्रमाने काढायला शिकतो. तुम्ही सूचना देताच तो फक्त ठिपक्यांपासून सुरुवात करून टप्प्याटप्प्याने स्पष्ट चित्र तयार करतो.',
        topics: [
          {
            topicTitle: '१. आवाज-गोंधळ मिसळणे आणि उलटे स्वच्छ करणे (Denoising)',
            explanation:
              'प्रशिक्षणात मूळ चित्रावर शेकडो टप्प्यांत कणांचा गोंधळ टाकला जातो. नंतर न्यूरल नेटवर्क प्रत्येक टप्प्यावर तो गोंधळ कमी करण्याचा सराव करते.',
            example: 'पायरी ५० वर नुसते ठिपके → पायरी २५ वर अस्पष्ट आकार → पायरी ० वर स्वच्छ पिवळा सूर्य आणि हिरवे झाड.',
          },
          {
            topicTitle: '२. तुमची सूचना (Prompt) चित्राला दिशा कशी देते?',
            explanation:
              'तुम्ही लिहिलेले शब्द भाषा मॉडेलद्वारे संख्येत बदलतात आणि प्रत्येक टप्प्यावर रंग, वस्तू व शैली ठरवतात.',
            example: '"जलरंग चित्रकला" किंवा "सकाळचे सोनेरी ऊन" लिहिल्यास चित्राचा पोत आणि प्रकाश त्वरित बदलतो.',
          },
          {
            topicTitle: '३. प्रत्येक चित्र पूर्णपणे नवीन का असते?',
            explanation:
              'प्रत्येक वेळी चित्र नवीन यादृच्छिक ठिपक्यांपासून सुरू होत असल्याने AI जुनी चित्रे न चिकटवता नवीन रचना घडवतो.',
            example: 'तीच सूचना दोनदा दिल्यास दरवेळी थोडी वेगळी व ताजी रचना तयार होते.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: विज्ञान प्रदर्शनासाठी चित्र',
            scenario: 'विद्यार्थ्याला परागीभवन समजावणारे आकर्षक चित्र हवे आहे.',
            howItWorks: '"सूर्यफुलावर बसलेली मधमाशी, शैक्षणिक चित्र" या सूचनेमुळे डिफ्यूजन मॉडेल पाकळ्या व परागकण स्पष्टपणे उभारते.',
          },
          {
            title: 'प्रात्यक्षिक २: वेगळ्या सुरुवातीच्या ठिपक्यांचा परिणाम',
            scenario: 'दोन वेळा "नदीकाठचा डोंगर व सूर्योदय" अशी सूचना देणे.',
            howItWorks: 'पहिल्या वेळी नदी डावीकडे व दुसऱ्या वेळी उंच शिखर मध्यभागी अशी नवी रचना मिळते.',
          },
        ],
        keyPoints: [
          'डिफ्यूजन मॉडेल्स इंटरनेटवरील तयार फोटो कॉपी करत नाहीत.',
          'प्रशिक्षणात चित्रावरील गोंधळ (Noise) उलट्या क्रमाने काढणे शिकले जाते.',
          'तुमची लेखी सूचना (Prompt) प्रत्येक टप्प्याला योग्य आकार व रंगाची दिशा देते.',
          'नवीन यादृच्छिक ठिपक्यांमुळे दरवेळी अद्वितीय चित्र तयार होते.',
        ],
        summary:
          'डिफ्यूजन मॉडेल्स शुद्ध कणांच्या गोंधळापासून सुरुवात करून, शब्दांच्या सूचनेनुसार टप्प्याटप्प्याने स्पष्टता आणत पूर्णपणे नवीन चित्रे तयार करतात.',
        revision: {
          quickRecap: 'ठिपक्यांचा गोंधळ → सूचनेनुसार टप्प्याटप्प्याने स्वच्छता (Denoising) → नवीन स्पष्ट चित्र.',
          glossary: [
            { term: 'डिफ्यूजन मॉडेल', meaning: 'ठिपक्यांचा गोंधळ हळूहळू काढून नवीन चित्र बनवणारे जनरेटिव्ह AI.' },
            { term: 'डीनॉइझिंग (Denoising)', meaning: 'चित्रातील अस्पष्ट कण काढून आकार स्पष्ट करण्याची प्रक्रिया.' },
            { term: 'प्रॉम्प्ट (Prompt)', meaning: 'AI ला कोणते चित्र वा उत्तर हवे आहे हे सांगणारी लेखी सूचना.' },
          ],
          memoryTip: 'धुके पुसलेला आरसा आठवा: ठिपके → पुसट रेषा → चकचकीत स्वच्छ चित्र!',
        },
        practiceActivity: {
          title: 'कागदावर डिफ्यूजन स्टोरीबोर्ड तयार करा',
          steps: [
            'कागदावर शेजारी तीन चौकोन काढा.',
            'पहिल्या चौकोनात पेन्सिलने दाट ठिपके भरा (Noise).',
            'दुसऱ्या चौकोनात ठिपक्यांमधून पुसट आकार दाखवा आणि तिसऱ्यात तुमच्या आवडत्या सूचनेचे स्वच्छ चित्र पूर्ण करा.',
          ],
          reflectionQuestion: 'शाळेच्या प्रकल्पात AI ने बनवलेले चित्र वापरताना त्यावर स्पष्ट नोंद करणे का गरजेचे आहे?',
        },
        visualCaption: 'यादृच्छिक पिक्सेल गोंधळापासून प्रॉम्प्टनुसार स्पष्ट चित्र बनवणारी तीन टप्प्यांची डिफ्यूजन प्रक्रिया.',
        visualAccessibilityDescription: 'आकृतीमध्ये ठिपक्यांचा गोंधळ, प्रॉम्प्ट-आधारित डीनॉइझिंग लूप आणि अंतिम स्वच्छ निसर्गचित्र दाखवले आहे.',
      },
      Hindi: {
        title: 'इमेज जनरेशन कैसे काम करता है: डिफ्यूज़न मॉडल',
        subtitle: 'टेक्स्ट विवरण की मदद से बेतरतीब बिंदुओं से धीरे-धीरे नया चित्र तराशने की कला',
        introduction:
          'सोचिए आपने कंप्यूटर से कहा, "अंतरिक्ष पुस्तकालय में विज्ञान की किताब पढ़ता सुनहरा शेर"—और कुछ ही सेकंड में AI ने एकदम नया चित्र बना दिया! क्या AI इंटरनेट से पुराने फोटो काट-छाँट कर चिपकाता है? नहीं—वह "डिफ्यूज़न" (Diffusion) नामक गणितीय प्रक्रिया से हर पिक्सेल नए सिरे से रचता है।',
        simpleExplanation:
          'जैसे कोई मूर्तिकार पत्थर के टुकड़े से फालतू हिस्सा हटाकर मूर्ति उभारता है या धुंधले शीशे को पोंछने पर बाहर का दृश्य साफ़ दिखने लगता है, वैसे ही डिफ्यूज़न मॉडल काम करता है। प्रशिक्षण के दौरान AI करोड़ों साफ़ चित्रों पर धीरे-धीरे टीवी के झिलमिलाते बिंदुओं जैसा शोर (Noise) जोड़ता है और फिर उसे उल्टा हटाना सीखता है। आपका प्रॉम्प्ट मिलते ही वह शोर से शुरू करके कदम-दर-कदम स्पष्ट चित्र बनाता है।',
        topics: [
          {
            topicTitle: '1. शोर जोड़ना और उल्टा साफ़ करना (Denoising)',
            explanation:
              'प्रशिक्षण में चित्र पर सैकड़ों चरणों में शोर जोड़ा जाता है, और न्यूरल नेटवर्क हर चरण में ठीक वही शोर घटाकर साफ़ आकार लौटाने का अभ्यास करता है।',
            example: 'चरण 50 पर केवल बिंदु → चरण 25 पर धुंधली रेखाएं → चरण 0 पर चमकता साफ दृश्य।',
          },
          {
            topicTitle: '2. आपका प्रॉम्प्ट हर रंग और आकार को कैसे निर्देशित करता है?',
            explanation:
              'भाषा मॉडल आपके शब्दों को अर्थपूर्ण संख्याओं में बदलकर हर डीनॉइज़िंग चरण को सही वस्तु, रोशनी और शैली की दिशा देता है।',
            example: '"जल-रंग पेंटिंग" या "सूर्यास्त की सुनहरी रोशनी" जोड़ने से चित्र की बनावट तुरंत बदल जाती है।',
          },
          {
            topicTitle: '3. जनरेटिव कला हर बार बिल्कुल नई क्यों होती है?',
            explanation:
              'चूंकि शुरुआत हर बार ताज़ा यादृच्छिक शोर से होती है, इसलिए मॉडल पुरानी फाइल न दोहराकर हर बार नई पिक्सेल रचना तैयार करता है।',
            example: 'एक ही प्रॉम्प्ट दोबारा चलाने पर थोड़ा अलग कोण और नई सजावट वाला चित्र बनता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: विज्ञान प्रदर्शनी पोस्टर',
            scenario: 'छात्र को परागण समझाने वाला साफ चित्र चाहिए।',
            howItWorks: '"सूरजमुखी के फूल पर मधुमक्खी, शैक्षिक चित्रण" प्रॉम्प्ट से डीनॉइज़िंग मॉडल पंखुड़ियां और परागकण स्पष्ट उकेरता है।',
          },
          {
            title: 'प्रदर्शन 2: अलग शुरुआती शोर का प्रभाव',
            scenario: 'एक ही प्रॉम्प्ट "पहाड़ी नदी और सूर्योदय" को दो अलग रैंडम बीजों के साथ चलाना।',
            howItWorks: 'एक बार नदी बाईं ओर चमकती है, तो दूसरी बार ऊंचे देवदार के पेड़ सामने दिखते हैं।',
          },
        ],
        keyPoints: [
          'डिफ्यूज़न मॉडल इंटरनेट से बने-बनाए फोटो कॉपी नहीं करते।',
          'प्रशिक्षण में शोर जोड़ना और चरणबद्ध तरीके से शोर घटाना सिखाया जाता है।',
          'टेक्स्ट प्रॉम्प्ट हर कदम पर मॉडल को विषय, रंग और शैली का निर्देश देता है।',
          'यादृच्छिक शुरुआत होने से हर बार मौलिक और अद्वितीय चित्र बनता है।',
        ],
        summary:
          'डिफ्यूज़न मॉडल शुद्ध रैंडम शोर से शुरू कर टेक्स्ट प्रॉम्प्ट के मार्गदर्शन में बार-बार शोर घटाते हुए बिल्कुल नए चित्र रचते हैं।',
        revision: {
          quickRecap: 'रैंडम शोर → प्रॉम्प्ट-आधारित डीनॉइज़िंग चक्र → मौलिक स्पष्ट चित्र।',
          glossary: [
            { term: 'डिफ्यूज़न मॉडल', meaning: 'शोर को चरणबद्ध घटाकर नए चित्र बनाने वाला जनरेटिव AI।' },
            { term: 'डीनॉइज़िंग (Denoising)', meaning: 'धुंधला शोर हटाकर स्पष्ट विवरण उभारने की प्रक्रिया।' },
            { term: 'प्रॉम्प्ट (Prompt)', meaning: 'AI को मनचाहा परिणाम समझाने के लिए दिया गया लिखित निर्देश।' },
          ],
          memoryTip: 'धुंधले शीशे को पोंछना याद रखें: बिंदु → हल्की आकृति → एकदम स्पष्ट तस्वीर!',
        },
        practiceActivity: {
          title: 'कागज पर डिफ्यूज़न स्टोरीबोर्ड बनाएं',
          steps: [
            'कागज पर अगल-बगल तीन वर्ग बनाएं।',
            'पहले वर्ग को पेंसिल के घने बिंदुओं (शोर) से भरें।',
            'दूसरे वर्ग में बिंदुओं के बीच हल्की आकृति और तीसरे वर्ग में अपने पसंदीदा प्रॉम्प्ट का साफ़ चित्र बनाएं।',
          ],
          reflectionQuestion: 'स्कूल के प्रोजेक्ट में AI से बने चित्रों के नीचे यह बताना क्यों आवश्यक है कि वे AI द्वारा रचित हैं?',
        },
        visualCaption: 'यादृच्छिक पिक्सेल शोर से टेक्स्ट प्रॉम्प्ट द्वारा निर्देशित स्पष्ट चित्र तक की तीन-चरणीय डिफ्यूज़न प्रक्रिया।',
        visualAccessibilityDescription: 'चित्र जिसमें बिखरे शोर से शुरू होकर U-Net डीनॉइज़िंग द्वारा स्पष्ट पहाड़ी सूर्योदय चित्र बनते दिखाया गया है।',
      },
    },
  },

  'ai-les-14': {
    lessonId: 'ai-les-14',
    classBand: 'Classes 4–10 · Creative Audio AI',
    diagramTitle: 'AI Music Engine: Sound Frequency, MIDI Notes & Harmony Layers',
    visualSteps: [
      { label: 'Step 1 · Rhythm & Scale Input', detail: 'Select musical mood, tempo (BPM), instrument timbre, and ragas or chords.' },
      { label: 'Step 2 · MIDI Sequence Modeling', detail: 'AI predicts note pitch (Hz), duration, velocity, and accompanying chord progression.' },
      { label: 'Step 3 · Waveform Synthesis', detail: 'Digital notes render into warm acoustic sitar, piano, or orchestral waveforms.' },
    ],
    localized: {
      English: {
        title: 'AI in Music and Sound Composition',
        subtitle: 'How computers learn pitch, rhythm, MIDI notes, and harmony to co-create melodies',
        introduction:
          'Close your eyes and picture a peaceful evening flute melody or an exciting cricket match anthem. Every musical piece is built from organized patterns of frequency, rhythm, and timing—making music a wonderful playground for Artificial Intelligence!',
        simpleExplanation:
          'Every musical note has a pitch measured in Hertz (vibrations per second) and a beat timing. Computers read music either as raw sound waveforms or as structured "MIDI" sheets—digital piano rolls showing which note plays, how hard, and for how long. By studying thousands of classical symphonies and folk tunes, AI learns which notes sound joyful, calm, or dramatic together, helping human musicians brainstorm fresh harmonies.',
        topics: [
          {
            topicTitle: '1. Sound Waves, Pitch (Hz) & Tempo',
            explanation:
              'High-pitched sounds vibrate rapidly (higher Hertz) while deep drums vibrate slowly. Tempo sets beats per minute (BPM). AI tracks these numbers mathematically.',
            example: 'Middle C on a keyboard vibrates near 262 Hz, while the C note one octave higher doubles to 523 Hz.',
          },
          {
            topicTitle: '2. MIDI: The Digital Language of Notes',
            explanation:
              'MIDI (Musical Instrument Digital Interface) records notes as clean instructions—pitch, start time, duration, and loudness—making pattern learning efficient for AI.',
            example: 'A 10-second piano tune might take megabytes as WAV audio, yet only a few kilobytes as neat MIDI note numbers.',
          },
          {
            topicTitle: '3. AI as a Studio Co-Creator',
            explanation:
              'Composers use AI to test drum grooves, generate background scores for student short films, or harmonize a melody humming into a mic.',
            example: 'A filmmaker picks "curious science documentary, 95 BPM" and refines the AI chord suggestions on real instruments.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Hum-to-Harmony Helper',
            scenario: 'A student hums a four-bar school song melody without knowing music theory.',
            howItWorks: 'Pitch detection transcribes the hum into MIDI notes, and the AI suggests fitting guitar or harmonium chords underneath.',
          },
          {
            title: 'Demonstration 2: Instrument Style Blending',
            scenario: 'Adapting a simple piano motif for classical sitar and tabla rhythm.',
            howItWorks: 'Audio synthesis models preserve the note melody while applying characteristic string plucks and rhythmic taal accompaniment.',
          },
        ],
        keyPoints: [
          'Sound frequency measured in Hertz (Hz) controls musical pitch.',
          'MIDI files store musical notes cleanly by pitch, timing, and intensity.',
          'AI studies rhythm, scales, and chord transitions across millions of pieces.',
          'Artists collaborate with AI as an instrument for inspiration, while humans add soul and emotion.',
        ],
        summary:
          'Music AI models analyze frequency patterns and MIDI note sequences to compose rhythms, harmonies, and custom soundtracks alongside human creators.',
        revision: {
          quickRecap: 'Frequency (Hz) + Tempo (BPM) → MIDI Pattern Learning → Melodies & Soundtracks.',
          glossary: [
            { term: 'MIDI', meaning: 'Digital protocol encoding musical pitch, timing, and note strength instead of raw audio waves.' },
            { term: 'Frequency (Hertz)', meaning: 'Number of sound wave vibrations per second, determining high or low pitch.' },
            { term: 'Harmony', meaning: 'Combining compatible notes or chords simultaneously to enrich a main melody.' },
          ],
          memoryTip: 'MIDI is like a printed music sheet for computers, whereas MP3/WAV is the recorded concert!',
        },
        practiceActivity: {
          title: 'Clap Rhythm & Frequency Pattern Lab',
          steps: [
            'Create a 4-beat pattern using claps (loud beat) and desk taps (soft beat): Clap-Tap-Tap-Clap.',
            'Write it as a 4-step pattern grid on paper and predict how it sounds twice as fast (double BPM).',
            'Swap your grid with a friend to play like a human MIDI synthesizer!',
          ],
          reflectionQuestion: 'Why does music made with human lived emotion still feel special compared to purely automated tunes?',
        },
        visualCaption: 'Sound wave frequency (Hz), digital MIDI piano-roll blocks, and layered instrument waveform synthesis.',
        visualAccessibilityDescription: 'Diagram displaying a sinusoidal frequency wave labeled in Hertz feeding into staggered colored MIDI note blocks across time, blending into a multi-instrument soundtrack output.',
      },
      Marathi: {
        title: 'संगीत आणि ध्वनी रचनेत AI चा वापर',
        subtitle: 'ध्वनी लहरींची वारंवारता (Hz), ताल आणि MIDI नोट्सवरून नवीन चाल बांधणारे संगणक',
        introduction:
          'डोळे मिटून बासरीची शांत धून किंवा खेळाच्या मैदानावर जोश आणणारा नाद आठवा. प्रत्येक संगीतात स्वरांची उंची, वेग आणि ताल यांचे सुंदर गणितीय नमुने लपलेले असतात—आणि जिथे नमुने असतात, तिथे AI कलावंतांसोबत नवे प्रयोग करू शकतो!',
        simpleExplanation:
          'प्रत्येक स्वराचा वेग प्रति सेकंद कंपनांवर म्हणजेच हर्ट्झ (Hz) मध्ये मोजला जातो. संगणक संगीत दोन प्रकारे वाचतो: थेट ध्वनी लहरी म्हणून किंवा "MIDI" (मिडी) नावाच्या डिजिटल स्वर-नोंदींद्वारे—ज्यामध्ये कोणता स्वर किती वेळ आणि किती जोरात वाजवायचा याची स्पष्ट यादी असते. हजारो राग, लोकसंगीत आणि सिम्फनी अभ्यासून AI संगीतातील गोड जोड्या ओळखतो.',
        topics: [
          {
            topicTitle: '१. ध्वनी लहरी, स्वर-उंची (Hz) आणि लय (Tempo)',
            explanation:
              'बारीक उंच स्वर वेगाने कंप पावतात (जास्त Hz), तर ढोल-तबल्याचे खोल नाद संथ कंप पावतात. प्रति मिनिट ठोके म्हणजे Tempo होय.',
            example: 'पेटीवरील मध्य पट्टीच्या स्वरापेक्षा वरच्या पट्टीचा तोच स्वर दुप्पट वारंवारतेचा असतो.',
          },
          {
            topicTitle: '२. MIDI: संगीताची डिजिटल नोटबुक',
            explanation:
              'MIDI मध्ये प्रत्येक सुराची सुरुवात, लांबी आणि तीव्रता अंकांत जतन केली जाते; त्यामुळे AI ला राग आणि ताल शिकणे खूप सोपे होते.',
            example: 'मोठ्या ऑडिओ फाईलपेक्षा MIDI मध्ये सुरांची रचना फक्त काही केबी जागेत मावते.',
          },
          {
            topicTitle: '३. संगीतकारांचा सर्जनशील सोबती',
            explanation:
              'विद्यार्थ्यांच्या लघुपटासाठी पार्श्वसंगीत बनवताना किंवा नव्या गाण्यासाठी तबल्याचा ताल आणि हार्मोनियमचे स्वर जुळवताना AI मदत करतो.',
            example: 'गुणगुणलेल्या साध्या सुरांना योग्य कॉर्ड्स व वाद्यांची साथ सुचवणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: गुणगुणण्यातून सुरांची रचना',
            scenario: 'शाळेच्या समारंभासाठी विद्यार्थ्याने तोंडाने चार ओळींची चाल गुणगुणली.',
            howItWorks: 'AI ती चाल MIDI नोट्समध्ये बदलतो आणि त्याखाली गिटार किंवा हार्मोनियमची सुसंगत साथ सुचवतो.',
          },
          {
            title: 'प्रात्यक्षिक २: भारतीय वाद्यांचा ध्वनी साज',
            scenario: 'साध्या पियानो सुरांना सतार व तबल्याच्या स्वरूपात ऐकणे.',
            howItWorks: 'ध्वनी संश्लेषण मॉडेल मूळ स्वर कायम ठेवून सतारीच्या तारेचा झंकार व तबल्याचा ठेका जोडते.',
          },
        ],
        keyPoints: [
          'ध्वनीची वारंवारता (Hertz) स्वरांचा तार सप्तक किंवा मंद्र सप्तक ठरवते.',
          'MIDI ही सुरांची पिच, वेग आणि कालावधी नोंदवणारी डिजिटल भाषा आहे.',
          'AI लाखो गाण्यांतील ताल, राग आणि सुरांचे संगती नियम शिकतो.',
          'AI संगीतकारांचा मदतनीस आहे, तर गाण्यात खरी भावना माणूसच ओततो.',
        ],
        summary:
          'संगीत AI ध्वनी वारंवारता आणि MIDI स्वर-क्रमांचा अभ्यास करून नव्या चाली, ताल आणि पार्श्वसंगीत सुचवतो.',
        revision: {
          quickRecap: 'वारंवारता (Hz) + लय → MIDI स्वर नमुने → सुसंगत चाल आणि पार्श्वसंगीत.',
          glossary: [
            { term: 'MIDI', meaning: 'थेट आवाजाऐवजी सुरांचे क्रमांक, वेळ आणि जोर जतन करणारी डिजिटल प्रणाली.' },
            { term: 'वारंवारता (Hz)', meaning: 'एका सेकंदात होणारी ध्वनी कंपनांची संख्या.' },
            { term: 'सुसंगती (Harmony)', meaning: 'मुख्य चालीला खुलवण्यासाठी सोबत वाजणारे पूरक स्वर.' },
          ],
          memoryTip: 'MIDI म्हणजे सुरांचे लिहिलेले गाणे, तर MP3 म्हणजे ध्वनीमुद्रित मैफल!',
        },
        practiceActivity: {
          title: 'टाळ्या आणि तालाचा मिनी पॅटर्न तयार करा',
          steps: [
            'कागदावर ४ ठोक्यांचा तक्ता बनवा: टाळी – बाकावर थाप – थाप – टाळी.',
            'हा तक्ता हळू व नंतर दुप्पट वेगाने वाजवून फरक अनुभवा.',
            'तुमच्या मित्रासोबत दोघे मिळून वेगवेगळ्या चालीची जुगलबंदी करा!',
          ],
          reflectionQuestion: 'AI ने कितीही सुबक चाल तयार केली तरी मानवी गायनातील भावना वेगळी का जाणवते?',
        },
        visualCaption: 'ध्वनी लहरीची वारंवारता (Hz), MIDI पियानो-रोल ब्लॉक आणि मिश्र वाद्य ध्वनी संश्लेषण.',
        visualAccessibilityDescription: 'आकृतीमध्ये हर्ट्झमधील ध्वनी लहर, वेगवेगळ्या स्वरांचे MIDI पट्टे आणि तयार संगीत लहर दाखवली आहे.',
      },
      Hindi: {
        title: 'संगीत और ध्वनि रचना में AI',
        subtitle: 'कंप्यूटर कैसे ध्वनि आवृत्ति, ताल और MIDI सुरों को समझकर मधुर धुनें बनाते हैं',
        introduction:
          'आंखें बंद करके बांसुरी की शांत तान या किसी खेल प्रतियोगिता के जोशीले थीम गीत की कल्पना कीजिए। संगीत में सुरों की ऊँचाई, लय और ताल के सुंदर गणितीय पैटर्न छिपे होते हैं—इसी कारण संगीत रचना AI के लिए एक अद्भुत क्षेत्र बन गया है!',
        simpleExplanation:
          'हर सुर की ऊँचाई प्रति सेकंड कंपन यानी हर्ट्ज़ (Hz) में मापी जाती है और गति को बीट्स प्रति मिनट (BPM) से। कंप्यूटर संगीत को या तो ध्वनि तरंग के रूप में पढ़ता है या फिर "MIDI" (मिडी) नामक डिजिटल शीट के रूप में—जिसमें लिखा होता है कि कौन-सा सुर कब और कितनी देर बजेगा। हजारों शास्त्रीय व आधुनिक धुनों से सीखकर AI संगीतकारों को नई लय और कॉर्ड्स सुझाता है।',
        topics: [
          {
            topicTitle: '1. ध्वनि तरंगें, सुर-ऊँचाई (Hz) और लय',
            explanation:
              'ऊंचे सुर तेज़ी से कंपन करते हैं (अधिक Hz) जबकि ढोल या तबले की गहरी थाप धीमी होती है। AI इन आवृत्तियों और ताल के अंतराल को संख्याओं से समझता है।',
            example: 'मध्यम सा से ऊपर के तार सप्तक का सा ठीक दोगुनी आवृत्ति पर कंपन करता है।',
          },
          {
            topicTitle: '2. MIDI: सुरों की डिजिटल लिपि',
            explanation:
              'MIDI फ़ाइल में कच्चे ऑडियो के बजाय हर सुर की पिच, समय और दबाव का साफ़ निर्देश होता है, जिससे न्यूरल नेटवर्क आसानी से पैटर्न सीखते हैं।',
            example: 'पूरी ऑडियो रिकॉर्डिंग की तुलना में MIDI फ़ाइल बहुत कम मेमोरी में सैकड़ों सुर संजो लेती है।',
          },
          {
            topicTitle: '3. संगीतकारों के रचनात्मक साथी के रूप में AI',
            explanation:
              'निर्माता छात्र परियोजनाओं के लिए बैकग्राउंड स्कोर बनाने, नए ड्रम पैटर्न जांचने या गुनगुनाई धुन में सुर सजाने के लिए AI की मदद लेते हैं।',
            example: 'गुनगुनाई हुई चार पंक्तियों की धुन के नीचे गिटार या हारमोनियम के उपयुक्त सुर जोड़ना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: गुनगुनाहट से पूर्ण धुन',
            scenario: 'एक छात्र ने स्कूल नाटक के लिए सरल धुन गुनगुनाई।',
            howItWorks: 'पिच-पहचान सिस्टम आवाज़ को MIDI नोट्स में बदलता है और AI ताल व संगत वाद्य सुझाता है।',
          },
          {
            title: 'प्रदर्शन 2: वाद्य शैली रूपांतरण',
            scenario: 'साधारण पियानो धुन को सितार और तबले की जुगलबंदी में बदलना।',
            howItWorks: 'साउंड सिंथेसिस मॉडल मूल सुरों को रखते हुए सितार के तार और तबले के बोल जोड़ता है।',
          },
        ],
        keyPoints: [
          'हर्ट्ज़ (Hz) में मापी जाने वाली आवृत्ति ध्वनि की तीक्ष्णता या गहराई तय करती है।',
          'MIDI संगीत के सुर, अवधि और तीव्रता को डिजिटल निर्देश के रूप में सहेजता है।',
          'AI लाखों रचनाओं से राग, लय और सुर संगति के नियम सीखता है।',
          'AI प्रेरणा देने वाला उपकरण है, जबकि असली भावना और संवेदना मानव कलाकार जोड़ता है।',
        ],
        summary:
          'म्यूज़िक AI मॉडल ध्वनि आवृत्ति और MIDI नोट अनुक्रम का विश्लेषण करके ताल, हारमनी और मौलिक धुनें तैयार करने में सहायता करते हैं।',
        revision: {
          quickRecap: 'आवृत्ति (Hz) + लय → MIDI पैटर्न लर्निंग → नई धुन और संगत वाद्य।',
          glossary: [
            { term: 'MIDI', meaning: 'ध्वनि के बजाय सुरों के समय, पिच और जोर को दर्ज करने वाला डिजिटल प्रारूप।' },
            { term: 'आवृत्ति (Hertz)', meaning: 'प्रति सेकंड ध्वनि तरंग के कंपनों की संख्या।' },
            { term: 'हारमनी (Harmony)', meaning: 'मुख्य धुन को समृद्ध बनाने वाले सहायक सुरों का तालमेल।' },
          ],
          memoryTip: 'MIDI को कंप्यूटर की स्वर-लिपि समझें, और MP3/WAV को रिकॉर्ड किया गया संगीत समारोह!',
        },
        practiceActivity: {
          title: 'ताली और मेज़ से अपना लय पैटर्न बनाएं',
          steps: [
            'कागज पर 4 बीट का ग्रिड लिखें: ताली – हल्की थाप – हल्की थाप – ताली।',
            'पहले इसे धीमी गति और फिर दोगुनी गति (तेज़ BPM) पर बजाकर देखें।',
            'अपने सहपाठी के साथ मिलकर मानव सिंथेसाइज़र की तरह अलग ताल मिलाएं!',
          ],
          reflectionQuestion: 'मनुष्य के अपने जीवन अनुभवों से निकला संगीत पूरी तरह स्वचालित धुन से अधिक दिल को क्यों छूता है?',
        },
        visualCaption: 'ध्वनि तरंग आवृत्ति (Hz), डिजिटल MIDI नोट ब्लॉक्स और वाद्य तरंग संश्लेषण।',
        visualAccessibilityDescription: 'चित्र जिसमें हर्ट्ज़ ध्वनि तरंग, समय के साथ MIDI नोट्स के रंगीन खंड और संयुक्त ऑडियो आउटपुट दर्शाया गया है।',
      },
    },
  },

  'ai-les-15': {
    lessonId: 'ai-les-15',
    classBand: 'Classes 4–10 · Practical AI Mastery',
    diagramTitle: 'The 4-Pillar Prompt Formula: Persona · Context · Task · Format',
    visualSteps: [
      { label: 'Step 1 · Persona & Audience', detail: 'Define who the AI acts as and which class level the answer should match.' },
      { label: 'Step 2 · Context & Task', detail: 'Give clear background details and one specific action verb (explain, quiz, outline).' },
      { label: 'Step 3 · Format & Constraints', detail: 'Specify bullets, table, word count, and examples for crisp educational answers.' },
    ],
    localized: {
      English: {
        title: 'Prompt Engineering: Speaking to AI',
        subtitle: 'Structuring clear instructions so AI produces accurate, age-right answers',
        introduction:
          'Have you noticed how asking a vague question like "Tell me about space" gives a long, messy answer—whereas asking specifically gets an amazing reply? Learning how to write crisp instructions for AI is called Prompt Engineering, one of the coolest skills of our century!',
        simpleExplanation:
          'An AI cannot read your mind—it predicts words strictly from the clues inside your prompt. Think of the 4-Pillar Formula: Persona (who should answer, e.g., a friendly science teacher), Context (background + your school class), Task (what to do), and Constraints (length, examples, language). When you fill in all four pillars, generic answers turn into crystal-clear tutoring.',
        topics: [
          {
            topicTitle: '1. Vague Prompts vs. Specific Prompts',
            explanation:
              'A short vague prompt forces the AI to guess your grade level, goal, and style—usually giving overly complex or dull text.',
            example: 'Weak: "Water cycle." Strong: "Act as a Class 6 science teacher. Explain the water cycle in 4 steps with an Indian monsoon example."',
          },
          {
            topicTitle: '2. Using the 4-Pillar Prompt Blueprint',
            explanation:
              'Combining Persona + Context + Task + Format guarantees focused, structured output without extra fluff.',
            example: 'Adding "Put key terms in a 3-row table and end with 2 practice questions" keeps revision notes super tidy.',
          },
          {
            topicTitle: '3. Iteration: Refining Prompts Step by Step',
            explanation:
              'Prompting is a conversation! If the first answer is too hard or missing an example, ask a follow-up prompt to refine it.',
            example: 'Follow-up: "Make that explanation simpler using a cricket ball analogy and limit to 80 words."',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Study Notes Upgrade',
            scenario: 'Preparing quick revision points before a Class 7 science test.',
            howItWorks: 'Prompting with grade level, topic, bullet limit, and "highlight 1 common mistake" produces crisp study flashcards instantly.',
          },
          {
            title: 'Demonstration 2: Few-Shot Example Prompting',
            scenario: 'Asking AI to create new Marathi or English grammar practice items matching a set pattern.',
            howItWorks: 'Showing 2 solved sample questions inside your prompt ("Example 1..., Example 2...") teaches the AI your exact quiz format.',
          },
        ],
        keyPoints: [
          'Prompt Engineering is crafting precise inputs to guide AI models reliably.',
          'Always specify the Persona, Context (student class), Task, and Format Constraints.',
          'Showing 1–2 examples (Few-Shot prompting) improves accuracy dramatically.',
          'Treat prompting as interactive iteration—test, review, and refine.',
        ],
        summary:
          'Prompt Engineering turns messy AI replies into structured learning aids by specifying Persona, Context, Task, and Format constraints clearly.',
        revision: {
          quickRecap: 'P-C-T-F Blueprint = Persona + Context + Task + Format.',
          glossary: [
            { term: 'Prompt Engineering', meaning: 'Designing clear, structured instructions so AI models give reliable, accurate answers.' },
            { term: 'Few-Shot Prompting', meaning: 'Including 1 to 3 solved examples inside your prompt to show the AI the exact style you want.' },
            { term: 'Constraint', meaning: 'A boundary placed on the output, such as word limit, bullet format, or grade difficulty.' },
          ],
          memoryTip: 'Remember P-C-T-F: People (Persona) + Clues (Context) + To-Do (Task) + Frame (Format)!',
        },
        practiceActivity: {
          title: 'Upgrade Three Weak Prompts into Super Prompts',
          steps: [
            'Take three weak prompts: (a) "Fractions", (b) "Shivaji Maharaj", (c) "Grammar verbs".',
            'Rewrite each using all 4 pillars: Persona, your Class level, clear Task, and Output Format.',
            'Compare how much clearer and more useful the rewritten prompts are!',
          ],
          reflectionQuestion: 'If an AI gives a confident but wrong fact because of a prompt, whose responsibility is it to check the textbook?',
        },
        visualCaption: 'Comparison of a vague one-word prompt versus the 4-Pillar P-C-T-F structured prompt blueprint.',
        visualAccessibilityDescription: 'Visual blueprint showing a blurred weak prompt contrasted against four crisp connected pillars labeled Persona, Context, Task, and Format feeding an accurate student-ready study guide.',
      },
      Marathi: {
        title: 'प्रॉम्प्ट इंजिनिअरिंग: AI शी प्रभावी संवाद',
        subtitle: 'योग्य भूमिका, संदर्भ आणि मर्यादा देऊन AI कडून अचूक उत्तरे मिळवण्याची कला',
        introduction:
          'तुम्ही कधी पाहिले आहे का—AI ला फक्त "अंतराळ" विचारले तर खूप लांब व गोंधळलेले उत्तर मिळते, पण नेमका प्रश्न विचारला तर उत्तम उत्तर मिळते? AI ला स्पष्ट, अचूक सूचना लिहिण्याच्या या कौशल्याला "प्रॉम्प्ट इंजिनिअरिंग" (Prompt Engineering) म्हणतात!',
        simpleExplanation:
          'AI आपले मन वाचू शकत नाही; आपण लिहिलेल्या शब्दांवरूनच तो उत्तर ठरवतो. यासाठी ४ सूत्रांचा सोपा आराखडा वापरा: भूमिका (कोण उत्तर देत आहे—उदा. विज्ञान शिक्षक), संदर्भ (तुमची इयत्ता व पार्श्वभूमी), काम (नेमके काय करायचे) आणि रचना-मर्यादा (मुद्दे, उदाहरणे व शब्दमर्यादा). हे चार घटक जोडताच उत्तर खूप सुटसुटीत होते.',
        topics: [
          {
            topicTitle: '१. मोघम प्रश्न विरुद्ध अचूक प्रॉम्प्ट',
            explanation:
              'एक-दोन शब्दांचा मोघम प्रश्न विचारल्यास AI ला तुमची इयत्ता व गरज समजू शकत नाही.',
            example: 'कमकुवत: "जलचक्र." उत्तम: "इयत्ता ६ वीच्या विज्ञान शिक्षकांप्रमाणे भारतीय पावसाळ्याचे उदाहरण देऊन जलचक्र ४ मुद्द्यांत समजावून सांगा."',
          },
          {
            topicTitle: '२. ४-स्तंभी प्रॉम्प्ट रचना (P-C-T-F)',
            explanation:
              'भूमिका + संदर्भ + कार्य + मर्यादा एकत्र केल्याने उत्तर मुद्द्यांवर व अभ्यासाला थेट उपयोगी राहते.',
            example: '"महत्त्वाचे शब्द ३ ओळींच्या तक्त्यात द्या आणि शेवटी सरावाचे २ प्रश्न विचारा" असे जोडणे.',
          },
          {
            topicTitle: '३. सुधारणा व पुढील संवाद (Iteration)',
            explanation:
              'प्रॉम्प्ट लिहिणे म्हणजे संभाषण! पहिले उत्तर अवघड वाटल्यास लगेच सुधारणा सांगून सोपे करून घ्या.',
            example: '"हेच उत्तर क्रिकेटच्या चेंडूचे उदाहरण देऊन ८० शब्दांत सोपे करा."',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: परीक्षेसाठी झटपट उजळणी नोट्स',
            scenario: 'इयत्ता ७ वीच्या विज्ञान चाचणीपूर्वी झटपट मुद्दे काढणे.',
            howItWorks: 'इयत्ता, धडा, ५ मुद्दे आणि "विद्यार्थ्यांची होणारी १ सामान्य चूक सांगा" असा प्रॉम्प्ट उत्तम नोट्स तयार करतो.',
          },
          {
            title: 'प्रात्यक्षिक २: उदाहरणांद्वारे शिकवणे (Few-Shot)',
            scenario: 'मराठी किंवा इंग्रजी व्याकरणाचे नवे प्रश्न बनवून घेणे.',
            howItWorks: 'प्रॉम्प्टमध्ये आधीच २ सोडवलेली उदाहरणे दिल्यास AI अगदी त्याच नमुन्यात नवे प्रश्न तयार करतो.',
          },
        ],
        keyPoints: [
          'प्रॉम्प्ट इंजिनिअरिंग म्हणजे अचूक व स्पष्ट सूचना लिहिण्याचे कौशल्य.',
          'प्रत्येक उत्तम प्रॉम्प्टमध्ये भूमिका, संदर्भ, कार्य आणि रचना हे ४ घटक असतात.',
          '१-२ उदाहरणे दाखवून प्रश्न विचारल्यास उत्तराचा दर्जा खूप सुधारतो.',
          'पहिल्या उत्तरानंतर गरजेनुसार सुधारणा सांगून उत्तर अधिक अचूक करा.',
        ],
        summary:
          'भूमिका, संदर्भ, कार्य आणि रचना-मर्यादा या ४ स्तंभांचा वापर केल्यास AI कडून आपल्या इयत्तेनुसार स्पष्ट आणि अभ्यासपूर्ण उत्तरे मिळतात.',
        revision: {
          quickRecap: '४ स्तंभ: भूमिका + इयत्ता/संदर्भ + काम + रचना मर्यादा = सर्वोत्तम AI उत्तर.',
          glossary: [
            { term: 'प्रॉम्प्ट इंजिनिअरिंग', meaning: 'AI कडून अचूक व उपयोगी उत्तर मिळवण्यासाठी स्पष्ट सूचना रचणे.' },
            { term: 'फ्यू-शॉट प्रॉम्प्टिंग', meaning: 'प्रश्नासोबत १-२ नमुना उदाहरणे देऊन अचूक नमुना समजावणे.' },
            { term: 'मर्यादा (Constraints)', meaning: 'उत्तराची लांबी, भाषा, तक्ता किंवा मुद्दे यासंबंधीचे नियम.' },
          ],
          memoryTip: '४ प्रश्न लक्षात ठेवा: कोण बोलायचे? कोणासाठी? काय करायचे? कसे मांडायचे?',
        },
        practiceActivity: {
          title: '३ मोघम प्रश्नांचे रूपांतर सुपर प्रॉम्प्टमध्ये करा',
          steps: [
            'हे तीन छोटे शब्द घ्या: (अ) "अपूर्णांक", (ब) "छत्रपती शिवाजी महाराज", (क) "क्रियापद".',
            'प्रत्येकासाठी भूमिका, तुमची इयत्ता, स्पष्ट काम आणि उत्तराची रचना ठरवून मोठा प्रॉम्प्ट लिहा.',
            'जुना मोघम प्रश्न आणि नवा प्रॉम्प्ट यांतील स्पष्टतेचा फरक पाहा!',
          ],
          reflectionQuestion: 'प्रॉम्प्ट छान असूनही AI ने चुकीची माहिती दिल्यास शालेय पाठ्यपुस्तकाशी पडताळणी करणे का महत्त्वाचे असते?',
        },
        visualCaption: 'मोघम एक-शब्दी प्रश्नाची तुलना ४-स्तंभी P-C-T-F प्रॉम्प्ट रचनेशी करणारा आराखडा.',
        visualAccessibilityDescription: 'आकृतीमध्ये कमकुवत प्रॉम्प्ट विरुद्ध भूमिका, संदर्भ, कार्य आणि रचना या ४ मजबूत स्तंभांचा आराखडा दाखवला आहे.',
      },
      Hindi: {
        title: 'प्रॉम्प्ट इंजीनियरिंग: AI से संवाद की कला',
        subtitle: 'सही भूमिका, संदर्भ और नियम लिखकर AI से सटीक उत्तर प्राप्त करना',
        introduction:
          'क्या आपने ध्यान दिया है कि AI से सिर्फ "अंतरिक्ष बताओ" पूछने पर लंबा और बिखरा जवाब मिलता है—जबकि स्पष्ट विवरण देने पर कमाल का उत्तर मिलता है? AI के लिए सटीक निर्देश लिखने के इसी कौशल को "प्रॉम्प्ट इंजीनियरिंग" (Prompt Engineering) कहते हैं!',
        simpleExplanation:
          'AI आपका मन नहीं पढ़ सकता—वह केवल आपके शब्दों के संकेतों से उत्तर बनाता है। इसके लिए 4-स्तंभ सूत्र अपनाएं: भूमिका (AI किस रूप में बोले, जैसे विज्ञान शिक्षक), संदर्भ (विषय और आपकी कक्षा), कार्य (क्या करना है) और प्रारूप-नियम (बुलेट्स, शब्द सीमा, भाषा)। ये चारों स्तंभ भरते ही उत्तर बेहद उपयोगी बन जाता है।',
        topics: [
          {
            topicTitle: '1. अस्पष्ट प्रॉम्प्ट बनाम स्पष्ट प्रॉम्प्ट',
            explanation:
              'सिर्फ एक शब्द लिखने से AI को आपकी कक्षा, उद्देश्य और शैली का अंदाज़ा नहीं लग पाता।',
            example: 'कमज़ोर: "जल चक्र।" मजबूत: "कक्षा 6 के विज्ञान शिक्षक की तरह भारतीय मानसून के उदाहरण सहित जल चक्र 4 चरणों में समझाएं।"',
          },
          {
            topicTitle: '2. 4-स्तंभ प्रॉम्प्ट संरचना (P-C-T-F)',
            explanation:
              'भूमिका + संदर्भ + कार्य + प्रारूप जोड़ने से उत्तर फालतू बातों से बचकर सीधे पढ़ाई के काम आता है।',
            example: '"मुख्य शब्द 3 पंक्तियों की तालिका में दें और अंत में 2 अभ्यास प्रश्न पूछें" जोड़ना।',
          },
          {
            topicTitle: '3. क्रमिक सुधार (Iteration)',
            explanation:
              'प्रॉम्प्ट लिखना एक संवाद है! यदि पहला उत्तर कठिन लगे, तो अगला संदेश लिखकर उसे सरल बनवाएं।',
            example: '"इसे क्रिकेट की गेंद का उदाहरण देकर 80 शब्दों में और सरल बनाएं।"',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: परीक्षा दोहराव नोट्स बनाना',
            scenario: 'कक्षा 7 की विज्ञान परीक्षा से पहले झटपट रिवीजन नोट्स तैयार करना।',
            howItWorks: 'कक्षा, अध्याय, 5 बिंदुओं की सीमा और "एक आम गलती भी बताएं" लिखने से शानदार फ्लैशकार्ड तैयार होते हैं।',
          },
          {
            title: 'प्रदर्शन 2: उदाहरण दिखाकर सिखाना (Few-Shot)',
            scenario: 'अंग्रेजी या हिंदी व्याकरण के नए अभ्यास प्रश्न तैयार करवाना।',
            howItWorks: 'प्रॉम्प्ट में 2 हल किए उदाहरण दिखा देने से AI बिल्कुल उसी पैटर्न में नए प्रश्न रचता है।',
          },
        ],
        keyPoints: [
          'प्रॉम्प्ट इंजीनियरिंग AI मॉडल से विश्वसनीय उत्तर लेने हेतु स्पष्ट निर्देश लिखने की कला है।',
          'हमेशा भूमिका (Persona), संदर्भ (Context), कार्य (Task) और प्रारूप (Format) तय करें।',
          '1–2 उदाहरण (Few-Shot) जोड़ने से उत्तर की सटीकता बहुत बढ़ जाती है।',
          'जरूरत के अनुसार फॉलो-अप निर्देश देकर उत्तर को बेहतर बनाएं।',
        ],
        summary:
          'भूमिका, संदर्भ, कार्य और प्रारूप के 4 स्तंभों से प्रॉम्प्ट इंजीनियरिंग सामान्य उत्तरों को सटीक अध्ययन सामग्री में बदल देती है।',
        revision: {
          quickRecap: 'P-C-T-F सूत्र = भूमिका + संदर्भ (कक्षा) + कार्य + प्रारूप नियम।',
          glossary: [
            { term: 'प्रॉम्प्ट इंजीनियरिंग', meaning: 'AI को स्पष्ट व प्रभावी निर्देश देने की तकनीक।' },
            { term: 'फ्यू-शॉट प्रॉम्प्टिंग', meaning: 'प्रॉम्प्ट में 1–3 उदाहरण दिखाकर इच्छित शैली समझाना।' },
            { term: 'नियम/सीमा (Constraints)', meaning: 'शब्द संख्या, तालिका या स्तर जैसी निर्धारित शर्तें।' },
          ],
          memoryTip: '4 सवाल याद रखें: कौन बोले? किस कक्षा के लिए? क्या करे? किस रूप में दिखाए?',
        },
        practiceActivity: {
          title: 'तीन साधारण शब्दों को सुपर प्रॉम्प्ट में बदलें',
          steps: [
            'तीन कमजोर प्रॉम्प्ट लें: (क) "भिन्न (Fractions)", (ख) "सौर मंडल", (ग) "संज्ञा और क्रिया"।',
            'हर एक के लिए भूमिका, अपनी कक्षा, स्पष्ट कार्य और प्रारूप जोड़कर पूरा प्रॉम्प्ट लिखें।',
            'दोनों की तुलना करें और देखें कि नया प्रॉम्प्ट कितना स्पष्ट है!',
          ],
          reflectionQuestion: 'अच्छे प्रॉम्प्ट के बावजूद यदि AI कोई गलत तथ्य बता दे, तो पाठ्यपुस्तक से जांचना क्यों आवश्यक है?',
        },
        visualCaption: 'कमज़ोर एक-शब्द प्रॉम्प्ट बनाम 4-स्तंभी P-C-T-F प्रॉम्प्ट खाका।',
        visualAccessibilityDescription: 'चित्र जिसमें अस्पष्ट प्रॉम्प्ट की तुलना भूमिका, संदर्भ, कार्य और प्रारूप के चार मजबूत स्तंभों से की गई है।',
      },
    },
  },

  'ai-les-16': {
    lessonId: 'ai-les-16',
    classBand: 'Classes 4–10 · Robotics Core',
    diagramTitle: 'Closed-Loop Robot Anatomy: Sensors → Controller Brain → Actuators',
    visualSteps: [
      { label: 'Step 1 · Sensors Perceive', detail: 'Ultrasonic eyes, touch pads, and gyroscopes convert physical signals into numbers.' },
      { label: 'Step 2 · Controller Decides', detail: 'Microcontroller executes AI/logic loops to choose exact motor force and angle.' },
      { label: 'Step 3 · Actuators Move', detail: 'Motors, wheels, and grippers act on the world, triggering fresh sensor feedback.' },
    ],
    localized: {
      English: {
        title: 'Anatomy of a Robot: Sensors, Controllers & Actuators',
        subtitle: 'How physical machines sense surroundings, compute decisions, and act safely',
        introduction:
          'How can a robot pick up a delicate bird egg without crushing it, yet lift a heavy car door in a factory? Every robot—from a small classroom rover to a hospital helper—operates through one continuous loop connecting Sensors, a Controller brain, and Actuators!',
        simpleExplanation:
          'Compare a robot to your own body when catching a falling cricket ball. Your eyes see the ball moving (Sensors), your brain calculates where to place your hands (Controller), and your arm muscles move your palm into position (Actuators). In robotics, feedback cycles hundreds of times per second so movements stay smooth and accurate.',
        topics: [
          {
            topicTitle: '1. Sensors: The Electronic Eyes, Ears, and Touch',
            explanation:
              'Sensors measure distance (ultrasonic sound echoes, infrared), balance (gyroscopes), light, and finger grip force, converting physics into electrical signals.',
            example: 'An ultrasonic sensor measures how long sound waves bounce back from a wall—just like a bat navigating in darkness.',
          },
          {
            topicTitle: '2. Controller: The Decision-Making Computer Brain',
            explanation:
              'Chips such as microcontrollers or mini AI processors read live sensor numbers, run control logic, and send voltage commands to each joint.',
            example: 'If distance < 15 cm, the controller stops forward wheels and triggers a 90-degree right turn.',
          },
          {
            topicTitle: '3. Actuators & Feedback Loops: Muscles in Motion',
            explanation:
              'Actuators (electric motors, servo joints, pneumatic pistons) turn electrical energy into physical pushing, spinning, or gripping.',
            example: 'Force sensors in a robot hand report pressure back every millisecond so an egg stays gently cushioned without cracking.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Classroom Line-Following Bot',
            scenario: 'A compact robot following a black tape track across a white classroom floor.',
            howItWorks: 'Infrared sensors beneath the chassis check dark vs. bright reflection; the controller adjusts left and right wheel speeds instantly.',
          },
          {
            title: 'Demonstration 2: Egg-Gripper Safety Control',
            scenario: 'A robotic claw transferring raw eggs onto a tray.',
            howItWorks: 'Soft pressure sensors on the fingers stream feedback continuously, halting motor tightening the moment gentle grip is achieved.',
          },
        ],
        keyPoints: [
          'Robots integrate three pillars: Sensors (Input), Controller (Compute), and Actuators (Output).',
          'Ultrasonic, infrared, camera, touch, and gyroscope sensors measure physical reality.',
          'Actuators convert electricity into mechanical torque, wheel spin, or precision gripping.',
          'Continuous closed-loop feedback keeps robotic actions safe and responsive.',
        ],
        summary:
          'Robots perceive their world using Sensors, decide actions inside a Controller brain, and move physically through Actuators in rapid feedback loops.',
        revision: {
          quickRecap: 'Sense (Sensors) → Think (Controller) → Act (Actuators) → Repeat!',
          glossary: [
            { term: 'Sensor', meaning: 'Hardware that detects light, distance, temperature, sound, or touch pressure.' },
            { term: 'Microcontroller', meaning: 'Compact onboard computer executing control code and sensor math.' },
            { term: 'Actuator', meaning: 'Motor or mechanical piston converting electricity into physical motion.' },
          ],
          memoryTip: 'Eyes = Sensors | Brain = Controller | Muscles = Actuators!',
        },
        practiceActivity: {
          title: 'Map the Robot Loop on Human Tasks',
          steps: [
            'Stand up and reach slowly to pick up a full paper cup of water.',
            'Notice three stages: which "sensors" in your eyes/fingers check weight and slip, how your brain adjusts, and which "actuators" move.',
            'Draw the Sense → Think → Act circle diagram in your notebook with labels.',
          ],
          reflectionQuestion: 'What could go wrong if a warehouse robot had strong actuators and a fast controller, but broken distance sensors?',
        },
        visualCaption: 'Closed-loop Sense-Think-Act robotic anatomy linking ultrasonic/touch sensors, microcontroller, and servo actuators.',
        visualAccessibilityDescription: 'Circular system diagram showing Sensors feeding measurements into a Controller microchip, commanding robotic arm and wheel Actuators, with feedback arrows returning to Sensors.',
      },
      Marathi: {
        title: 'रोबोटची शरीररचना: सेन्सर्स, कंट्रोलर आणि अॅक्चुएटर्स',
        subtitle: 'भौतिक यंत्रे परिसर कसा ओळखतात, विचार कसा करतात आणि अचूक हालचाल कशी करतात',
        introduction:
          'एक रोबोट नाजूक अंडे न फोडता अलवार उचलू शकतो आणि कारखान्यात गाडीचा जड दरवाजाही लावू शकतो—हे कसे शक्य होते? शाळेतील छोट्या रोव्हरपासून रुग्णालयातील सहाय्यकापर्यंत प्रत्येक रोबोट सेन्सर्स, कंट्रोलर मेंदू आणि अॅक्चुएटर्स या तीन भागांच्या अखंड चक्रावर चालतो!',
        simpleExplanation:
          'येणारा चेंडू झेलताना तुमचे शरीर कसे काम करते ते पाहा: तुमचे डोळे चेंडूचा वेग पाहतात (Sensors), मेंदू हात कुठे न्यायचा ते ठरवतो (Controller) आणि हाताचे स्नायू लगेच हालचाल करतात (Actuators). रोबोटमध्ये हे चक्र सेकंदात शेकडो वेळा फिरून अचूक नियंत्रण ठेवते.',
        topics: [
          {
            topicTitle: '१. सेन्सर्स (Sensors): रोबोटचे डोळे, कान आणि स्पर्शज्ञान',
            explanation:
              'अल्ट्रासॉनिक अंतर मापक, इन्फ्रारेड डोळे, जायरोस्कोप आणि दाब ओळखणाऱ्या पट्ट्या बाहेरची माहिती विद्युत संकेतांत बदलतात.',
            example: 'वटवाघळाप्रमाणे अल्ट्रासॉनिक सेन्सर ध्वनी लहरी पाठवून समोरील भिंतीचे अंतर मोजतो.',
          },
          {
            topicTitle: '२. कंट्रोलर (Controller): संगणकीय मेंदू',
            explanation:
              'मायक्रोकंट्रोलर किंवा मिनी AI चिप सेन्सर्सची आकडेवारी वाचून पुढे जायचे, थांबायचे की वळायचे याचा निर्णय घेते.',
            example: 'समोरील अंतर १५ सेंमीपेक्षा कमी झाल्यास चाके थांबवून उजवीकडे वळण्याचा आदेश देणे.',
          },
          {
            topicTitle: '३. अॅक्चुएटर्स (Actuators): हालचाल घडवणारे स्नायू',
            explanation:
              'इलेक्ट्रिक मोटर्स, सर्वो सांधे आणि पिस्टन विजेचे रूपांतर यांत्रिक फिरणे, ढकलणे किंवा पकडणे यात करतात.',
            example: 'बोटांवरील दाब सेन्सर दर मिलीसेकंदाला संदेश पाठवतो, त्यामुळे अंड्याला धक्का न लागता पकड घट्ट होते.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: काळ्या रेषेवर चालणारा रोबोट',
            scenario: 'पांढऱ्या फरशीवरील काळ्या पट्टीवरून पुढे जाणारा शालेय रोबोट.',
            howItWorks: 'खालील इन्फ्रारेड सेन्सर काळा व पांढरा प्रकाश ओळखतात आणि कंट्रोलर दोन्ही चाकांचा वेग संतुलित करतो.',
          },
          {
            title: 'प्रात्यक्षिक २: अंडे उचलणारा यांत्रिक हात',
            scenario: 'नाजूक अंडी न फोडता ट्रेवर ठेवणे.',
            howItWorks: 'स्पर्श दाब सेन्सर ठराविक दाब जाणवताच मोटर थांबवतो.',
          },
        ],
        keyPoints: [
          'रोबोटची तीन मुख्य अंगे: सेन्सर्स (माहिती), कंट्रोलर (निर्णय) आणि अॅक्चुएटर्स (कृती).',
          'अल्ट्रासॉनिक, कॅमेरा, स्पर्श व जायरोस्कोप सेन्सर्स भोवताल मोजतात.',
          'अॅक्चुएटर्स विजेतून यांत्रिक हालचाल घडवतात.',
          'फीडबॅक चक्रामुळे रोबोटची हालचाल सुरक्षित व अचूक राहते.',
        ],
        summary:
          'सेन्सर्सद्वारे माहिती मिळवून, कंट्रोलरमध्ये निर्णय घेऊन आणि अॅक्चुएटर्सनी कृती करून रोबोट आपल्या परिसराशी सुरक्षित संवाद साधतो.',
        revision: {
          quickRecap: 'ओळखा (Sensors) → ठरवा (Controller) → कृती करा (Actuators) → पुन्हा तपासा!',
          glossary: [
            { term: 'सेन्सर (Sensor)', meaning: 'प्रकाश, अंतर, तापमान किंवा दाब मोजणारे उपकरण.' },
            { term: 'मायक्रोकंट्रोलर', meaning: 'सेन्सरची माहिती वाचून मोटर्सना आदेश देणारा छोटा संगणकीय मेंदू.' },
            { term: 'अॅक्चुएटर (Actuator)', meaning: 'विजेतून चाके, हात किंवा सांधे हलवणारी मोटर.' },
          ],
          memoryTip: 'डोळे = सेन्सर्स | मेंदू = कंट्रोलर | स्नायू = अॅक्चुएटर्स!',
        },
        practiceActivity: {
          title: 'पाण्याचा पेला उचलतानाचे मानवी रोबोट चक्र लिहा',
          steps: [
            'कागदाचा किंवा पाण्याचा भरलेला पेला हळूच हातात उचला.',
            'तुमचे कोणते अवयव "सेन्सर", "कंट्रोलर" आणि "अॅक्चुएटर" म्हणून काम करत आहेत ते वहीत लिहा.',
            'Sense → Think → Act हे वर्तुळ रंगीत पेनाने काढा.',
          ],
          reflectionQuestion: 'जर रोबोटच्या मोटर्स खूप मजबूत असतील पण सेन्सर्स तुटलेले असतील, तर कोणता धोका निर्माण होईल?',
        },
        visualCaption: 'अल्ट्रासॉनिक/स्पर्श सेन्सर्स, मायक्रोकंट्रोलर आणि सर्वो अॅक्चुएटर्स जोडणारे रोबोट फीडबॅक चक्र.',
        visualAccessibilityDescription: 'वर्तुळाकार आकृतीमध्ये सेन्सर्सपासून कंट्रोलरकडे व तिथून अॅक्चुएटर्सकडे जाणारे नियंत्रण चक्र दाखवले आहे.',
      },
      Hindi: {
        title: 'रोबोट की बनावट: सेंसर्स, कंट्रोलर और एक्चुएटर्स',
        subtitle: 'भौतिक मशीनें कैसे आसपास महसूस करती हैं, निर्णय लेती हैं और सटीक गति करती हैं',
        introduction:
          'एक रोबोट कच्चे अंडे को बिना तोड़े कोमलता से कैसे उठा सकता है, जबकि कारखाने में वही भारी कार का दरवाज़ा भी जोड़ता है? कक्षा के छोटे रोवर से लेकर अस्पताल सहायक तक, हर रोबोट सेंसर्स, कंट्रोलर दिमाग और एक्चुएटर्स के एक निरंतर चक्र पर काम करता है!',
        simpleExplanation:
          'क्रिकेट की गेंद लपकते समय अपने शरीर को देखें: आंखें गेंद देखती हैं (Sensors), दिमाग तय करता है कि हाथ कहां ले जाना है (Controller), और बांह की मांसपेशियां हाथ हिलाती हैं (Actuators)। रोबोट में यह फीडबैक चक्र एक सेकंड में सैकड़ों बार चलता है ताकि गति सुरक्षित और सटीक रहे।',
        topics: [
          {
            topicTitle: '1. सेंसर्स (Sensors): इलेक्ट्रॉनिक आंख, कान और स्पर्श',
            explanation:
              'अल्ट्रासोनिक दूरी मापक, इन्फ्रारेड, कैमरा, जायरोस्कोप और दबाव पैड भौतिक दुनिया को विद्युत संकेतों में बदलते हैं।',
            example: 'अल्ट्रासोनिक सेंसर चमगादड़ की तरह ध्वनि तरंगें भेजकर दीवार से दूरी मापता है।',
          },
          {
            topicTitle: '2. कंट्रोलर (Controller): निर्णय लेने वाला कंप्यूटर दिमाग',
            explanation:
              'माइक्रोकंट्रोलर या छोटा AI प्रोसेसर सेंसर्स के आंकड़े पढ़कर कोड चलाता है और पहियों या जोड़ों को आदेश देता है।',
            example: 'दूरी 15 सेमी से कम दिखने पर कंट्रोलर मोटर रोककर दाएं मुड़ने का संकेत देता है।',
          },
          {
            topicTitle: '3. एक्चुएटर्स (Actuators): गति देने वाली मांसपेशियां',
            explanation:
              'इलेक्ट्रिक मोटर्स, सर्वो जॉइंट्स और पिस्टन बिजली को घूर्णन, धक्के या पकड़ की यांत्रिक गति में बदलते हैं।',
            example: 'रोबोट उंगलियों के दबाव सेंसर मिलीसेकंड में खबर देते हैं ताकि अंडा टूटने से पहले पकड़ रुक जाए।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: काली रेखा पर चलने वाला रोबोट',
            scenario: 'सफेद फर्श पर बनी काली पट्टी के सहारे दौड़ता स्कूल रोबोट।',
            howItWorks: 'नीचे लगे इन्फ्रारेड सेंसर काली बनाम सफेद सतह पढ़ते हैं और कंट्रोलर बाएं-दाएं पहियों की रफ्तार संतुलित करता है।',
          },
          {
            title: 'प्रदर्शन 2: कोमल अंडा-ग्रिपर नियंत्रण',
            scenario: 'बिना दरार आए अंडों को ट्रे में रखना।',
            howItWorks: 'स्पर्श दबाव सेंसर लगातार फीडबैक भेजकर पर्याप्त स्पर्श होते ही मोटर कसना बंद कर देते हैं।',
          },
        ],
        keyPoints: [
          'हर रोबोट में तीन स्तंभ होते हैं: सेंसर्स (इनपुट), कंट्रोलर (गणना) और एक्चुएटर्स (गति)।',
          'अल्ट्रासोनिक, कैमरा, स्पर्श और जायरोस्कोप सेंसर्स वास्तविक दुनिया मापते हैं।',
          'एक्चुएटर्स बिजली को मोटर घुमाव या पकड़ की यांत्रिक शक्ति में बदलते हैं।',
          'लगातार फीडबैक लूप रोबोट की गति को सुरक्षित व सटीक बनाता है।',
        ],
        summary:
          'रोबोट सेंसर्स से दुनिया महसूस करते हैं, कंट्रोलर दिमाग में निर्णय लेते हैं और एक्चुएटर्स से तेज़ फीडबैक चक्र में गति करते हैं।',
        revision: {
          quickRecap: 'महसूस करें (Sensors) → सोचें (Controller) → गति करें (Actuators) → दोहराएं!',
          glossary: [
            { term: 'सेंसर (Sensor)', meaning: 'प्रकाश, दूरी, तापमान या दबाव मापने वाला उपकरण।' },
            { term: 'माइक्रोकंट्रोलर', meaning: 'सेंसर डेटा पढ़कर मोटर्स को आदेश देने वाला छोटा कंप्यूटर दिमाग।' },
            { term: 'एक्चुएटर (Actuator)', meaning: 'बिजली को भौतिक गति या बल में बदलने वाली मोटर।' },
          ],
          memoryTip: 'आंखें = सेंसर्स | दिमाग = कंट्रोलर | मांसपेशियां = एक्चुएटर्स!',
        },
        practiceActivity: {
          title: 'गिलास उठाने की प्रक्रिया का रोबोट आरेख बनाएं',
          steps: [
            'मेज़ पर रखा पानी का गिलास धीरे से उठाएं।',
            'पहचानें कि आंखें-उंगलियां (सेंसर), मस्तिष्क (कंट्रोलर) और बांह (एक्चुएटर) कैसे साथ काम करते हैं।',
            'कॉपी में Sense → Think → Act का तीर-चक्र बनाएं।',
          ],
          reflectionQuestion: 'यदि किसी गोदाम रोबोट की मोटरें बहुत शक्तिशाली हों पर दूरी सेंसर खराब हो जाएं, तो क्या जोखिम होगा?',
        },
        visualCaption: 'सेंसर, माइक्रोकंट्रोलर और सर्वो एक्चुएटर के बीच बंद-चक्र (Closed-Loop) रोबोट संरचना।',
        visualAccessibilityDescription: 'चित्र जिसमें सेंसर्स से कंट्रोलर और फिर एक्चुएटर्स तक जाने वाला फीडबैक चक्र दर्शाया गया है।',
      },
    },
  },

  'ai-les-17': {
    lessonId: 'ai-les-17',
    classBand: 'Classes 4–10 · Space Autonomy',
    diagramTitle: 'Space Rover AutoNav: Handling Signal Delay Across Millions of Kilometers',
    visualSteps: [
      { label: 'Step 1 · High-Latency Gap', detail: 'Radio commands take up to 20 minutes one way to Mars—live joystick control fails.' },
      { label: 'Step 2 · Stereo Hazard Map', detail: 'Dual hazard cameras scan rocks, craters, and soft sand slips ahead.' },
      { label: 'Step 3 · Autonomous Detour', detail: 'Onboard AutoNav calculates a safe solar-powered arc around hazards solo.' },
    ],
    localized: {
      English: {
        title: 'Robots in Space: Mars Rovers and Chandrayaan',
        subtitle: 'Why interplanetary rovers must think independently across millions of kilometers',
        introduction:
          'When you steer a toy RC car in your living room, it turns the instant you push the joystick. Now imagine driving a rover across the Moon or Mars! Radio waves traveling at light speed take seconds to reach the Moon and up to 20 minutes one way to reach Mars—so how do rovers avoid falling into deep craters?',
        simpleExplanation:
          'Because Earth operators cannot press the brake in time over millions of kilometers, space rovers like India’s Chandrayaan Pragyan rover and NASA’s Perseverance carry onboard autonomous navigation AI ("AutoNav"). The rover uses stereo navigation cameras to build a 3D map of boulders and steep slopes, picks a collision-free route on its own, and rolls safely across alien terrain.',
        topics: [
          {
            topicTitle: '1. The Speed-of-Light Delay Problem',
            explanation:
              'Even at 300,000 kilometers per second, signals to Mars take 4 to 22 minutes one way. Waiting 40 minutes for a round-trip warning would send a rover straight into a pit.',
            example: 'On the Moon (~384,000 km away), round-trip signal delay is about 2.5 seconds; on Mars, it can exceed 40 minutes.',
          },
          {
            topicTitle: '2. Chandrayaan-3 Pragyan & Lunar Exploration',
            explanation:
              'ISRO’s 6-wheeled solar-powered Pragyan rover rolled off the Vikram lander near the lunar south pole in 2023, using stereo NavCams to steer around small craters while testing soil minerals.',
            example: 'Pragyan autonomously spotted a 4-meter crater ahead, halted safely, and reprogrammed its path by 3 meters.',
          },
          {
            topicTitle: '3. Onboard AutoNav: Mapping Rocks & Sand Traps',
            explanation:
              'Autonomous rovers score candidate paths ahead for wheel slip, tilt angle, and sharp rocks before moving even a few centimeters.',
            example: 'NASA’s Perseverance processes stereo terrain frames while driving so it covers long rocky plains smoothly.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Crater Avoidance on the Moon',
            scenario: 'Pragyan encounters a shadowy lunar crater directly across its planned track.',
            howItWorks: 'Stereo navigation cameras measure depth; path-planning software backs up, pivots safely, and records a new hazard-free route.',
          },
          {
            title: 'Demonstration 2: Time-Delayed Driving Simulation',
            scenario: 'One student steers another blindfolded partner using 10-second delayed voice instructions.',
            howItWorks: 'Delayed commands almost guarantee bumping into chairs—proving immediately why rovers need onboard local intelligence!',
          },
        ],
        keyPoints: [
          'Vast planetary distances cause radio communication delays of seconds to over 20 minutes.',
          'Live remote-control joysticks cannot prevent accidents across interplanetary distances.',
          'India’s Chandrayaan-3 Pragyan rover and Mars rovers use stereo cameras and AutoNav AI.',
          'Onboard computers detect rocks, tilt hazards, and craters to steer safely solo.',
        ],
        summary:
          'Because space signal delays make live remote driving impossible, lunar and Martian rovers rely on stereo vision and onboard AutoNav algorithms to avoid hazards autonomously.',
        revision: {
          quickRecap: 'Long Radio Lag → Stereo Hazard Vision → Onboard AutoNav Safe Route.',
          glossary: [
            { term: 'AutoNav', meaning: 'Autonomous navigation software enabling rovers to evaluate terrain and steer without live human joysticks.' },
            { term: 'Pragyan Rover', meaning: 'India’s 6-wheeled Chandrayaan-3 lunar rover that explored the Moon’s south polar region.' },
            { term: 'Signal Latency', meaning: 'Time taken for radio data traveling at light speed to cross space between Earth and a spacecraft.' },
          ],
          memoryTip: '20-minute lag to Mars = Think locally onboard, don’t wait for Earth!',
        },
        practiceActivity: {
          title: 'Try the 5-Second Space Delay Challenge',
          steps: [
            'Place two soft pillows as "craters" on your living room floor.',
            'Ask a sibling to walk slowly from start to finish while waiting 5 full seconds before following each direction you call out.',
            'Write down why onboard eyes (autonomous AI) are far safer than waiting for delayed commands!',
          ],
          reflectionQuestion: 'Besides avoiding craters, what scientific tasks does a space rover still coordinate with scientists back on Earth?',
        },
        visualCaption: 'Planetary rover using stereo navigation cameras and AutoNav to map boulders and bypass a deep crater autonomously.',
        visualAccessibilityDescription: 'Diagram showing Earth ground control sending delayed radio waves across deep space while an autonomous planetary rover scans a crater ahead with stereo laser beams and plans a curved safe detour.',
      },
      Marathi: {
        title: 'अंतराळातील रोबोट्स: मंगळ रोव्हर्स आणि चंद्रयान',
        subtitle: 'लाखो किलोमीटर दूर रेडिओ विलंबातही स्वतःचा सुरक्षित मार्ग शोधणारे अंतराळ रोव्हर्स',
        introduction:
          'घरात रिमोट कार चालवताना तुम्ही बटण दाबताच ती लगेच वळते. पण विचार करा—तुम्ही चंद्रावर किंवा मंगळावर रोव्हर चालवत असाल तर? प्रकाशाच्या वेगाने जाणारा रेडिओ सिग्नल मंगळावर पोहोचायला सुमारे २० मिनिटे लागतात! इतक्या लांबून जॉयस्टिकने चालवलेला रोव्हर तर खड्ड्यात पडेल; मग ते स्वतःचा बचाव कसे करतात?',
        simpleExplanation:
          'पृथ्वीवरून तात्काळ ब्रेक लावणे शक्य नसल्याने भारताचा चंद्रयान-३ मधील "प्रज्ञान" रोव्हर आणि नासाचे मंगळ रोव्हर्स यांच्यात "ऑटोनॅव्ह" (AutoNav) नावाची स्वायत्त संगणक प्रणाली असते. रोव्हर आपल्या दोन्ही कॅमेऱ्यांनी पुढील खडक, वाळू आणि खड्ड्यांचा त्रिमितीय नकाशा बनवतो आणि स्वतःहून सुरक्षित वळण घेतो.',
        topics: [
          {
            topicTitle: '१. रेडिओ सिग्नल विलंबाचे (Latency) आव्हान',
            explanation:
              'प्रकाशाचा वेग ३ लाख किमी/सेकंद असूनही मंगळावर संदेश जायला ४ ते २२ मिनिटे लागतात. उत्तर येईपर्यंत ४० मिनिटे वाट पाहिली तर अपघात नक्कीच होतो.',
            example: 'चंद्रावर संदेश येण्या-जाण्यात अडीच सेकंद, तर मंगळावर तब्बल ४० मिनिटांपर्यंत उशीर होऊ शकतो.',
          },
          {
            topicTitle: '२. भारताचा चंद्रयान-३ प्रज्ञान रोव्हर',
            explanation:
              '२०२३ मध्ये इस्रोच्या विक्रम लँडरमधून बाहेर पडलेल्या ६ चाकी सौरऊर्जा प्रज्ञान रोव्हरने चंद्राच्या दक्षिण ध्रुवाजवळ नॅव्हिगेशन कॅमेऱ्यांच्या मदतीने खड्डे टाळत मातीची तपासणी केली.',
            example: 'वाटेत ४ मीटर रुंदीचा खड्डा दिसताच प्रज्ञान स्वतः थांबला आणि ३ मीटर सुरक्षित वळण घेतले.',
          },
          {
            topicTitle: '३. ऑनबोर्ड ऑटोनॅव्ह (AutoNav): खडक व उतार तपासणी',
            explanation:
              'पुढे सरकण्यापूर्वी रोव्हर संभाव्य मार्गांची तपासणी करतो—चाक घसरेल का, उतार धोकादायक आहे का हे मोजूनच पाऊल टाकतो.',
            example: 'मंगळावरील खडकाळ पठारावर मानवी सूचनांशिवाय सुरक्षित मार्ग पार करणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: चंद्रावरील खड्डा टाळणे',
            scenario: 'प्रज्ञान रोव्हरच्या मार्गात अचानक खोल सावली असलेला खड्डा आला.',
            howItWorks: 'दोन कॅमेऱ्यांनी खोली मोजली; सॉफ्टवेअरने मागे येऊन सुरक्षित बाजूने नवा मार्ग आखला.',
          },
          {
            title: 'प्रात्यक्षिक २: विलंबित आदेशांचा प्रयोग',
            scenario: 'मित्राला ५ सेकंद उशिरा सूचना देऊन खोलीतून चालायला सांगणे.',
            howItWorks: 'उशिरा दिलेल्या सूचनांमुळे खुर्चीला धक्का लागतो—यावरून रोव्हरमध्ये स्थानिक बुद्धिमत्ता का हवी ते कळते.',
          },
        ],
        keyPoints: [
          'अंतराळातील प्रचंड अंतरामुळे रेडिओ संदेश पोहोचण्यास सेकंदांपासून २० मिनिटे उशीर होतो.',
          'थेट रिमोट जॉयस्टिकने मंगळावरील रोव्हर सुरक्षित चालवता येत नाही.',
          'चंद्रयान-३ चा प्रज्ञान रोव्हर आणि मंगळ रोव्हर्स स्टीरिओ कॅमेरे व AutoNav वापरतात.',
          'रोव्हरच्या आतील संगणक स्वतः खडक व खड्डे टाळून मार्ग काढतो.',
        ],
        summary:
          'सिग्नल विलंबाच्या मर्यादेमुळे अंतराळ रोव्हर्स स्टीरिओ कॅमेरे आणि ऑनबोर्ड AutoNav अल्गोरिदम वापरून खड्डे व खडक स्वतः टाळतात.',
        revision: {
          quickRecap: 'रेडिओ सिग्नल विलंब → स्टीरिओ ३डी दृष्टी → AutoNav सुरक्षित वळण.',
          glossary: [
            { term: 'AutoNav', meaning: 'पृथ्वीवरील रिमोटशिवाय स्वतः मार्ग शोधणारी रोव्हर प्रणाली.' },
            { term: 'प्रज्ञान रोव्हर', meaning: 'चंद्राच्या दक्षिण ध्रुवाचा अभ्यास करणारा भारताचा ६ चाकी चंद्रयान-३ रोव्हर.' },
            { term: 'सिग्नल विलंब (Latency)', meaning: 'पृथ्वीवरून अंतराळयानापर्यंत संदेश पोहोचायला लागणारा वेळ.' },
          ],
          memoryTip: 'मंगळावर २० मिनिटांचा विलंब—म्हणून रोव्हरचे स्वतःचे डोळे आणि मेंदू त्याच्या सोबतच असतात!',
        },
        practiceActivity: {
          title: '५-सेकंद सिग्नल विलंब खेळ खेळा',
          steps: [
            'जमिनीवर दोन मऊ उश्या ठेवून त्यांचे "चंद्राचे खड्डे" बनवा.',
            'तुमच्या भावाला किंवा मित्राला तुम्ही दिलेली सूचना ५ सेकंद थांबून पाळायला सांगा.',
            'थेट स्वतःचे डोळे वापरून चालणे किती सुरक्षित असते यावर २ ओळी लिहा.',
          ],
          reflectionQuestion: 'खड्डे स्वतः टाळल्यानंतरही अंतराळ रोव्हर पृथ्वीवरील शास्त्रज्ञांच्या संपर्कात कोणती माहिती पाठवतो?',
        },
        visualCaption: 'स्टीरिओ नॅव्हिगेशन कॅमेरे आणि AutoNav वापरून स्वतः खड्डा व खडक टाळणारा अंतराळ रोव्हर.',
        visualAccessibilityDescription: 'आकृतीमध्ये पृथ्वीवरून उशिरा येणारा रेडिओ सिग्नल आणि ग्रहावर स्वतः स्कॅन करून वळण घेणारा रोव्हर दाखवला आहे.',
      },
      Hindi: {
        title: 'अंतरिक्ष में रोबोट: मंगल रोवर और चंद्रयान',
        subtitle: 'लाखों किलोमीटर दूर रेडियो देरी के बीच खुद सुरक्षित रास्ता खोजने वाले रोवर',
        introduction:
          'जब आप कमरे में रिमोट कार चलाते हैं, तो बटन दबाते ही वह मुड़ जाती है। अब कल्पना कीजिए कि आपको चांद या मंगल ग्रह पर रोवर चलाना है! प्रकाश की गति से चलने वाले रेडियो सिग्नल को मंगल तक पहुंचने में 20 मिनट तक लग जाते हैं—तो रोवर गहरे गड्ढों में गिरने से कैसे बचते हैं?',
        simpleExplanation:
          'पृथ्वी से समय पर ब्रेक दबाना असंभव होने के कारण, भारत के चंद्रयान-3 के "प्रज्ञान" रोवर और नासा के मंगल रोवरों में "ऑटोनैव" (AutoNav) नामक स्वायत्त नेविगेशन AI होता है। रोवर अपने दो कैमरों से सामने की चट्टानों और गड्ढों का 3डी नक्शा बनाता है और बिना जॉयस्टिक के खुद सुरक्षित मोड़ चुन लेता है।',
        topics: [
          {
            topicTitle: '1. प्रकाश-गति की देरी (Signal Latency) की समस्या',
            explanation:
              '3 लाख किमी प्रति सेकंड की गति के बाद भी मंगल तक संदेश जाने में 4 से 22 मिनट लगते हैं। पृथ्वी से जवाब का इंतजार करने में रोवर खड्डे में गिर सकता है।',
            example: 'चांद पर आने-जाने में लगभग 2.5 सेकंड और मंगल पर 40 मिनट तक की देरी होती है।',
          },
          {
            topicTitle: '2. भारत का चंद्रयान-3 प्रज्ञान रोवर',
            explanation:
              '2023 में इसरो के विक्रम लैंडर से उतरे 6 पहियों वाले सौर-ऊर्जा प्रज्ञान रोवर ने चंद्रमा के दक्षिणी ध्रुव पर नेविगेशन कैमरों से गड्ढों से बचते हुए मिट्टी की जांच की।',
            example: 'रास्ते में 4 मीटर चौड़ा गड्ढा दिखने पर प्रज्ञान ने खुद रुककर 3 मीटर सुरक्षित नया रास्ता तय किया।',
          },
          {
            topicTitle: '3. ऑनबोर्ड AutoNav: चट्टानों और रेत का आकलन',
            explanation:
              'रोवर हर कदम से पहले ढलान, फिसलन और नुकीले पत्थरों का गणितीय जोखिम मापकर सुरक्षित मार्ग चुनता है।',
            example: 'मंगल के ऊबड़-खाबड़ मैदानों को स्वतंत्र रूप से पार करना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: चांद पर गड्ढे से बचाव',
            scenario: 'प्रज्ञान रोवर के तय रास्ते में गहरी छाया वाला क्रेटर आ गया।',
            howItWorks: 'स्टीरियो नेविगेशन कैमरों ने गहराई नापी और सॉफ्टवेयर ने पीछे हटकर सुरक्षित बायां रास्ता चुन लिया।',
          },
          {
            title: 'प्रदर्शन 2: समय-विलंबित संचालन खेल',
            scenario: 'एक छात्र दूसरे को 10 सेकंड की देरी से मुड़ने के मौखिक निर्देश देता है।',
            howItWorks: 'देरी के कारण टकराव तय दिखता है—जिससे तुरंत समझ आता है कि रोवर को स्थानीय AI क्यों चाहिए!',
          },
        ],
        keyPoints: [
          'ग्रहों की विशाल दूरी के कारण रेडियो संदेश में सेकंडों से लेकर 20+ मिनट की देरी होती है।',
          'लाइव रिमोट जॉयस्टिक से मंगल रोवरों को दुर्घटनाओं से नहीं बचाया जा सकता।',
          'चंद्रयान-3 का प्रज्ञान और मंगल रोवर स्टीरियो कैमरे व AutoNav AI उपयोग करते हैं।',
          'ऑनबोर्ड कंप्यूटर चट्टानें और गड्ढे पहचानकर स्वतंत्र रास्ता बनाते हैं।',
        ],
        summary:
          'अंतरिक्ष संचार में देरी के कारण चंद्र और मंगल रोवर स्टीरियो विज़न व ऑनबोर्ड AutoNav से अपने खतरों से खुद बचते हैं।',
        revision: {
          quickRecap: 'सिग्नल देरी (Latency) → स्टीरियो 3डी दृष्टि → AutoNav सुरक्षित मार्ग।',
          glossary: [
            { term: 'AutoNav', meaning: 'बिना लाइव मानव जॉयस्टिक के रोवर को रास्ता दिखाने वाला स्वायत्त सॉफ्टवेयर।' },
            { term: 'प्रज्ञान रोवर', meaning: 'चंद्रमा के दक्षिणी ध्रुव की खोज करने वाला भारत का चंद्रयान-3 रोवर।' },
            { term: 'सिग्नल लेटेंसी', meaning: 'पृथ्वी और अंतरिक्ष यान के बीच रेडियो संकेत पहुंचने में लगा समय।' },
          ],
          memoryTip: 'मंगल पर 20 मिनट की देरी = रोवर अपनी आंखें और दिमाग खुद साथ लेकर चलता है!',
        },
        practiceActivity: {
          title: '5-सेकंड अंतरिक्ष देरी चुनौती आज़माएं',
          steps: [
            'फर्श पर दो तकिए रखकर उन्हें "चांद के गड्ढे" मानें।',
            'अपने भाई या दोस्त से कहें कि आपके बोलने के 5 सेकंड बाद ही कदम बढ़ाए।',
            'लिखें कि खुद देखकर तुरंत फैसला लेना (ऑटोनॉमी) कितना अधिक सुरक्षित है!',
          ],
          reflectionQuestion: 'रास्ते के खतरों से खुद बचने के बाद अंतरिक्ष रोवर पृथ्वी के वैज्ञानिकों को कौन-सी शोध जानकारी भेजते हैं?',
        },
        visualCaption: 'स्टीरियो कैमरों और AutoNav से चट्टानें भांपकर क्रेटर से सुरक्षित बचता अंतरिक्ष रोवर।',
        visualAccessibilityDescription: 'चित्र जिसमें पृथ्वी से देरी से आते रेडियो संकेतों और रोवर द्वारा स्वयं गड्ढे से बचकर सुरक्षित मोड़ लेने की प्रक्रिया दिखाई गई है।',
      },
    },
  },

  'ai-les-18': {
    lessonId: 'ai-les-18',
    classBand: 'Classes 5–10 · Automation & Swarms',
    diagramTitle: 'Warehouse Swarm Fleet & Precision Factory Robotics Grid',
    visualSteps: [
      { label: 'Step 1 · Central Order Grid', detail: 'Customer item locations map onto floor QR coordinates inside the warehouse.' },
      { label: 'Step 2 · Multi-Agent Routing', detail: 'Path-planning AI reserves non-overlapping grid tiles so robots never collide.' },
      { label: 'Step 3 · Robotic Fulfillment', detail: 'Mobile pods deliver shelves while 6-axis factory arms weld or pack consistently.' },
    ],
    localized: {
      English: {
        title: 'Industrial Automation & Warehouse Swarms',
        subtitle: 'How hundreds of mobile bots and factory arms coordinate without colliding',
        introduction:
          'When an online bookstore packs thousands of parcels an hour or a factory assembles sleek solar panels, who lifts the heavy shelves? Inside modern fulfillment centers, swarms of flat orange mobile robots glide across mapped grid floors like synchronized ants—without a single traffic jam!',
        simpleExplanation:
          'One robot working alone moves one shelf. A "Swarm" puts hundreds of simple autonomous mobile robots (AMRs) together, guided over Wi-Fi by smart path-planning software. Each robot scans floor barcode stickers to know its exact square, reserves path slots ahead just like railway signals, and pauses cleanly if another bot or human crosses nearby.',
        topics: [
          {
            topicTitle: '1. Swarm Coordination & Collision Avoidance',
            explanation:
              'Central fleet planners and local sensors work together—computing shortest conflict-free paths on a coordinate floor grid.',
            example: 'Just like ants leaving scent trails, warehouse traffic algorithms steer bots around busy aisles automatically.',
          },
          {
            topicTitle: '2. Precision Factory Robotic Arms',
            explanation:
              'Unlike mobile carts, stationary 6-axis industrial arms weld car frames, place tiny smartphone chips, and tighten bolts with micrometer consistency 24/7.',
            example: 'Car assembly lines rely on vision-guided robotic arms so every weld point sits within a fraction of a millimeter.',
          },
          {
            topicTitle: '3. Humans + Automation Working Safely Together',
            explanation:
              'Modern collaborative robots ("cobots") carry torque sensors that halt motion gently upon light human touch—handling heavy lifting while workers handle quality checks.',
            example: 'A robot slides the heavy parcel shelf right up to a packing station so workers never strain their backs.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Grid-Tile Reservation Routing',
            scenario: 'Robots R1 and R2 need to cross the same warehouse aisle junction.',
            howItWorks: 'Fleet AI assigns time-slot 1 to R1 and asks R2 to slow smoothly by 0.5 seconds, avoiding abrupt stops or crashes.',
          },
          {
            title: 'Demonstration 2: Vision-Guided Packaging Arm',
            scenario: 'Bottles arrive along a fast moving conveyor belt at slightly crooked angles.',
            howItWorks: 'An overhead camera calculates each bottle’s exact angle in milliseconds and aligns the suction gripper mid-air.',
          },
        ],
        keyPoints: [
          'Swarm robotics coordinates dozens or hundreds of mobile robots toward shared goals.',
          'Floor QR grids, Wi-Fi routing, and proximity LiDAR prevent warehouse collisions.',
          'Stationary multi-axis factory arms achieve sub-millimeter assembly repeatability.',
          'Safety sensors let robots handle heavy, repetitive work alongside human decision-makers.',
        ],
        summary:
          'Automated factories and smart warehouses combine multi-robot path-planning swarms with high-precision robotic arms to deliver speed, safety, and accuracy.',
        revision: {
          quickRecap: 'QR Floor Map + Collision-Free Path Planner + Robotic Precision = Smart Automation.',
          glossary: [
            { term: 'Swarm Robotics', meaning: 'Coordinating large groups of individual robots to accomplish complex group tasks.' },
            { term: 'AMR (Autonomous Mobile Robot)', meaning: 'Self-navigating robot cart that routes safely around warehouses without fixed rails.' },
            { term: 'Cobot', meaning: 'Collaborative robot fitted with gentle touch sensors built to share workspaces with humans.' },
          ],
          memoryTip: 'Think of a synchronized marching band on a chessboard—everyone books their next tile safely!',
        },
        practiceActivity: {
          title: 'Solve the 4×4 Warehouse Swarm Grid',
          steps: [
            'Draw a 4×4 grid of squares on paper.',
            'Place Bot A at top-left going to bottom-right, and Bot B at bottom-left going to top-right.',
            'Write turn-by-turn moves (Up, Down, Left, Right) where A and B never step onto the same square on the same turn!',
          ],
          reflectionQuestion: 'Why might creating jobs that maintain, program, and supervise automated robots become important for young engineers?',
        },
        visualCaption: 'Coordinated warehouse AMR swarm navigating QR grid lanes cleanly alongside precision robotic assembly arms.',
        visualAccessibilityDescription: 'Top-down warehouse coordinate grid showing two autonomous mobile robots taking non-overlapping reserved paths around a busy station alongside a 6-axis precision robotic arm.',
      },
      Marathi: {
        title: 'औद्योगिक स्वयंचलन आणि वेअरहाऊस स्वार्म रोबोट्स',
        subtitle: 'शेकडो मोबाईल रोबोट्स व यांत्रिक हात एकमेकांना न धडकता एकत्र काम कसे करतात',
        introduction:
          'ऑनलाइन दुकानातून एका तासात हजारो पुस्तकांची पार्सले पॅक होतात किंवा कारखान्यात सोलर पॅनेल्स जोडले जातात—तेव्हा जड कपाटे कोण उचलतो? आधुनिक गोदामांमध्ये शेकडो सपाट मोबाईल रोबोट्स जमिनीवरील ग्रिडवरून मुंग्यांच्या शिस्तबद्ध रांगेसारखे धावतात—तेही एकाही अपघाताशिवाय!',
        simpleExplanation:
          'एक रोबोट एक काम करतो; पण जेव्हा शेकडो साधे रोबोट्स एकत्र येऊन मोठे काम पूर्ण करतात तेव्हा त्याला "स्वार्म रोबोटिक्स" (Swarm Robotics) म्हणतात. हे स्वायत्त रोबोट्स (AMRs) वाय-फायद्वारे जोडलेले असतात, फरशीवरील QR कोड वाचून अचूक जागा ओळखतात आणि रेल्वे सिग्नलप्रमाणे पुढचा रस्ता राखून ठेवतात.',
        topics: [
          {
            topicTitle: '१. स्वार्म समन्वय आणि टक्कर टाळणारी प्रणाली',
            explanation:
              'मध्यवर्ती मार्ग नियोजक सॉफ्टवेअर आणि रोबोटवरील सेन्सर्स मिळून गर्दी नसलेले सर्वात जवळचे मार्ग निवडतात.',
            example: 'दोन रोबोट्स एकाच चौकात येणार असतील तर एकाला ०.५ सेकंद वेग कमी करून बिनधोक रस्ता दिला जातो.',
          },
          {
            topicTitle: '२. कारखान्यातील अचूक यांत्रिक हात (Robotic Arms)',
            explanation:
              'गोदामातील गाड्यांप्रमाणेच कारखान्यात ६-अक्षांचे स्थिर हात न थकता वेल्डिंग, चिप बसवणे व पॅकिंग मिलीमीटरच्या सूक्ष्म अचूकतेने करतात.',
            example: 'गाड्यांच्या सांगाड्यावर प्रत्येक जोड अचूक जागी वेल्ड करणे.',
          },
          {
            topicTitle: '३. मानवी सुरक्षा व सहकार्य (Cobots)',
            explanation:
              'कोबोट्स (Collaborative Robots) मध्ये स्पर्श संवेदनशक्ती असते; माणसाचा हात लागताच ते सौम्यपणे थांबतात. जड काम रोबोट करतो व दर्जा तपासणी माणूस करतो.',
            example: 'कामगारांचे कष्ट वाचवण्यासाठी जड पुस्तकांची शेल्फ पॅकिंग टेबलापर्यंत आणून देणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: चौकोन आरक्षण प्रणाली',
            scenario: 'रोबोट R1 आणि R2 यांना गोदामातील एकाच चौकातून जायचे आहे.',
            howItWorks: 'ट्रॅफिक AI पहिल्या सेकंदाला R1 ला चौक देतो आणि R2 ला अर्धा सेकंद हळू करून रस्ता रिकामा ठेवतो.',
          },
          {
            title: 'प्रात्यक्षिक २: कॅमेऱ्याच्या मदतीने पॅकिंग हात',
            scenario: 'कन्व्हेयर बेल्टवरून तिरक्या बाटल्या वेगाने येत आहेत.',
            howItWorks: 'वरचा कॅमेरा कोण मोजतो आणि यांत्रिक पकड हवेतच बाटलीप्रमाणे फिरून उचलते.',
          },
        ],
        keyPoints: [
          'स्वार्म रोबोटिक्स म्हणजे अनेक रोबोट्सनी समन्वयाने समान उद्दिष्ट पूर्ण करणे.',
          'फरशीवरील QR ग्रिड, वाय-फाय नियंत्रण व LiDAR अपघात टाळतात.',
          'कारखान्यातील यांत्रिक हात सूक्ष्म अचूकतेने २४ तास काम करू शकतात.',
          'सुरक्षा सेन्सर्समुळे रोबोट्स मानवाच्या सोबतीने सुरक्षित काम करतात.',
        ],
        summary:
          'स्मार्ट गोदामे व कारखाने सुरक्षित मार्ग-नियोजन करणाऱ्या रोबोट स्वार्मचा आणि अचूक यांत्रिक हातांचा संगम घडवतात.',
        revision: {
          quickRecap: 'QR फरशी ग्रिड + टक्करमुक्त मार्ग नियोजन + अचूक यांत्रिक हात = स्मार्ट स्वयंचलन.',
          glossary: [
            { term: 'स्वार्म रोबोटिक्स', meaning: 'समन्वयाने मोठे काम पूर्ण करणारा अनेक रोबोट्सचा समूह.' },
            { term: 'AMR', meaning: 'रुळांशिवाय स्वतः मार्ग शोधणारे Autonomous Mobile Robot.' },
            { term: 'कोबोट (Cobot)', meaning: 'मानवाजवळ सुरक्षित काम करण्यासाठी बनवलेला संवेदनशील रोबोट.' },
          ],
          memoryTip: 'बुद्धिबळाच्या पटावरील शिस्तबद्ध संचलन—प्रत्येक रोबोट पुढचा रिकामा चौकोन आधी आरक्षित करतो!',
        },
        practiceActivity: {
          title: '४×४ गोदाम ग्रिड कोडे सोडवा',
          steps: [
            'कागदावर ४×४ चौकोनांचा पट आखा.',
            'डाव्या कोपऱ्यातून रोबोट A ला उजव्या खालील कोपऱ्यात, आणि खालील डाव्या कोपऱ्यातून रोबोट B ला वरच्या उजव्या कोपऱ्यात न्या.',
            'दोघे एकाच वेळी एकाच चौकोनात न येता चाललेल्या पायऱ्या लिहा!',
          ],
          reflectionQuestion: 'स्वयंचलित रोबोट्सची देखभाल, प्रोग्रॅमिंग आणि डिझाइन करणारी नवीन कौशल्ये विद्यार्थ्यांनी का शिकली पाहिजेत?',
        },
        visualCaption: 'QR ग्रिडवर टक्करमुक्त वाहतूक करणारा वेअरहाऊस स्वार्म आणि अचूक ६-अक्ष यांत्रिक हात.',
        visualAccessibilityDescription: 'आकृतीमध्ये चौकोनांच्या ग्रिडवर सुरक्षित मार्ग घेणारे मोबाईल रोबोट्स व शेजारी यांत्रिक हात दाखवला आहे.',
      },
      Hindi: {
        title: 'औद्योगिक स्वचालन और वेयरहाउस स्वार्म रोबोटिक्स',
        subtitle: 'सैकड़ों मोबाइल रोबोट्स और फैक्ट्री बाहें बिना टकराए एक साथ कैसे काम करती हैं',
        introduction:
          'जब कोई ऑनलाइन किताबों का केंद्र एक घंटे में हजारों पार्सल पैक करता है या फैक्ट्री में सौर पैनल जुड़ते हैं, तब भारी अलमारियां कौन लाता है? आधुनिक गोदामों में सैकड़ों समतल मोबाइल रोबोट्स नक्शे वाले फर्श पर सधी हुई चींटियों की तरह दौड़ते हैं—बिना किसी ट्रैफिक जाम के!',
        simpleExplanation:
          'अकेला रोबोट एक काम करता है; लेकिन जब सैकड़ों स्वायत्त मोबाइल रोबोट्स (AMRs) वाई-फाई और स्मार्ट पथ-नियोजन से जुड़कर मिलकर काम करते हैं, तो उसे "स्वार्म रोबोटिक्स" (Swarm Robotics) कहते हैं। वे फर्श के QR कोड पढ़कर अपनी स्थिति जानते हैं और रेल सिग्नल की तरह आगे के चौकोर पहले से आरक्षित कर लेते हैं।',
        topics: [
          {
            topicTitle: '1. स्वार्म समन्वय और टकराव-रोधी योजना',
            explanation:
              'केंद्रीय फ्लीट प्लानर और स्थानीय सेंसर्स मिलकर सबसे छोटे व भीड़-मुक्त रास्ते चुनते हैं।',
            example: 'दो रोबोट्स के एक ही चौराहे पर पहुंचने की स्थिति में एक की गति 0.5 सेकंड धीमी कर दी जाती है।',
          },
          {
            topicTitle: '2. फैक्ट्री के सटीक रोबोटिक बाहु (Robotic Arms)',
            explanation:
              'कारखाने में स्थिर 6-अक्ष वाली बाहें कार ढांचे वेल्ड करने, चिप रखने और पैकिंग का काम मिलीमीटर के हिस्से जितनी सटीकता से 24 घंटे करती हैं।',
            example: 'कैमरे की मदद से कन्वेयर बेल्ट की हर वस्तु को सटीक कोण से उठाना।',
          },
          {
            topicTitle: '3. मानव और रोबोट का सुरक्षित सहयोग (Cobots)',
            explanation:
              'सहयोगी रोबोट्स ("कोबोट्स") में हल्के स्पर्श को भांपने वाले सेंसर होते हैं—वे भारी वजन उठाकर काम आसान बनाते हैं जबकि इंसान गुणवत्ता परखते हैं।',
            example: 'भारी किताबों की पूरी रैक खुद पैकिंग डेस्क तक लाकर देना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: ग्रिड-चौकोर आरक्षण प्रणाली',
            scenario: 'रोबोट R1 और R2 को एक ही गली चौराहे को पार करना है।',
            howItWorks: 'ट्रैफिक AI पहले स्लॉट में R1 को जाने देता है और R2 की गति हल्की धीमी करके सुगम रास्ता बनाता है।',
          },
          {
            title: 'प्रदर्शन 2: विज़न-निर्देशित पैकिंग बांह',
            scenario: 'कन्वेयर बेल्ट पर टेढ़ी रखी बोतलें तेज़ी से आ रही हैं।',
            howItWorks: 'ऊपर लगा कैमरा मिलीसेकंड में कोण मापता है और ग्रिपर हवा में ही घूमकर सटीक पकड़ बनाता है।',
          },
        ],
        keyPoints: [
          'स्वार्म रोबोटिक्स कई रोबोट्स को साझा लक्ष्य के लिए समन्वित करता है।',
          'फर्श QR ग्रिड, वाई-फाई रूटिंग और LiDAR गोदाम में टक्कर रोकते हैं।',
          'स्थिर रोबोटिक बाहें माइक्रोमीटर सटीकता से लगातार कार्य करती हैं।',
          'कोबोट सेंसर मानव कर्मचारियों के साथ सुरक्षित सह-कार्य संभव बनाते हैं।',
        ],
        summary:
          'स्मार्ट गोदाम और कारखाने टक्कर-मुक्त पथ-नियोजन वाले रोबोट स्वार्म को सटीक रोबोटिक बाहों के साथ जोड़कर सुरक्षा व गति बढ़ाते हैं।',
        revision: {
          quickRecap: 'QR ग्रिड मैप + टक्कर-मुक्त पथ योजना + सटीक बांहें = आधुनिक स्वचालन।',
          glossary: [
            { term: 'स्वार्म रोबोटिक्स', meaning: 'समूह में समन्वय से कार्य करने वाले अनेक रोबोट्स की तकनीक।' },
            { term: 'AMR', meaning: 'बिना पटरी के खुद रास्ता खोजने वाला स्वायत्त मोबाइल रोबोट।' },
            { term: 'कोबोट (Cobot)', meaning: 'सुरक्षित स्पर्श सेंसर वाला सहयोगी रोबोट जो इंसान के पास काम करता है।' },
          ],
          memoryTip: 'शतरंज की बिसात पर अनुशासित मार्च पास्ट समझें—हर रोबोट पहले अगला खाली खाना बुक करता है!',
        },
        practiceActivity: {
          title: '4×4 वेयरहाउस ग्रिड पहेली सुलझाएं',
          steps: [
            'कागज पर 4×4 वर्गों का ग्रिड बनाएं।',
            'बॉट A को ऊपर-बाएं से नीचे-दाएं, और बॉट B को नीचे-बाएं से ऊपर-दाएं ले जाएं।',
            'हर चाल ऐसे लिखें कि A और B कभी एक ही बारी में एक वर्ग पर न आएं!',
          ],
          reflectionQuestion: 'स्वचालित रोबोट्स को डिज़ाइन, प्रोग्राम और देखभाल करने वाले कौशल भविष्य में इतने उपयोगी क्यों होंगे?',
        },
        visualCaption: 'QR ग्रिड लेन पर बिना टकराए चलता वेयरहाउस स्वार्म और 6-अक्ष फैक्ट्री रोबोट बांह।',
        visualAccessibilityDescription: 'चित्र जिसमें निर्देशांक ग्रिड पर अलग सुरक्षित रास्तों से चलते मोबाइल रोबोट्स और रोबोटिक असेंबली आर्म दर्शाए गए हैं।',
      },
    },
  },

  'ai-les-19': {
    lessonId: 'ai-les-19',
    classBand: 'Classes 5–10 · Responsible AI',
    diagramTitle: 'Data Balance Audit: Skewed Data Bias vs. Fair Representative AI',
    visualSteps: [
      { label: 'Step 1 · Inspect Training Data', detail: 'Check whether all regions, accents, lighting, and groups are fairly represented.' },
      { label: 'Step 2 · Spot Skewed Errors', detail: 'Test error rates separately per group instead of relying on one average score.' },
      { label: 'Step 3 · Balance & Re-Audit', detail: 'Add missing diverse examples and re-verify fairness before real-world release.' },
    ],
    localized: {
      English: {
        title: 'Bias and Fairness in Machine Learning',
        subtitle: 'Why AI reflects human data imbalances and how engineers test for fairness',
        introduction:
          'Many people believe "A computer is pure math, so it must always be 100% fair!" Yet if you teach a fruit detector using 900 photos of red apples and only 10 green apples, what happens when it sees a green apple? It gets confused! Machine learning reflects the examples humans feed into it.',
        simpleExplanation:
          'Computers have no built-in sense of justice—they simply copy patterns found inside historical data. If training records underrepresent certain accents, dark lighting, smaller towns, or specific groups of people, the AI performs poorly or unfairly for them. Responsible AI engineers must inspect datasets, measure accuracy across every group equally, and rebalance missing examples.',
        topics: [
          {
            topicTitle: '1. Where Does Algorithmic Bias Come From?',
            explanation:
              'Bias creeps in through unbalanced sampling (too few examples of one group), noisy labels, or copying past human prejudices hidden in old records.',
            example: 'A speech assistant trained only on studio speakers from one city struggles to understand rural regional accents.',
          },
          {
            topicTitle: '2. Hidden Danger of Average Accuracy',
            explanation:
              'An app celebrating "95% overall accuracy" might still fail 40% of the time for one minority group if that group made up a tiny slice of the test set.',
            example: 'Medical scanners tested mainly on adults may miss crucial patterns in young children unless audited separately.',
          },
          {
            topicTitle: '3. Auditing & Fair Dataset Engineering',
            explanation:
              'Fair AI teams diversify datasets, test subgroup performance individually, and keep human oversight on high-stakes choices like loans or hiring.',
            example: 'Adding varied voice accents from all Indian states improves voice-search fairness for every student.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Skewed Voice Recognition',
            scenario: 'A reading tutor app scores pronunciation accurately for one accent but marks regional accents wrong.',
            howItWorks: 'Auditors collect balanced voice recordings across Marathi, Hindi, Tamil, and other Indian English accents and retrain.',
          },
          {
            title: 'Demonstration 2: Hiring Filter Pitfall',
            scenario: 'An old company trains a resume sorter solely on 10 years of past hiring files.',
            howItWorks: 'Because past teams were mostly one gender, the AI learns to downgrade qualified diverse candidates—requiring human review and balanced criteria.',
          },
        ],
        keyPoints: [
          'Machines are NOT automatically fair—they mirror patterns inside their training data.',
          'Unbalanced or historically biased data causes unfair errors against underrepresented groups.',
          'Evaluating accuracy separately for each demographic group catches hidden bias.',
          'Human ethics, diverse data, and continuous auditing keep AI systems equitable.',
        ],
        summary:
          'Machine learning can inherit sampling gaps and human prejudice from training data; fair AI demands diverse datasets and subgroup auditing.',
        revision: {
          quickRecap: 'Unbalanced Data → Biased Predictions | Balanced Audit → Fair Outcomes.',
          glossary: [
            { term: 'Algorithmic Bias', meaning: 'Systematic unfair errors in AI predictions caused by skewed data or design assumptions.' },
            { term: 'Dataset Audit', meaning: 'Careful inspection checking whether all relevant groups and conditions are fairly represented.' },
            { term: 'Subgroup Testing', meaning: 'Measuring AI accuracy separately for each group instead of trusting only one average.' },
          ],
          memoryTip: 'Garbage or lopsided data in = lopsided results out! Always check who is missing from the dataset.',
        },
        practiceActivity: {
          title: 'Conduct a Classroom Dataset Balance Check',
          steps: [
            'Imagine building a plant-leaf detector for farmers across all 4 seasons.',
            'List 3 mistakes that happen if you only photograph healthy green leaves in bright afternoon sunlight.',
            'Write a checklist of varied conditions (cloudy light, wet leaves, early pests) to make your dataset fair!',
          ],
          reflectionQuestion: 'Why should important decisions—like school scholarships or hospital care—always include a human reviewer alongside AI?',
        },
        visualCaption: 'Comparison of skewed training data causing unfair error spikes versus balanced multi-group dataset auditing.',
        visualAccessibilityDescription: 'Bar-and-scale comparison diagram showing a skewed unbalanced dataset producing unequal group accuracy contrasted with a balanced audit yielding even, fair accuracy across all groups.',
      },
      Marathi: {
        title: 'मशीन लर्निंगमधील पक्षपात (Bias) आणि निष्पक्षता',
        subtitle: 'प्रशिक्षण डेटामधील असमतोल AI च्या निर्णयांवर कसा परिणाम करतो आणि तो कसा सुधारावा',
        introduction:
          'अनेकांना वाटते की संगणक म्हणजे निव्वळ गणित, म्हणून तो नेहमी १००% निष्पक्षच असणार! पण समजा तुम्ही फळे ओळखणाऱ्या AI ला ९०० लाल सफरचंदांचे व फक्त १० हिरव्या सफरचंदांचे फोटो शिकवले, तर तो हिरवे सफरचंद ओळखताना चुका करेलच की नाही? AI आपण दिलेल्या माहितीचाच आरसा असतो.',
        simpleExplanation:
          'संगणकाला स्वतःची नैतिक समज नसते; तो फक्त जुन्या माहितीतील नमुने शिकतो. जर डेटामध्ये काही गावे, उच्चार, प्रकाश स्थिती किंवा गटांची उदाहरणे कमी असतील, तर त्या गटांसाठी AI चुकीचे किंवा अन्यायकारक निकाल देतो. म्हणूनच अभियंते डेटा संतुलित करतात आणि प्रत्येक गटासाठी स्वतंत्र तपासणी (Audit) करतात.',
        topics: [
          {
            topicTitle: '१. अल्गोरिदममधील पक्षपात (Bias) कुठून येतो?',
            explanation:
              'प्रशिक्षण डेटामध्ये काही गटांची कमतरता असणे किंवा जुन्या मानवी पूर्वग्रहांनी भरलेला डेटा वापरणे यामुळे पक्षपात शिरतो.',
            example: 'फक्त एका शहरातील स्टुडिओ उच्चारांवर शिकलेला व्हॉइस सहाय्यक ग्रामीण किंवा प्रादेशिक लहेजा नीट ओळखू शकत नाही.',
          },
          {
            topicTitle: '२. सरासरी अचूकतेचा लपलेला धोका',
            explanation:
              'एकूण सरासरी "९५% अचूक" दिसत असली तरी लहान गटासाठी AI ४०% वेळा चुकत असू शकतो.',
            example: 'फक्त मोठ्या माणसांच्या एक्स-रेवर तपासलेले वैद्यकीय सॉफ्टवेअर लहान मुलांच्या बाबतीत चुकू शकते.',
          },
          {
            topicTitle: '३. डेटा ऑडिट आणि निष्पक्ष प्रणालीची घडण',
            explanation:
              'विविध प्रकारचा संतुलित डेटा जोडणे, प्रत्येक गटाची स्वतंत्र अचूकता मोजणे आणि महत्त्वाच्या निर्णयांवर मानवी देखरेख ठेवणे आवश्यक असते.',
            example: 'सर्व भारतीय राज्यांतील उच्चारांचा समावेश करून व्हॉइस सर्च सर्वांसाठी समान उपयोगी बनवणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: प्रादेशिक उच्चार ओळख सुधारणा',
            scenario: 'वाचन सराव अॅप एका विशिष्ट उच्चाराला गुण देते पण इतर उच्चारांत चूक दाखवते.',
            howItWorks: 'अभियंते मराठी, हिंदी व विविध प्रादेशिक इंग्रजी उच्चारांचा समतोल डेटा गोळा करून मॉडेल पुन्हा प्रशिक्षित करतात.',
          },
          {
            title: 'प्रात्यक्षिक २: नोकरी निवड फिल्टरची चूक',
            scenario: 'जुन्या १० वर्षांच्या फायलींवर आधारलेला भरती सॉफ्टवेअर प्रोग्रॅम.',
            howItWorks: 'जुन्या डेटामध्ये एकाच गटाचे प्रमाण जास्त असल्याने नवीन पात्र उमेदवारांना नाकारण्याचा धोका होतो—म्हणून मानवी तपासणी आवश्यक ठरते.',
          },
        ],
        keyPoints: [
          'मशीन आपोआप निष्पक्ष नसतात; त्या प्रशिक्षण डेटातील असमतोल स्वीकारतात.',
          'कमी प्रतिनिधित्व असलेल्या गटांसाठी असंतुलित डेटामुळे जास्त चुका होतात.',
          'केवळ एकूण सरासरी न पाहता प्रत्येक गटाची अचूकता स्वतंत्र तपासणे गरजेचे आहे.',
          'विविध डेटा व मानवी नैतिक देखरेख हीच निष्पक्ष AI ची गुरुकिल्ली आहे.',
        ],
        summary:
          'मशीन लर्निंग डेटातील मानवी पूर्वग्रह व उणिवा उचलू शकते; म्हणूनच संतुलित डेटा संकलन आणि गटनिहाय तपासणी अत्यंत आवश्यक आहे.',
        revision: {
          quickRecap: 'असंतुलित डेटा → पक्षपाती निकाल | संतुलित डेटा ऑडिट → सर्वांना समान न्याय.',
          glossary: [
            { term: 'अल्गोरिथमिक बायस (Bias)', meaning: 'डेटाच्या असमतोलामुळे AI कडून विशिष्ट गटाबाबत होणाऱ्या सातत्यपूर्ण चुका.' },
            { term: 'डेटासेट ऑडिट', meaning: 'प्रशिक्षण माहितीत सर्व गट व परिस्थितींचे योग्य प्रमाण आहे का याची तपासणी.' },
            { term: 'गटनिहाय चाचणी', meaning: 'एकूण सरासरीऐवजी प्रत्येक गटावर स्वतंत्र अचूकता मोजणे.' },
          ],
          memoryTip: 'अपूर्ण माहिती दिली तर अपूर्ण न्याय मिळेल—नेहमी तपासा डेटामध्ये कोण सुटले आहे!',
        },
        practiceActivity: {
          title: 'शेतकरी पीक-पान डेटा तपासा',
          steps: [
            'कल्पना करा तुम्ही पिकांवरील रोग ओळखणारे AI बनवत आहात.',
            'जर तुम्ही फक्त दुपारच्या उन्हातील निरोगी हिरव्या पानांचेच फोटो घेतले तर कोणत्या ३ चुका होतील ते लिहा.',
            'ढगाळ हवामान, ओलसर पाने आणि विविध हंगामांचा समावेश करणारी संतुलित यादी बनवा!',
          ],
          reflectionQuestion: 'शिष्यवृत्ती निवड किंवा वैद्यकीय उपचारासारख्या महत्त्वाच्या निर्णयांत AI सोबत मानवी परीक्षक असणे का गरजेचे आहे?',
        },
        visualCaption: 'असंतुलित डेटामुळे वाढणाऱ्या चुका आणि संतुलित ऑडिटनंतर मिळणारी समान अचूकता दर्शवणारी आकृती.',
        visualAccessibilityDescription: 'आकृतीमध्ये असंतुलित डेटासेटमधील असमान निकाल आणि संतुलित ऑडिटनंतरचा समान तराजू दाखवला आहे.',
      },
      Hindi: {
        title: 'मशीन लर्निंग में पूर्वाग्रह (Bias) और निष्पक्षता',
        subtitle: 'प्रशिक्षण डेटा का असंतुलन AI के निर्णयों को कैसे प्रभावित करता है और इसे कैसे सुधारें',
        introduction:
          'अक्सर लोग सोचते हैं कि कंप्यूटर सिर्फ गणित चलाता है, इसलिए वह हमेशा 100% निष्पक्ष होगा! पर सोचिए, यदि आप किसी फल पहचानने वाले AI को 900 लाल सेब और केवल 10 हरे सेब दिखाएं, तो हरा सेब सामने आने पर वह गलती करेगा ही। AI हमारे दिए गए डेटा का आईना होता है।',
        simpleExplanation:
          'कंप्यूटर में अपनी नैतिक समझ नहीं होती; वह पुराने रिकॉर्ड्स में छिपे पैटर्न ही दोहराता है। यदि प्रशिक्षण डेटा में किसी क्षेत्र की बोली, कम रोशनी या किसी समुदाय के पर्याप्त उदाहरण न हों, तो AI उनके लिए कम सटीक या अनुचित परिणाम दे सकता है। इसलिए इंजीनियर डेटा को संतुलित करते हैं और हर वर्ग के लिए अलग से जांच (Audit) करते हैं।',
        topics: [
          {
            topicTitle: '1. एल्गोरिथमिक पूर्वाग्रह (Bias) कहां से आता है?',
            explanation:
              'जब प्रशिक्षण डेटा में किसी वर्ग के उदाहरण बहुत कम हों या पुराने मानवी पक्षपात शामिल हों, तो मॉडल भी वही असमानता सीख लेता है।',
            example: 'केवल एक बड़े शहर के उच्चारण पर प्रशिक्षित वॉइस असिस्टेंट अन्य राज्यों के क्षेत्रीय उच्चारण समझने में अटक सकता है।',
          },
          {
            topicTitle: '2. औसत सटीकता के पीछे छिपा जोखिम',
            explanation:
              'भले ही कुल औसत "95% सही" दिखे, फिर भी एक छोटे वर्ग के लिए प्रणाली 40% बार गलत फैसला कर सकती है।',
            example: 'केवल वयस्कों की तस्वीरों पर बना मेडिकल मॉडल बच्चों में अलग लक्षण पहचानने में चूक सकता है।',
          },
          {
            topicTitle: '3. डेटा ऑडिट और निष्पक्ष AI निर्माण',
            explanation:
              'विविध व संतुलित डेटा जोड़कर, हर उप-वर्ग की अलग सटीकता परखकर और महत्वपूर्ण फैसलों में मानवीय समीक्षा रखकर AI को न्यायसंगत बनाया जाता है।',
            example: 'भारत के सभी क्षेत्रों की बोलियों के नमूने जोड़कर वॉइस सर्च को सबके लिए बराबर कारगर बनाना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: समावेशी आवाज़ पहचान',
            scenario: 'पढ़ने का अभ्यास कराने वाला ऐप कुछ उच्चारण सही मानता है और क्षेत्रीय उच्चारण गलत।',
            howItWorks: 'इंजीनियर मराठी, हिंदी व विविध भारतीय अंग्रेजी बोलियों का संतुलित ऑडियो जोड़कर मॉडल को दोबारा प्रशिक्षित करते हैं।',
          },
          {
            title: 'प्रदर्शन 2: नौकरी चयन सॉफ्टवेयर की भूल',
            scenario: '10 साल पुरानी भर्ती फाइलों पर प्रशिक्षित स्वचालित रिज्यूमे छँटाई।',
            howItWorks: 'पुरानी फाइलों के असंतुलन के कारण योग्य विविध उम्मीदवारों की अनदेखी हो सकती है—अतः मानवीय जांच अनिवार्य है।',
          },
        ],
        keyPoints: [
          'मशीनें अपने आप निष्पक्ष नहीं होतीं; वे प्रशिक्षण डेटा के असंतुलन को दोहराती हैं।',
          'असंतुलित या पक्षपातपूर्ण ऐतिहासिक डेटा अनुचित गलतियां पैदा करता है।',
          'केवल एक औसत के बजाय हर वर्ग के लिए अलग-अलग सटीकता जांचनी चाहिए।',
          'विविध डेटा और मानवीय नैतिक निगरानी निष्पक्ष AI की नींव हैं।',
        ],
        summary:
          'मशीन लर्निंग डेटा से असंतुलन और मानवीय पूर्वाग्रह ग्रहण कर सकती है; निष्पक्ष AI के लिए विविध डेटा व निरंतर ऑडिट आवश्यक है।',
        revision: {
          quickRecap: 'असंतुलित डेटा → पक्षपातपूर्ण उत्तर | संतुलित डेटा ऑडिट → निष्पक्ष परिणाम।',
          glossary: [
            { term: 'एल्गोरिथमिक बायस', meaning: 'असंतुलित डेटा या डिज़ाइन के कारण किसी वर्ग के प्रति लगातार गलत परिणाम।' },
            { term: 'डेटासेट ऑडिट', meaning: 'डेटा में सभी वर्गों और परिस्थितियों के उचित प्रतिनिधित्व की जांच।' },
            { term: 'सबग्रुप टेस्टिंग', meaning: 'औसत स्कोर के बजाय प्रत्येक समूह पर अलग-अलग सटीकता मापना।' },
          ],
          memoryTip: 'अधूरा डेटा डालेंगे तो अधूरा न्याय मिलेगा—हमेशा पूछें कि डेटा में कौन छूट गया!',
        },
        practiceActivity: {
          title: 'फसल-पत्ती डेटासेट संतुलन जांच',
          steps: [
            'कल्पना कीजिए आप किसानों के लिए पौधों की बीमारी पहचानने वाला AI बना रहे हैं।',
            'यदि आप सिर्फ तेज धूप में हरी पत्तियों की फोटो लें, तो कौन-सी 3 गलतियां होंगी?',
            'बादल, बारिश की बूंदें और शुरुआती धब्बों सहित एक संतुलित चेकलिस्ट लिखें!',
          ],
          reflectionQuestion: 'छात्रवृत्ति या चिकित्सा जैसे बड़े निर्णयों में AI के साथ मानवीय विशेषज्ञ की अंतिम सहमति क्यों ज़रूरी है?',
        },
        visualCaption: 'असंतुलित डेटा के कारण बढ़ती त्रुटियों बनाम संतुलित ऑडिट से प्राप्त समान निष्पक्षता।',
        visualAccessibilityDescription: 'चित्र जिसमें असंतुलित डेटा से असमान सटीकता स्तंभ और संतुलित ऑडिट के बाद बराबर निष्पक्ष परिणाम दिखाए गए हैं।',
      },
    },
  },

  'ai-les-20': {
    lessonId: 'ai-les-20',
    classBand: 'Classes 3–10 · Cyber Safety',
    diagramTitle: 'Edge Privacy Shield: On-Device Federated Learning vs. Public Cloud Risk',
    visualSteps: [
      { label: 'Step 1 · Guard Personal PII', detail: 'Never type passwords, phone numbers, home addresses, or ID cards into public tools.' },
      { label: 'Step 2 · Train Locally on Device', detail: 'With Federated Learning, personal photos and typing data never leave your phone.' },
      { label: 'Step 3 · Share Only Updates', detail: 'Only anonymous math weight improvements travel to improve the shared model.' },
    ],
    localized: {
      English: {
        title: 'Data Privacy and Digital Footprints',
        subtitle: 'Protecting personal information online and understanding privacy-preserving AI',
        introduction:
          'Imagine leaving muddy footprints everywhere you walk around town—everyone could trace where you visited and when. Whenever we search, chat, or upload photos online, we leave behind an invisible trail called a Digital Footprint. Smart AI learners know how to guard their privacy!',
        simpleExplanation:
          'Modern AI needs massive data to improve, yet user privacy must always come first. One golden rule for students is never typing Personally Identifiable Information (PII)—like your home address, school ID, passwords, or private family photos—into public websites. Meanwhile, clever techniques like "Federated Learning" let phones learn locally on your own device without ever sending private files to central servers.',
        topics: [
          {
            topicTitle: '1. Understanding Your Digital Footprint',
            explanation:
              'Every website visit, search query, app permission, and shared message creates stored data logs. Once posted publicly, information is hard to erase completely.',
            example: 'Safe prompt: "Give Class 7 algebra practice tips." Unsafe: "My name is Aarav, I live on MG Road, help with my school password."',
          },
          {
            topicTitle: '2. What Never to Share with Public AI Tools',
            explanation:
              'Never enter full names, Aadhaar/ID numbers, bank details, home addresses, phone numbers, school schedules, or secret passwords.',
            example: 'Use nicknames or placeholder labels like "Student A" when asking an AI to proofread a school story.',
          },
          {
            topicTitle: '3. Federated Learning: Privacy-First AI',
            explanation:
              'Instead of uploading everyone’s private photos or keyboard logs to a giant cloud server, Federated Learning sends a tiny copy of the AI to train on your phone, returning only encrypted math updates.',
            example: 'Smartphone keyboards improve next-word suggestions locally without reading or uploading your private chats!',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Safe vs. Unsafe Prompt Audit',
            scenario: 'Two students ask a homework helper to draft a leave note.',
            howItWorks: 'Student 1 writes "Draft a polite sick-leave template with blanks [Name], [Date]". Student 2 enters real roll number, home address, and parent phone—Student 1 stays 100% private!',
          },
          {
            title: 'Demonstration 2: How Federated Learning Works',
            scenario: 'Updating a hospital X-ray AI across 5 cities without moving patient files.',
            howItWorks: 'Each hospital improves weights locally and shares only anonymous numeric updates—patient privacy stays locked inside each hospital.',
          },
        ],
        keyPoints: [
          'A Digital Footprint is the permanent trail of records created by online activity.',
          'Never share personal identity data (PII), addresses, phone numbers, or passwords with chatbots.',
          'Use safe placeholders like [Student Name] or [City] when practicing prompts.',
          'Federated Learning trains AI locally on devices so raw personal files stay private.',
        ],
        summary:
          'Protecting digital privacy means guarding personal secrets offline from public chatbots while supporting privacy-first architectures like Federated Learning.',
        revision: {
          quickRecap: 'Keep PII Offline • Use Placeholders in Prompts • Federated Learning Keeps Raw Data Local.',
          glossary: [
            { term: 'Digital Footprint', meaning: 'Trace of online activity, searches, posts, and app permissions left behind on servers.' },
            { term: 'PII (Personal Data)', meaning: 'Personally Identifiable Information such as full name, phone, home address, or ID numbers.' },
            { term: 'Federated Learning', meaning: 'Method training AI locally across devices without uploading raw personal data to central servers.' },
          ],
          memoryTip: 'Keep the 3 Locks Private: Home Address, Password Secrets, Personal Photos!',
        },
        practiceActivity: {
          title: 'Anonymize a Draft Prompt Safely',
          steps: [
            'Write a short imaginary scenario about asking AI to make a birthday card or travel itinerary.',
            'Cross out any real name, address, school name, or phone number and replace them with safe tags like [Friend], [Town].',
            'Review app permissions on a family tablet with an adult to keep microphone/camera access limited.',
          ],
          reflectionQuestion: 'Why is Federated Learning especially helpful for keeping sensitive health and school records safe?',
        },
        visualCaption: 'Comparison of sending private user files to public servers versus local on-device Federated Learning protection.',
        visualAccessibilityDescription: 'Diagram contrasting personal phone data exposed to a public cloud against a shielded local phone where raw data remains locked inside and only encrypted math weights update the central AI.',
      },
      Marathi: {
        title: 'डेटा गोपनीयता आणि डिजिटल फूटप्रिंट (Digital Footprint)',
        subtitle: 'ऑनलाइन वैयक्तिक माहिती कशी सुरक्षित ठेवावी आणि फेडरेटेड लर्निंग कसे कार्य करते',
        introduction:
          'कल्पना करा तुम्ही शहरात फिरताना चिखलाची पावले मागे ठेवत चालला आहात—कोणीही तुम्ही कुठे गेला होता हे ओळखू शकेल! इंटरनेटवर आपण जे काही शोधतो, बोलतो किंवा अपलोड करतो त्याचे असेच न दिसणारे ठसे मागे राहतात; यालाच "डिजिटल फूटप्रिंट" म्हणतात.',
        simpleExplanation:
          'AI ला शिकण्यासाठी खूप डेटा लागतो, पण तो कधीही माणसाच्या गोपनीयतेच्या किंमतीवर नसावा. विद्यार्थ्यांनी घरचा पत्ता, शाळेचे नाव, फोन नंबर, पासवर्ड किंवा खाजगी फोटो कधीही सार्वजनिक चॅटबॉटमध्ये टाकू नयेत. यावर उपाय म्हणून "फेडरेटेड लर्निंग" (Federated Learning) तंत्रज्ञान फोनमधील माहिती बाहेर न पाठवता फोनवरच AI ला सुधारते.',
        topics: [
          {
            topicTitle: '१. तुमचा डिजिटल फूटप्रिंट म्हणजे काय?',
            explanation:
              'वेबसाइट भेटी, शोध इतिहास, अॅप परवानग्या आणि ऑनलाइन पोस्ट्स यांचा मागे राहणारा स्थायी मागोवा म्हणजे डिजिटल फूटप्रिंट होय.',
            example: 'सुरक्षित: "७ वीच्या गणित सरावाचे प्रश्न द्या." असुरक्षित: स्वतःचे पूर्ण नाव, पत्ता व रोल नंबर टाकणे.',
          },
          {
            topicTitle: '२. सार्वजनिक AI साधनांमध्ये काय कधीही टाकू नये?',
            explanation:
              'पूर्ण नाव, पत्ता, फोन नंबर, आधार/ओळख क्रमांक, बँक माहिती, पासवर्ड आणि कुटुंबाचे खाजगी फोटो कधीही शेअर करू नका.',
            example: 'निबंध किंवा पत्र लिहिताना खऱ्या नावाऐवजी "[विद्यार्थी अ]" असे सांकेतिक शब्द वापरा.',
          },
          {
            topicTitle: '३. फेडरेटेड लर्निंग (Federated Learning): सुरक्षित AI',
            explanation:
              'तुमचे खाजगी संदेश सर्व्हरवर न नेता मॉडेल स्वतः तुमच्या फोनवर येऊन स्थानिक पातळीवर शिकते आणि फक्त गणितातील सुरक्षित सुधारणा परत पाठवते.',
            example: 'मोबाईल कीबोर्ड तुमचे खाजगी चॅट्स न वाचता व अपलोड न करता पुढील शब्द अचूक सुचवायला शिकतो.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: रजा अर्जाचा सुरक्षित मसुदा',
            scenario: 'आजारपणाच्या रजेच्या अर्जाचा नमुना AI कडून बनवून घेणे.',
            howItWorks: '"रजेच्या अर्जाचा साचा द्या ज्यात [नाव] व [तारीख] रिकामे ठेवा" असे विचारल्यास तुमची कोणतीही खाजगी माहिती उघड होत नाही.',
          },
          {
            title: 'प्रात्यक्षिक २: रुग्णालयांमधील फेडरेटेड लर्निंग',
            scenario: '५ शहरांतील रुग्णालयांना रुग्णांचे फोटो शेअर न करता एक्स-रे AI सुधारायचे आहे.',
            howItWorks: 'प्रत्येक रुग्णालय आपल्या जागीच मॉडेल सुधारते व फक्त गणितीय वजन (Weights) एकत्र करते; रुग्णांची माहिती पूर्णपणे गोपनीय राहते.',
          },
        ],
        keyPoints: [
          'इंटरनेटवरील प्रत्येक कृतीचा मागे राहणारा मागोवा म्हणजे डिजिटल फूटप्रिंट.',
          'पासवर्ड, पत्ता, फोन नंबर व वैयक्तिक ओळख माहिती (PII) सार्वजनिक AI मध्ये कधीही देऊ नका.',
          'प्रॉम्प्टमध्ये खऱ्या माहितीऐवजी [नाव], [शहर] असे पर्याय वापरा.',
          'फेडरेटेड लर्निंग तुमचा डेटा डिव्हाइसवरच सुरक्षित ठेवून AI सुधारते.',
        ],
        summary:
          'डिजिटल गोपनीयता जपण्यासाठी वैयक्तिक माहिती ऑनलाइन देणे टाळावे आणि फेडरेटेड लर्निंगसारख्या सुरक्षित पद्धतींचा वापर करावा.',
        revision: {
          quickRecap: 'वैयक्तिक माहिती गुप्त ठेवा • प्रॉम्प्टमध्ये सांकेतिक शब्द वापरा • फेडरेटेड लर्निंग डेटा फोनवरच ठेवते.',
          glossary: [
            { term: 'डिजिटल फूटप्रिंट', meaning: 'ऑनलाइन वापरातून इंटरनेटवर मागे राहणारी माहितीची खूण.' },
            { term: 'PII (वैयक्तिक माहिती)', meaning: 'एखाद्या व्यक्तीची थेट ओळख पटवणारा पत्ता, फोन, पासवर्ड वा ओळख क्रमांक.' },
            { term: 'फेडरेटेड लर्निंग', meaning: 'मूळ डेटा सर्व्हरवर अपलोड न करता फोनवरच AI शिकवणारी गोपनीय प्रणाली.' },
          ],
          memoryTip: 'तीन कुलुपे नेहमी बंद ठेवा: घरचा पत्ता, पासवर्ड गुपिते आणि खाजगी फोटो!',
        },
        practiceActivity: {
          title: 'प्रॉम्प्ट सुरक्षित व अनामिक बनवा',
          steps: [
            'प्रवासाची योजना किंवा वाढदिवस कार्ड बनवण्याचा एक साधा काल्पनिक प्रॉम्प्ट लिहा.',
            'त्यातून खरे नाव, शाळेचे नाव, पत्ता व फोन नंबर खोडून [मित्र], [शहर] असे सुरक्षित शब्द टाका.',
            'पालकांच्या मदतीने टॅबलेटवरील अॅप्सचे कॅमेरा व मायक्रोफोन हक्क तपासा.',
          ],
          reflectionQuestion: 'शाळा व रुग्णालयांमधील संवेदनशील माहिती सुरक्षित ठेवण्यासाठी फेडरेटेड लर्निंग का उपयुक्त ठरते?',
        },
        visualCaption: 'सार्वजनिक सर्व्हरवर डेटा पाठवण्याऐवजी फोनवरच माहिती जपणारी फेडरेटेड लर्निंग सुरक्षा ढाल.',
        visualAccessibilityDescription: 'आकृतीमध्ये वैयक्तिक माहिती असुरक्षितपणे बाहेर जाण्याविरुद्ध फोनमध्येच कुलूपबंद राहणारे फेडरेटेड लर्निंग दाखवले आहे.',
      },
      Hindi: {
        title: 'डेटा गोपनीयता और डिजिटल फुटप्रिंट',
        subtitle: 'ऑनलाइन व्यक्तिगत जानकारी सुरक्षित रखना और गोपनीयता-रक्षक फेडरेटेड लर्निंग',
        introduction:
          'सोचिए आप शहर में घूमते हुए हर जगह मिट्टी के पैरों के निशान छोड़ रहे हों—कोई भी जान जाएगा कि आप कहां गए थे! इंटरनेट पर हम जो कुछ खोजते, लिखते या साझा करते हैं, उससे ऐसे ही अदृश्य निशान छूटते हैं जिन्हें "डिजिटल फुटप्रिंट" कहा जाता है।',
        simpleExplanation:
          'शक्तिशाली AI को बहुत डेटा चाहिए, पर यह कभी मनुष्य की निजता की कीमत पर नहीं होना चाहिए। छात्रों के लिए सुनहरा नियम है कि कभी भी अपनी व्यक्तिगत पहचान (PII)—जैसे घर का पता, फोन नंबर, स्कूल आईडी, पासवर्ड या निजी तस्वीरें—सार्वजनिक चैटबॉट में न डालें। "फेडरेटेड लर्निंग" जैसी तकनीक निजी फाइलें बाहर भेजे बिना आपके फोन पर ही AI को सिखाती है।',
        topics: [
          {
            topicTitle: '1. अपना डिजिटल फुटप्रिंट समझना',
            explanation:
              'हर वेबसाइट विज़िट, सर्च और ऑनलाइन संदेश सर्वर पर निशान छोड़ता है, जिसे बाद में पूरी तरह मिटाना कठिन होता है।',
            example: 'सुरक्षित: "कक्षा 7 के गणित अभ्यास प्रश्न दें।" असुरक्षित: अपना पूरा पता और रोल नंबर लिखना।',
          },
          {
            topicTitle: '2. सार्वजनिक AI टूल्स में क्या कभी न लिखें?',
            explanation:
              'पूरा नाम, घर का पता, मोबाइल नंबर, पहचान पत्र संख्या, बैंक विवरण, पासवर्ड और निजी फोटो कभी साझा न करें।',
            example: 'कहानी या पत्र बनवाते समय असली नाम की जगह "[छात्र क]" जैसे सांकेतिक नाम लिखें।',
          },
          {
            topicTitle: '3. फेडरेटेड लर्निंग (Federated Learning): डेटा घर में रहे',
            explanation:
              'आपकी निजी तस्वीरों को बड़े सर्वर पर भेजने के बजाय मॉडल आपके फोन में आकर सीखता है और केवल एन्क्रिप्टेड गणितीय सुधार भेजता है।',
            example: 'स्मार्टफोन कीबोर्ड आपकी निजी चैट अपलोड किए बिना बेहतर शब्द सुझाव देना सीख जाता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: सुरक्षित बनाम असुरक्षित प्रॉम्प्ट जांच',
            scenario: 'छुट्टी का आवेदन पत्र लिखवाने के लिए AI का उपयोग।',
            howItWorks: '"[नाम] और [तिथि] के खाली स्थानों के साथ एक पत्र प्रारूप दें" लिखने से छात्र की निजता 100% सुरक्षित रहती है।',
          },
          {
            title: 'प्रदर्शन 2: अस्पतालों में फेडरेटेड लर्निंग',
            scenario: '5 शहरों के अस्पताल मरीज़ों के एक्स-रे बाहर भेजे बिना जांच AI बेहतर बनाना चाहते हैं।',
            howItWorks: 'हर अस्पताल स्थानीय स्तर पर मॉडल सुधारता है और केवल गुमनाम संख्यात्मक अपडेट साझा करता है।',
          },
        ],
        keyPoints: [
          'इंटरनेट गतिविधि से बनने वाला रिकॉर्ड निशान डिजिटल फुटप्रिंट कहलाता है।',
          'पता, फोन नंबर, पासवर्ड व पहचान पत्र (PII) सार्वजनिक AI को कभी न दें।',
          'अभ्यास करते समय [नाम] या [शहर] जैसे सुरक्षित प्लेसहोल्डर उपयोग करें।',
          'फेडरेटेड लर्निंग कच्चा निजी डेटा फोन पर ही सुरक्षित रखकर AI को सिखाती है।',
        ],
        summary:
          'डिजिटल सुरक्षा का अर्थ है सार्वजनिक चैटबॉट से निजी पहचान गोपनीय रखना और फेडरेटेड लर्निंग जैसे निजता-रक्षक ढांचों को अपनाना।',
        revision: {
          quickRecap: 'निजी डेटा गुप्त रखें • प्रॉम्प्ट में प्लेसहोल्डर चुनें • फेडरेटेड लर्निंग डेटा फोन में रखती है।',
          glossary: [
            { term: 'डिजिटल फुटप्रिंट', meaning: 'ऑनलाइन उपयोग से इंटरनेट पर छूटने वाले डेटा निशान।' },
            { term: 'PII (व्यक्तिगत पहचान)', meaning: 'नाम, पता, फोन, पासवर्ड या आईडी कार्ड जैसी निजी जानकारी।' },
            { term: 'फेडरेटेड लर्निंग', meaning: 'कच्चा डेटा सर्वर पर भेजे बिना डिवाइस के भीतर AI प्रशिक्षित करने की विधि।' },
          ],
          memoryTip: 'तीन ताले हमेशा बंद रखें: घर का पता, पासवर्ड राज़ और निजी फोटो!',
        },
        practiceActivity: {
          title: 'प्रॉम्प्ट से निजी जानकारी सुरक्षित हटाएं',
          steps: [
            'जन्मदिन कार्ड या यात्रा योजना बनाने का एक काल्पनिक प्रॉम्प्ट लिखें।',
            'असली नाम, स्कूल, पता व फोन काटकर उनकी जगह [मित्र], [शहर] लिखें।',
            'अभिभावकों के साथ मोबाइल ऐप के कैमरा व माइक अनुमतियों की जांच करें।',
          ],
          reflectionQuestion: 'चिकित्सा और विद्यालय के संवेदनशील रिकॉर्ड बचाने में फेडरेटेड लर्निंग विशेष रूप से क्यों उपयोगी है?',
        },
        visualCaption: 'सार्वजनिक क्लाउड में निजी फाइल भेजने बनाम डिवाइस के भीतर सुरक्षित फेडरेटेड लर्निंग ढाल।',
        visualAccessibilityDescription: 'चित्र जिसमें फोन के भीतर सुरक्षित बंद निजी डेटा और बाहर जाते हुए केवल एन्क्रिप्टेड मॉडल अपडेट दिखाए गए हैं।',
      },
    },
  },

  'ai-les-21': {
    lessonId: 'ai-les-21',
    classBand: 'Classes 5–10 · Media Literacy',
    diagramTitle: 'Deepfake Verification Checklist: Spot Synthetic Clues & Verify Sources',
    visualSteps: [
      { label: 'Step 1 · Visual & Audio Clues', detail: 'Check odd blinking, mismatched lip-sync, blurry hair edges, and weird hands.' },
      { label: 'Step 2 · Pause Before Sharing', detail: 'Urgent, shocking, or angry viral clips are often engineered to trick fast reactions.' },
      { label: 'Step 3 · Verify Trusted Sources', detail: 'Cross-check official portals, textbooks, and reputable journalism before believing.' },
    ],
    localized: {
      English: {
        title: 'Deepfakes, Disinformation & Critical Thinking',
        subtitle: 'Spotting AI-synthesized fake videos or voice clones and verifying facts critically',
        introduction:
          'Suppose a video appears online showing a famous scientist announcing "Gravity stops working tomorrow morning!"—their voice and face look surprisingly real. Would you forward it immediately? With modern AI capable of crafting realistic fake videos and voice clones called "Deepfakes", critical thinking is every student’s superpower!',
        simpleExplanation:
          'A Deepfake blends "deep learning" and "fake" to swap faces or clone voices onto videos of events that never happened. Dishonest actors use them to spread panic, scams, or rumors. Fortunately, you can defend yourself by inspecting visual glitches, noticing emotional clickbait traps, and cross-verifying claims across trusted official sources before trusting or forwarding.',
        topics: [
          {
            topicTitle: '1. What Are Deepfakes & Voice Clones?',
            explanation:
              'Using just a few seconds of someone’s real speech or face clips, generative models can synthesize a lookalike video speaking fake scripts.',
            example: 'Scam calls mimicking a relative’s voice asking urgently for OTPs or money transfers.',
          },
          {
            topicTitle: '2. Clues to Spot Synthetic Media',
            explanation:
              'Inspect blinking rhythms, stiff lip movement, blurry edges near glasses or earrings, unnatural lighting shadows, and robotic emotional cadence.',
            example: 'Hands showing six fingers, mismatched ear details, or words slightly out of sync with mouth movement.',
          },
          {
            topicTitle: '3. The STOP–CHECK–VERIFY Habit',
            explanation:
              'Never share sensational clips out of surprise or fear. Pause, look up trusted science/news institutions, and confirm with teachers or parents.',
            example: 'Checking ISRO’s official website or verified news outlets instead of trusting an unknown forward.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Fake Urgent Voice Call Defense',
            scenario: 'Someone calls sounding like a known person asking urgently for a secret banking PIN.',
            howItWorks: 'The listener remembers Deepfake voice scams, hangs up cleanly, and calls back the saved family phone number independently to verify.',
          },
          {
            title: 'Demonstration 2: Fact-Checking a Viral Science Claim',
            scenario: 'A flashy clip claims drinking blue soda charges mobile batteries.',
            howItWorks: 'Searching trusted science journals shows zero evidence; inspecting the video closely reveals warped shadows around fingers.',
          },
        ],
        keyPoints: [
          'Deepfakes use deep learning to synthesize realistic fake videos or cloned voices.',
          'Check subtle visual flaws: strange hands, blurry edges, odd blinking, or off-sync lips.',
          'Never forward shocking viral videos without verifying from multiple reputable sources.',
          'Critical thinking and source verification protect you from scams and misinformation.',
        ],
        summary:
          'Deepfakes make synthetic audio and video look convincingly real; practicing STOP–CHECK–VERIFY habits protects students and families from deception.',
        revision: {
          quickRecap: 'Deepfake = Deep Learning + Fake | Defense = STOP · INSPECT CLUES · VERIFY SOURCE.',
          glossary: [
            { term: 'Deepfake', meaning: 'Synthetic video, image, or voice recording generated by AI to impersonate a real person.' },
            { term: 'Disinformation', meaning: 'False or misleading content deliberately created and spread to deceive people.' },
            { term: 'Cross-Verification', meaning: 'Checking multiple independent, trustworthy sources before accepting a claim as true.' },
          ],
          memoryTip: 'Pause 10 seconds before hitting Forward: Check Eyes/Hands · Check Emotion Trap · Check Official Source!',
        },
        practiceActivity: {
          title: 'Build Your Family Fact-Check Rule Card',
          steps: [
            'Write 3 golden verification questions on an index card: (1) Who made this? (2) Why does it try to make me panic or click fast? (3) Do 2 trusted outlets confirm it?',
            'Inspect a magazine or educational illustration carefully for shadows, reflections, and natural hand posture.',
            'Share the Stop–Check–Verify habit with one younger sibling or grandparent at home!',
          ],
          reflectionQuestion: 'Why do scammers want listeners to react rapidly with panic or excitement before checking facts?',
        },
        visualCaption: 'Magnifying glass inspection of common Deepfake artifacts alongside the 3-step Stop–Check–Verify defense.',
        visualAccessibilityDescription: 'Infographic showing a suspect synthetic video frame inspected for odd blinking, lip-sync mismatch, and extra fingers, linked to a 3-step verification shield: Pause, Check Clues, Verify Source.',
      },
      Marathi: {
        title: 'डीपफेक (Deepfakes), चुकीची माहिती आणि चिकित्सक विचार',
        subtitle: 'बनावट AI व्हिडिओ व आवाज ओळखणे आणि तथ्यांची पडताळणी करण्याची पद्धत',
        introduction:
          'समजा इंटरनेटवर एक व्हिडिओ दिसला ज्यात प्रसिद्ध शास्त्रज्ञ म्हणत आहेत की "उद्या सकाळी गुरुत्वाकर्षण थांबेल!"—चेहरा आणि आवाज अगदी खऱ्यासारखा दिसतोय. तुम्ही तो लगेच पुढे पाठवाल का? आज AI इतके खरे वाटणारे बनावट व्हिडिओ व आवाज ("डीपफेक") बनवू शकतो की चिकित्सक विचार हीच प्रत्येक विद्यार्थ्याची खरी ढाल आहे!',
        simpleExplanation:
          '"डीप लर्निंग" आणि "फेक" मिळून "डीपफेक" (Deepfake) शब्द बनतो—ज्यामध्ये कोणाचाही चेहरा किंवा आवाज नकल करून कधीच न घडलेल्या गोष्टीचा व्हिडिओ बनवता येतो. फसवणूक करणारे लोक अफवा पसरवण्यासाठी याचा वापर करतात. यापासून वाचण्यासाठी व्हिडिओतील बारकावे तपासा, भावनेच्या भरात फॉरवर्ड करू नका आणि विश्वसनीय स्रोतांकडून खात्री करा.',
        topics: [
          {
            topicTitle: '१. डीपफेक व्हिडिओ आणि आवाज क्लोनिंग म्हणजे काय?',
            explanation:
              'कोणाच्याही काही सेकंदांच्या बोलण्यावरून किंवा फोटोंवरून जनरेटिव्ह AI अगदी तसाच बोलणारा बनावट व्हिडिओ तयार करू शकतो.',
            example: 'नातेवाईकाचा आवाज काढून फोनवर तातडीने पैसे किंवा OTP मागणारे फसवे कॉल.',
          },
          {
            topicTitle: '२. बनावट माध्यमांतील त्रुटी कशा ओळखाव्यात?',
            explanation:
              'पापण्यांची अनैसर्गिक उघडझाप, ओठ व आवाजातील फरक, चष्म्याजवळील पुसट कडा, विचित्र बोटे आणि कृत्रिम सावली नीट पाहा.',
            example: 'हाताला सहा बोटे दिसणे किंवा चेहऱ्याच्या कडा अचानक धूसर होणे.',
          },
          {
            topicTitle: '३. थांबा – तपासा – खात्री करा (STOP–CHECK–VERIFY)',
            explanation:
              'धक्कादायक किंवा भीतीदायक क्लिप त्वरित शेअर करू नका. थांबा, अधिकृत वेबसाइट किंवा विश्वसनीय बातम्यांत खात्री करा.',
            example: 'अनोळखी फॉरवर्डवर विश्वास न ठेवता थेट इस्रो (ISRO) किंवा शासकीय संकेतस्थळावर तपासणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: बनावट आवाज कॉलपासून बचाव',
            scenario: 'ओळखीच्या व्यक्तीसारख्या आवाजात तातडीने गुप्त पिन नंबर मागणारा फोन.',
            howItWorks: 'डीपफेक धोक्याची जाणीव ठेवून फोन बंद करायचा आणि सेव्ह केलेल्या खऱ्या नंबरवर परत फोन करून खात्री करायची.',
          },
          {
            title: 'प्रात्यक्षिक २: व्हायरल विज्ञान दाव्याची पडताळणी',
            scenario: 'निळ्या सरबताने मोबाईल चार्ज होतो असा खोटा व्हिडिओ.',
            howItWorks: 'विश्वसनीय विज्ञान पुस्तकांत शून्य पुरावा सापडतो आणि व्हिडिओत बोटांजवळील सावली तुटलेली दिसते.',
          },
        ],
        keyPoints: [
          'डीपफेक म्हणजे AI ने बनवलेले बनावट पण खऱ्यासारखे भासणारे व्हिडिओ वा आवाज.',
          'अनैसर्गिक पापण्या, ओठांची हालचाल, पुसट कडा व विचित्र हातांची तपासणी करा.',
          'धक्कादायक व्हायरल संदेश पडताळणीशिवाय कधीही पुढे पाठवू नका.',
          'स्रोत पडताळणी व चिकित्सक विचार फसवणुकीपासून तुमचे रक्षण करतात.',
        ],
        summary:
          'डीपफेक बनावट आवाज व दृश्ये खरी वाटायला लावतात; "थांबा – तपासा – खात्री करा" ही सवय विद्यार्थ्यांना व कुटुंबाला सुरक्षित ठेवते.',
        revision: {
          quickRecap: 'Deepfake = Deep Learning + Fake | उपाय = थांबा · त्रुटी तपासा · मूळ स्रोत पाहा.',
          glossary: [
            { term: 'डीपफेक (Deepfake)', meaning: 'खऱ्या व्यक्तीची नक्कल करण्यासाठी AI ने बनवलेला बनावट व्हिडिओ वा आवाज.' },
            { term: 'दिशाभूल (Disinformation)', meaning: 'लोकांना फसवण्यासाठी जाणूनबुजून पसरवलेली खोटी माहिती.' },
            { term: 'स्रोत पडताळणी', meaning: 'माहिती खरी मानण्यापूर्वी दोन विश्वसनीय ठिकाणांहून तपासून पाहणे.' },
          ],
          memoryTip: 'फॉरवर्ड दाबण्यापूर्वी १० सेकंद थांबा: डोळे-हात तपासा · घाईचा सापळा ओळखा · अधिकृत स्रोत पाहा!',
        },
        practiceActivity: {
          title: 'कुटुंबासाठी तथ्य-तपासणी नियम कार्ड बनवा',
          steps: [
            'कागदावर ३ प्रश्न लिहा: (१) हे कोणी बनवले? (२) यात घाई किंवा भीती का दाखवली आहे? (३) दोन अधिकृत स्रोतांत याची खात्री आहे का?',
            'घरातील चित्रांतील प्रकाश, सावली व हातांच्या रचनेचे बारकाईने निरीक्षण करा.',
            'ही "थांबा – तपासा – खात्री करा" सवय आजी-आजोबांना किंवा लहान भावंडांना समजावून सांगा!',
          ],
          reflectionQuestion: 'फसवणूक करणारे लोक सत्य तपासण्याआधीच लोकांनी घाईने वा भावनिक होऊन प्रतिक्रिया द्यावी अशी अपेक्षा का ठेवतात?',
        },
        visualCaption: 'डीपफेक व्हिडिओतील त्रुटी भिंगातून तपासणे आणि ३-पायऱ्यांची तथ्य-पडताळणी ढाल.',
        visualAccessibilityDescription: 'आकृतीमध्ये संशयास्पद व्हिडिओ फ्रेममधील ओठ-सिंक व हातांची त्रुटी तपासून ३-पायरी सुरक्षा प्रक्रिया दाखवली आहे.',
      },
      Hindi: {
        title: 'डीपफेक (Deepfakes), भ्रामक सूचना और आलोचनात्मक सोच',
        subtitle: 'AI से बने नकली वीडियो या क्लोन आवाज़ की पहचान करना और तथ्यों की जांच करना',
        introduction:
          'मान लीजिए इंटरनेट पर एक वीडियो दिखता है जिसमें कोई प्रसिद्ध वैज्ञानिक कह रहा हो, "कल सुबह पृथ्वी का गुरुत्वाकर्षण बंद हो जाएगा!"—चेहरा और आवाज़ बिल्कुल असली लगते हैं। क्या आप इसे तुरंत फॉरवर्ड कर देंगे? आज AI इतने सजीव नकली वीडियो व आवाज़ ("डीपफेक") बना सकता है कि तर्कपूर्ण सोच हर छात्र की सबसे बड़ी सुरक्षा है!',
        simpleExplanation:
          '"डीप लर्निंग" और "फेक" को जोड़कर "डीपफेक" (Deepfake) बनता है—जिससे किसी भी व्यक्ति का चेहरा बदलकर या आवाज़ की नकल करके झूठे वीडियो बनाए जा सकते हैं। धोखेबाज़ इनका उपयोग अफवाहें या ठगी फैलाने में करते हैं। बचाव के लिए दृश्य त्रुटियां जांचें, भावनात्मक जल्दबाज़ी से बचें और भरोसेमंद स्रोतों से सत्य की पुष्टि करें।',
        topics: [
          {
            topicTitle: '1. डीपफेक और वॉइस क्लोनिंग क्या हैं?',
            explanation:
              'किसी की कुछ सेकंड की असली आवाज़ या चेहरे की तस्वीर से जनरेटिव AI उसकी हूबहू नकल करते हुए नया वीडियो रच सकता है।',
            example: 'रिश्तेदार की आवाज़ की नकल करके फोन पर अचानक पैसे या OTP मांगने वाले ठगी कॉल।',
          },
          {
            topicTitle: '2. नकली मीडिया के सुराग कैसे पहचानें?',
            explanation:
              'अजीब ढंग से पलक झपकना, होंठों और शब्दों में बेमेल, चश्मे या बालों के पास धुंधले किनारे और असामान्य उंगलियां ध्यान से देखें।',
            example: 'हाथ में छह उंगलियां दिखना या बोलने के साथ मुंह के हिलने में अंतर होना।',
          },
          {
            topicTitle: '3. रुकें – जांचें – पुष्टि करें (STOP–CHECK–VERIFY)',
            explanation:
              'सनसनीखेज क्लिप देखकर घबराहट में आगे न भेजें। रुकें, आधिकारिक वेबसाइट या विश्वसनीय समाचार माध्यमों से जांचें।',
            example: 'अनजान फॉरवर्ड पर भरोसा करने के बजाय ISRO या आधिकारिक विज्ञान पोर्टल पर देखना।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: नकली आपातकालीन कॉल से बचाव',
            scenario: 'कोई परिचित की आवाज़ में तुरंत गुप्त बैंक पिन मांगता है।',
            howItWorks: 'डीपफेक धोखाधड़ी याद रखकर कॉल काटें और अपने फोन में पहले से सेव असली नंबर पर वापस कॉल करके जांचें।',
          },
          {
            title: 'प्रदर्शन 2: वायरल विज्ञान दावे की जांच',
            scenario: 'एक वीडियो दावा करता है कि नीला पेय डालने से मोबाइल बैटरी चार्ज हो जाती है।',
            howItWorks: 'भरोसेमंद विज्ञान पुस्तकों में कोई प्रमाण नहीं मिलता और वीडियो ध्यान से देखने पर उंगलियों के पास धुंधलापन दिखता है।',
          },
        ],
        keyPoints: [
          'डीपफेक गहन लर्निंग से बने यथार्थवादी दिखने वाले नकली वीडियो या क्लोन ऑडियो होते हैं।',
          'अस्वाभाविक आंखें, होंठ-सिंक की गड़बड़ी, धुंधले किनारे और अजीब हाथ जांचें।',
          'सनसनीखेज वायरल सामग्री को बिना सत्यापन कभी आगे न बढ़ाएं।',
          'तथ्य-जांच और विश्वसनीय स्रोत मिलान ठगी व अफवाहों से बचाते हैं।',
        ],
        summary:
          'डीपफेक नकली ऑडियो-वीडियो को असली जैसा दिखाते हैं; "रुकें – जांचें – पुष्टि करें" की आदत छात्रों और परिवारों को सुरक्षित रखती है।',
        revision: {
          quickRecap: 'Deepfake = Deep Learning + Fake | बचाव = रुकें · सुराग देखें · स्रोत जाँचें।',
          glossary: [
            { term: 'डीपफेक (Deepfake)', meaning: 'असली व्यक्ति की नकल दिखाने वाला AI-निर्मित नकली वीडियो या ऑडियो।' },
            { term: 'भ्रामक प्रचार (Disinformation)', meaning: 'लोगों को गुमराह करने के लिए जानबूझकर फैलाई गई झूठी खबर।' },
            { term: 'क्रॉस-वेरिफिकेशन', meaning: 'सत्य मानने से पहले कई विश्वसनीय स्रोतों से मिलान करना।' },
          ],
          memoryTip: 'फॉरवर्ड दबाने से पहले 10 सेकंड रुकें: आंख-हाथ देखें · भावना का जाल पहचानें · आधिकारिक स्रोत परखें!',
        },
        practiceActivity: {
          title: 'परिवार के लिए तथ्य-जांच नियम कार्ड बनाएं',
          steps: [
            'कागज पर 3 सवाल लिखें: (1) इसे किसने जारी किया? (2) क्या यह डराकर जल्दी क्लिक करवाना चाहता है? (3) क्या 2 भरोसेमंद स्रोत इसे सही मानते हैं?',
            'पत्रिका के चित्रों में रोशनी, परछाई और हाथों की प्राकृतिक बनावट का अभ्यास करें।',
            'यह रुकें–जांचें–पुष्टि करें नियम घर के छोटे भाई-बहन या दादा-दादी को सिखाएं!',
          ],
          reflectionQuestion: 'धोखेबाज़ लोग क्यों चाहते हैं कि दर्शक तथ्यों की जांच करने से पहले ही डर या उत्साह में प्रतिक्रिया दे दें?',
        },
        visualCaption: 'लेंस से डीपफेक त्रुटियों की जांच और 3-चरणीय रुकें–जांचें–पुष्टि करें सुरक्षा ढाल।',
        visualAccessibilityDescription: 'चित्र जिसमें संदिग्ध वीडियो फ्रेम में होंठ-सिंक व उंगली की त्रुटि की जांच और 3-चरणीय सत्यापन प्रक्रिया दर्शाई गई है।',
      },
    },
  },

  'ai-les-22': {
    lessonId: 'ai-les-22',
    classBand: 'Classes 6–10 · Future Careers',
    diagramTitle: 'AI Career Team Map: Data Scientists, ML Engineers, Ethicists & Domain Experts',
    visualSteps: [
      { label: 'Step 1 · Data Scientist', detail: 'Collects, cleans, and discovers meaningful statistical trends inside raw datasets.' },
      { label: 'Step 2 · ML & Robotics Engineer', detail: 'Writes scalable code to train neural models and deploy reliable software/robots.' },
      { label: 'Step 3 · Ethicist & Domain Lead', detail: 'Doctors, teachers, and ethicists ensure fairness, safety, and real-world value.' },
    ],
    localized: {
      English: {
        title: 'Key Roles in the AI Ecosystem',
        subtitle: 'Exploring diverse career paths from coding engineers to healthcare and ethics leaders',
        introduction:
          'When you hear "AI career", do you picture only someone typing dark green code late at night? Think again! Building safe, helpful AI takes an entire team of specialists—including data detectives, doctors, school teachers, artists, robotics builders, and fairness guardians!',
        simpleExplanation:
          'Creating a single smart healthcare or education app brings many talents together. Data Scientists organize raw information and discover hidden trends. Machine Learning Engineers design, train, and deploy fast neural networks. AI Ethicists check fairness and privacy. Meanwhile, Domain Experts—doctors, farmers, musicians, or teachers—guide the whole team on what problems truly matter.',
        topics: [
          {
            topicTitle: '1. Data Scientists & Machine Learning Engineers',
            explanation:
              'Data Scientists act like detectives turning messy spreadsheets into clean insights, while ML Engineers build the code pipelines that train and run models reliably for millions of users.',
            example: 'Cleaning weather station records so an ML model predicts regional monsoon rainfall accurately.',
          },
          {
            topicTitle: '2. AI Ethicists & Policy Guardians',
            explanation:
              'AI Ethicists audit systems for fairness, child safety, data privacy, and legal compliance so powerful technology respects human dignity.',
            example: 'Testing whether an educational tool translates clearly across Marathi, Hindi, and regional languages alike.',
          },
          {
            topicTitle: '3. Domain Experts: Every Field Needs AI Thinkers',
            explanation:
              'A doctor designing radiology helpers, a farmer optimizing crop irrigation, or a teacher crafting adaptive quizzes are indispensable AI co-builders.',
            example: 'Indian agricultural scientists working with drone vision engineers to detect crop pests early.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Launching a Smart Crop Doctor App',
            scenario: 'Four specialists team up to help rural farmers inspect leaf health via phone camera.',
            howItWorks: 'The Farmer/Agronomist labels diseases, the Data Scientist balances regional leaf photos, the ML Engineer shrinks the model to run offline, and the Ethicist ensures farmer data stays private.',
          },
          {
            title: 'Demonstration 2: Building an Accessible Classroom Reader',
            scenario: 'Helping visually impaired students study science textbooks effortlessly.',
            howItWorks: 'Special-education teachers define clear phrasing while speech engineers tune crisp local-accent narration.',
          },
        ],
        keyPoints: [
          'The AI ecosystem needs diverse roles—far beyond pure computer coding alone.',
          'Data Scientists clean data and uncover insights; ML Engineers train and deploy models.',
          'AI Ethicists safeguard fairness, transparency, and privacy protections.',
          'Doctors, teachers, farmers, and designers shape how AI solves real human problems.',
        ],
        summary:
          'Modern AI careers bring together Data Scientists, Machine Learning Engineers, AI Ethicists, and Domain Experts collaborating to solve meaningful real-world challenges.',
        revision: {
          quickRecap: 'Clean Data (Scientist) + Build Models (ML Engineer) + Keep Fair (Ethicist) + Real Purpose (Domain Expert).',
          glossary: [
            { term: 'Machine Learning Engineer', meaning: 'Software specialist who designs, trains, optimizes, and deploys AI models in products.' },
            { term: 'Data Scientist', meaning: 'Analyst who prepares data, runs statistical tests, and discovers actionable trends.' },
            { term: 'AI Ethicist', meaning: 'Specialist ensuring AI applications stay safe, fair, unbiased, and privacy-respecting.' },
          ],
          memoryTip: 'Like building a movie: Story Lead (Domain Expert) + Cinematographer (Data Scientist) + Editor (ML Engineer) + Safety Reviewer (Ethicist)!',
        },
        practiceActivity: {
          title: 'Design Your Own 4-Role AI Dream Team',
          steps: [
            'Pick one problem in your school or town (like reducing school bus traffic or saving water).',
            'Assign each of the 4 AI roles (Data Scientist, ML Engineer, Ethicist, Domain Expert) one clear task on paper.',
            'Underline which of those 4 roles excites YOUR personal strengths the most!',
          ],
          reflectionQuestion: 'Why would an engineering team struggle if it built an educational app without consulting a single teacher or student?',
        },
        visualCaption: 'Collaborative 4-pillar team ecosystem connecting Data Scientists, ML Engineers, AI Ethicists, and Domain Experts.',
        visualAccessibilityDescription: 'Network map showing four interconnected specialist hubs—Data Scientist, ML Engineer, AI Ethicist, and Domain Expert—all pointing into a central Real-World AI Solution.',
      },
      Marathi: {
        title: 'AI क्षेत्रातील प्रमुख करिअर संधी आणि भूमिका',
        subtitle: 'डेटा सायंटिस्ट, ML इंजिनिअर, AI नीतिशास्त्रज्ञ आणि विविध क्षेत्रातील तज्ज्ञांचा सहभाग',
        introduction:
          '"AI मधील करिअर" ऐकताच तुमच्या डोळ्यासमोर फक्त रात्रभर कोडिंग करणारी व्यक्ती येते का? तसे मुळीच नाही! सुरक्षित व उपयोगी AI प्रणाली तयार करण्यासाठी डेटा तज्ज्ञ, शिक्षक, डॉक्टर, शेतकरी, कलाकार, रोबोटिक्स इंजिनिअर आणि नैतिक सल्लागार अशा अख्ख्या टीमची गरज असते!',
        simpleExplanation:
          'एकच उपयुक्त आरोग्य किंवा शिक्षण अॅप बनवताना चार प्रमुख भूमिका एकत्र येतात. डेटा सायंटिस्ट विस्कळीत माहिती स्वच्छ करून अर्थपूर्ण कल शोधतो. मशीन लर्निंग इंजिनिअर वेगाने शिकणारी न्यूरल मॉडेल्स बांधतो. AI नीतिशास्त्रज्ञ (Ethicist) निष्पक्षता व गोपनीयता तपासतो. तर डॉक्टर, शिक्षक किंवा शेतकरी हे तज्ज्ञ AI ने नेमकी कोणती समस्या सोडवावी याची दिशा देतात.',
        topics: [
          {
            topicTitle: '१. डेटा सायंटिस्ट आणि मशीन लर्निंग इंजिनिअर',
            explanation:
              'डेटा सायंटिस्ट माहितीतील नमुने शोधणारा गुप्तहेर असतो, तर ML इंजिनिअर ती मॉडेल्स प्रत्यक्ष वापरकर्त्यांपर्यंत पोहोचवणारा कोड लिहितो.',
            example: 'हवामान नोंदी स्वच्छ करून पावसाचा अचूक अंदाज वर्तवणारी प्रणाली तयार करणे.',
          },
          {
            topicTitle: '२. AI नीतिशास्त्रज्ञ (AI Ethicist) आणि सुरक्षा रक्षक',
            explanation:
              'कोणत्याही गटावर अन्याय होऊ नये, बालकांची सुरक्षितता राहावी आणि वैयक्तिक डेटा सुरक्षित असावा याची ते तपासणी करतात.',
            example: 'शिक्षण अॅप मराठी, हिंदी व इंग्रजी या तिन्ही भाषांत समान दर्जाचे काम करते का ते पाहणे.',
          },
          {
            topicTitle: '३. क्षेत्रतज्ज्ञ (Domain Experts): प्रत्येक क्षेत्रात AI संधी',
            explanation:
              'डॉक्टर, शिक्षक, कृषी शास्त्रज्ञ, संगीतकार आणि पर्यावरण तज्ज्ञ हे सर्वजण आपल्या क्षेत्रातील AI उपकरणांचे मुख्य मार्गदर्शक असतात.',
            example: 'ड्रोन कॅमेऱ्याने पिकावरील कीड लवकर शोधण्यासाठी कृषी तज्ज्ञ व इंजिनिअर यांचे एकत्र काम.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: स्मार्ट पीक-डॉक्टर अॅपची टीम',
            scenario: 'शेतकऱ्यांना मोबाईल फोटोवरून पानांवरील रोग ओळखण्यास मदत करणे.',
            howItWorks: 'कृषी तज्ज्ञ रोग ओळखतो, डेटा सायंटिस्ट फोटो संतुलित करतो, ML इंजिनिअर ऑफलाइन चालणारे मॉडेल बनवतो आणि नीतिशास्त्रज्ञ शेतकऱ्याचा डेटा सुरक्षित ठेवतो.',
          },
          {
            title: 'प्रात्यक्षिक २: सर्वसमावेशक वाचन सहाय्यक',
            scenario: 'दृष्टिहीन विद्यार्थ्यांसाठी विज्ञानाची पुस्तके सोप्या आवाजात उपलब्ध करणे.',
            howItWorks: 'विशेष शिक्षण तज्ज्ञ स्पष्ट मजकूर घडवतात आणि ऑडिओ इंजिनिअर्स सुस्पष्ट प्रादेशिक आवाज जोडतात.',
          },
        ],
        keyPoints: [
          'AI क्षेत्रात केवळ कोडिंगच नव्हे तर विविध भूमिकांची मोठी गरज असते.',
          'डेटा सायंटिस्ट माहितीचे विश्लेषण करतो तर ML इंजिनिअर मॉडेल प्रशिक्षित करतो.',
          'AI नीतिशास्त्रज्ञ निष्पक्षता, गोपनीयता व सुरक्षा निश्चित करतात.',
          'शिक्षक, डॉक्टर, कलाकार आणि शेतकरी खऱ्या समस्यांची दिशा ठरवतात.',
        ],
        summary:
          'डेटा सायंटिस्ट, ML इंजिनिअर्स, AI नीतिशास्त्रज्ञ आणि विविध क्षेत्रातील तज्ज्ञ मिळून खऱ्या जगातील समस्या सोडवतात.',
        revision: {
          quickRecap: 'स्वच्छ डेटा (Scientist) + मॉडेल घडण (ML Engineer) + न्याय-सुरक्षा (Ethicist) + खरा उद्देश (Domain Expert).',
          glossary: [
            { term: 'मशीन लर्निंग इंजिनिअर', meaning: 'AI मॉडेल्स डिझाइन, प्रशिक्षित आणि प्रत्यक्ष वापरण्यायोग्य बनवणारा अभियंता.' },
            { term: 'डेटा सायंटिस्ट', meaning: 'मोठ्या डेटामधून सांख्यिकीय कल व अर्थपूर्ण माहिती शोधणारा तज्ज्ञ.' },
            { term: 'AI नीतिशास्त्रज्ञ', meaning: 'AI प्रणाली सुरक्षित, गोपनीय व पक्षपातरहित राहील याची खात्री करणारा मार्गदर्शक.' },
          ],
          memoryTip: 'जसा चित्रपट बनतो: कथा लेखक (Domain Expert) + कॅमेरामॅन (Data Scientist) + संपादक (ML Engineer) + प्रमाणपत्र तपासनीस (Ethicist)!',
        },
        practiceActivity: {
          title: 'तुमची ४ जणांची ड्रीम AI टीम तयार करा',
          steps: [
            'शाळा किंवा गावातील एक समस्या निवडा (उदा. पाण्याची बचत किंवा बस वेळापत्रक).',
            'कागदावर चारही भूमिकांना (Data Scientist, ML Engineer, Ethicist, Domain Expert) एकेक जबाबदारी वाटून द्या.',
            'यातील कोणती भूमिका तुमच्या आवडीशी सर्वात जास्त जुळते ते अधोरेखित करा!',
          ],
          reflectionQuestion: 'एकाही शिक्षकाचा किंवा विद्यार्थ्याचा सल्ला न घेता बनवलेले शिक्षण अॅप का यशस्वी होणार नाही?',
        },
        visualCaption: 'डेटा सायंटिस्ट, ML इंजिनिअर, AI नीतिशास्त्रज्ञ आणि क्षेत्रतज्ज्ञ यांना जोडणारा सहकार्य आराखडा.',
        visualAccessibilityDescription: 'आकृतीमध्ये डेटा सायंटिस्ट, ML इंजिनिअर, नीतिशास्त्रज्ञ आणि क्षेत्रतज्ज्ञ हे चार स्तंभ एका मध्यवर्ती उपायाला जोडलेले दाखवले आहेत.',
      },
      Hindi: {
        title: 'AI पारिस्थितिकी तंत्र में प्रमुख करियर भूमिकाएं',
        subtitle: 'डेटा साइंटिस्ट, ML इंजीनियर, AI नीति विशेषज्ञ और विविध क्षेत्र विशेषज्ञों की टीम',
        introduction:
          'जब आप "AI करियर" सुनते हैं, तो क्या आपके मन में केवल देर रात कोड टाइप करता कोई व्यक्ति आता है? बिल्कुल नहीं! सुरक्षित और मददगार AI बनाने के लिए एक पूरी टीम चाहिए—जिसमें डेटा विशेषज्ञ, डॉक्टर, शिक्षक, कलाकार, रोबोट निर्माता और निष्पक्षता के संरक्षक शामिल होते हैं!',
        simpleExplanation:
          'एक स्मार्ट स्वास्थ्य या शिक्षा ऐप बनाने में कई प्रतिभाएं जुटती हैं। डेटा साइंटिस्ट अव्यवस्थित जानकारी को साफ करके छिपे पैटर्न खोजते हैं। मशीन लर्निंग इंजीनियर तेज़ न्यूरल मॉडल कोड और प्रशिक्षित करते हैं। AI नीति विशेषज्ञ (Ethicist) सुरक्षा व न्याय परखते हैं। वहीं डॉक्टर, किसान या शिक्षक जैसे क्षेत्र विशेषज्ञ बताते हैं कि असली समस्या क्या है।',
        topics: [
          {
            topicTitle: '1. डेटा साइंटिस्ट और मशीन लर्निंग इंजीनियर',
            explanation:
              'डेटा साइंटिस्ट जासूस की तरह आंकड़ों से निष्कर्ष निकालते हैं, जबकि ML इंजीनियर करोड़ों लोगों के लिए मॉडल प्रशिक्षित व तैनात करते हैं।',
            example: 'मौसम केंद्र के आंकड़े साफ करके मानसूनी वर्षा का सटीक पूर्वानुमान मॉडल बनाना।',
          },
          {
            topicTitle: '2. AI नीति विशेषज्ञ (AI Ethicist) और सुरक्षा प्रहरी',
            explanation:
              'ये विशेषज्ञ जांचते हैं कि प्रणाली किसी वर्ग के प्रति भेदभाव न करे, बच्चों के लिए सुरक्षित रहे और निजता का सम्मान करे।',
            example: 'यह परखना कि शिक्षा ऐप अंग्रेजी, हिंदी और मराठी तीनों में बराबर सटीक सेवा दे।',
          },
          {
            topicTitle: '3. क्षेत्र विशेषज्ञ (Domain Experts): हर विषय में भूमिका',
            explanation:
              'रेडियोलॉजी में मदद करने वाले डॉक्टर, सिंचाई सुधारने वाले कृषि वैज्ञानिक और पाठ्यक्रम गढ़ने वाले शिक्षक अपरिहार्य AI सह-निर्माता हैं।',
            example: 'फसल कीट पहचानने के लिए कृषि वैज्ञानिकों और ड्रोन विज़न इंजीनियरों की साझेदारी।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: स्मार्ट फसल-चिकित्सक ऐप टीम',
            scenario: 'किसानों को फोन कैमरे से पत्ती के रोग पहचानने में मदद करना।',
            howItWorks: 'कृषि विशेषज्ञ रोग चिह्नित करते हैं, डेटा साइंटिस्ट फोटो संतुलित करते हैं, ML इंजीनियर हल्का ऑफलाइन मॉडल बनाते हैं और एथिसिस्ट किसान डेटा सुरक्षित रखते हैं।',
          },
          {
            title: 'प्रदर्शन 2: सुगम कक्षा पठन सहायक',
            scenario: 'दृष्टिबाधित छात्रों के लिए विज्ञान अध्याय स्पष्ट आवाज़ में उपलब्ध कराना।',
            howItWorks: 'विशेष शिक्षा शिक्षक सरल व्याख्या लिखते हैं और स्पीच इंजीनियर स्वाभाविक स्थानीय आवाज़ जोड़ते हैं।',
          },
        ],
        keyPoints: [
          'AI जगत को कोडिंग के अलावा कई विविध प्रतिभाओं की आवश्यकता होती है।',
          'डेटा साइंटिस्ट आंकड़े सुलझाते हैं; ML इंजीनियर मॉडल प्रशिक्षित व लागू करते हैं।',
          'AI नीति विशेषज्ञ निष्पक्षता, पारदर्शिता और डेटा निजता की रक्षा करते हैं।',
          'डॉक्टर, शिक्षक, किसान और कलाकार तय करते हैं कि AI किस मानवीय लक्ष्य को साधे।',
        ],
        summary:
          'आधुनिक AI करियर डेटा साइंटिस्ट, ML इंजीनियर, नीति विशेषज्ञ और डोमेन विशेषज्ञों के सामूहिक प्रयास से वास्तविक समस्याएं सुलझाते हैं।',
        revision: {
          quickRecap: 'साफ डेटा (Scientist) + मॉडल निर्माण (ML Engineer) + न्याय-सुरक्षा (Ethicist) + असली उद्देश्य (Domain Expert)।',
          glossary: [
            { term: 'मशीन लर्निंग इंजीनियर', meaning: 'AI मॉडल को डिज़ाइन, प्रशिक्षित और उत्पादों में लागू करने वाला विशेषज्ञ।' },
            { term: 'डेटा साइंटिस्ट', meaning: 'विशाल आंकड़ों की सफाई व सांख्यिकीय विश्लेषण कर उपयोगी तथ्य खोजने वाला विशेषज्ञ।' },
            { term: 'AI नीति विशेषज्ञ', meaning: 'प्रणाली को सुरक्षित, निष्पक्ष और निजता-अनुकूल बनाए रखने वाला मार्गदर्शक।' },
          ],
          memoryTip: 'फिल्म निर्माण की तरह समझें: कहानी विशेषज्ञ (Domain) + कैमरामैन (Data) + संपादक (ML Engineer) + सेंसर बोर्ड (Ethicist)!',
        },
        practiceActivity: {
          title: 'अपनी 4-सदस्यीय AI ड्रीम टीम डिज़ाइन करें',
          steps: [
            'अपने स्कूल या शहर की एक समस्या चुनें (जैसे पानी की बर्बादी रोकना या बस समय सुधारना)।',
            'कागज पर चारों भूमिकाओं (डेटा साइंटिस्ट, ML इंजीनियर, नीति विशेषज्ञ, क्षेत्र विशेषज्ञ) का एक-एक कार्य लिखें।',
            'रेखांकित करें कि इनमें से कौन-सी भूमिका आपकी रुचि से सबसे ज्यादा मेल खाती है!',
          ],
          reflectionQuestion: 'यदि कोई टेक टीम एक भी शिक्षक या छात्र से पूछे बिना पढ़ाई का ऐप बनाए, तो उसमें क्या कमियां रह जाएंगी?',
        },
        visualCaption: 'डेटा साइंटिस्ट, ML इंजीनियर, AI नीति विशेषज्ञ और क्षेत्र विशेषज्ञों का चार-स्तंभी सहयोग नेटवर्क।',
        visualAccessibilityDescription: 'चित्र जिसमें चार परस्पर जुड़े विशेषज्ञ केंद्र एक केंद्रीय वास्तविक जीवन AI समाधान का निर्माण करते दर्शाए गए हैं।',
      },
    },
  },

  'ai-les-23': {
    lessonId: 'ai-les-23',
    classBand: 'Classes 3–10 · School Foundations',
    diagramTitle: 'School Subjects Bridge: Math, Science & Languages Power Modern AI',
    visualSteps: [
      { label: 'Step 1 · Mathematics', detail: 'Vectors, probability, graphs, and algebra power every neural weight inside AI.' },
      { label: 'Step 2 · Science & Experiment', detail: 'Hypothesize, test systematically, measure errors, and debug experiments like a scientist.' },
      { label: 'Step 3 · Languages (En/Mr/Hi)', detail: 'Clear reading and grammar empower prompt engineering, teamwork, and clean code.' },
    ],
    localized: {
      English: {
        title: 'Foundational School Subjects for Future Tech Leaders',
        subtitle: 'How school Mathematics, Science, and Languages connect directly to real AI careers',
        introduction:
          'Have you ever wondered during math or grammar period: "When will I ever use fractions, graphs, or good sentence writing in modern technology?" The surprising truth is that every single breakthrough in Artificial Intelligence stands directly on top of the school subjects you study right now!',
        simpleExplanation:
          'Look inside any AI robot or language assistant and you will find three classroom pillars holding it up. Mathematics gives AI probability ("how likely is this picture a mango?") and matrices (image pixel grids). Science teaches the experimental method of testing hypotheses and fixing bugs calmly. Languages—English, Marathi, and Hindi—build clear thinking, prompt engineering, and teamwork.',
        topics: [
          {
            topicTitle: '1. Mathematics: The Core Language of AI',
            explanation:
              'Decimals, ratios, percentages, coordinates, statistics, and matrices form every layer of neural networks and computer graphics.',
            example: 'When an image classifier says "92% Lion, 8% Leopard", it is calculating real probability scores!',
          },
          {
            topicTitle: '2. Science: The Habit of Testing & Debugging',
            explanation:
              'Science trains you to observe carefully, form a hypothesis, change one variable at a time, and learn from failed trials—which is identical to training AI models.',
            example: 'Just like testing whether plants grow faster in sunlight, engineers test why a model misread handwritten 3s vs. 8s.',
          },
          {
            topicTitle: '3. Languages (English, Marathi & Hindi): Precision & Empathy',
            explanation:
              'Strong vocabulary, grammar, and reading comprehension let you write unambiguous prompts, clear code documentation, and inclusive regional voice tools.',
            example: 'Writing a crystal-clear 4-pillar prompt relies directly on strong grammar and clear logical expression.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Classroom Coordinate Graph = Computer Vision',
            scenario: 'Plotting points (x, y) on graph paper in Class 6–8 Math.',
            howItWorks: 'Bounding boxes around pedestrians in self-driving cars use the exact same (x, y) width and height coordinate formulas!',
          },
          {
            title: 'Demonstration 2: Science Experiment Notebook = Model Log',
            scenario: 'Recording observations neatly in a school science practical journal.',
            howItWorks: 'AI researchers keep identical experiment tables tracking how changing one training setting improves accuracy.',
          },
        ],
        keyPoints: [
          'Mathematics (probability, percentages, graphs, matrices) drives every AI computation.',
          'Science teaches systematic testing, observation, and calm error debugging.',
          'Language mastery strengthens communication, teamwork, and high-quality Prompt Engineering.',
          'Every school subject builds transferable habits needed by future inventors.',
        ],
        summary:
          'School Mathematics, Science, and Languages are not separate from technology—they are the direct building blocks powering AI, robotics, and engineering.',
        revision: {
          quickRecap: 'Math (Probability & Grids) + Science (Test & Observe) + Languages (Clear Prompts & Docs) = Tech Leader.',
          glossary: [
            { term: 'Probability', meaning: 'Mathematical measure (0% to 100%) expressing how likely an event or prediction is.' },
            { term: 'Coordinate Geometry', meaning: 'System using (x, y) numbers to pinpoint exact locations on screens or maps.' },
            { term: 'Hypothesis', meaning: 'A testable scientific idea checked through careful experiments and observations.' },
          ],
          memoryTip: 'Math = AI’s Engine | Science = AI’s Testing Lab | Languages = AI’s Steering Wheel!',
        },
        practiceActivity: {
          title: 'Connect Today’s Homework to an AI Superpower',
          steps: [
            'Open today’s school timetable and pick one Math, one Science, and one Language topic you studied this week.',
            'Next to each topic, write one way an AI engineer or robotics builder uses that exact skill.',
            'Try plotting a 5×5 box on graph paper to draw a smiling robot using (x, y) coordinates!',
          ],
          reflectionQuestion: 'Why does knowing both regional languages (Marathi/Hindi) and English help build better technology for India?',
        },
        visualCaption: 'Three school subject bridges—Mathematics, Science, and Languages—converging into modern AI capability.',
        visualAccessibilityDescription: 'Bridge architecture showing Mathematics (probability, coordinates), Science (hypothesis testing), and Languages (English, Marathi, Hindi prompts) rising into a unified AI Technology Hub.',
      },
      Marathi: {
        title: 'भविष्यातील तंत्रज्ञान नेत्यांसाठी पायाभूत शालेय विषय',
        subtitle: 'शाळेतील गणित, विज्ञान आणि भाषा थेट AI व आधुनिक तंत्रज्ञानाशी कशा जोडलेल्या आहेत',
        introduction:
          'गणिताचा किंवा व्याकरणाचा तास सुरू असताना कधी मनात विचार आला आहे का—"अपूर्णांक, आलेख किंवा अचूक वाक्यरचना पुढे तंत्रज्ञानात कुठे कामास येणार?" आश्चर्य वाटेल, पण कृत्रिम बुद्धिमत्तेचा प्रत्येक महान शोध तुम्ही आज शाळेत शिकत असलेल्या विषयांच्या मजबूत पायावरच उभा आहे!',
        simpleExplanation:
          'कोणत्याही AI रोबोट किंवा स्मार्ट अॅपच्या मुळाशी तीन शालेय स्तंभ असतात. गणित AI ला संभाव्यता ("हे चित्र आंब्याचे असण्याची शक्यता किती?") आणि आलेख-कोष्टके देते. विज्ञान निरीक्षण करून प्रयोग तपासण्याची व चुका सुधारण्याची शिस्त शिकवते. तर इंग्रजी, मराठी व हिंदी या भाषा अचूक विचार, प्रॉम्प्ट लेखन आणि संघकार्य मजबूत करतात.',
        topics: [
          {
            topicTitle: '१. गणित: AI ची मूळ कार्यभाषा',
            explanation:
              'दशांश, टक्केवारी, गुणोत्तर, आलेख निर्देशांक (x, y) आणि सांख्यिकी हे सर्व न्यूरल नेटवर्क्सच्या प्रत्येक थरात वापरले जातात.',
            example: 'इमेज मॉडेल जेव्हा "९२% सिंह, ८% चित्ता" दाखवते, तेव्हा ती प्रत्यक्ष गणितातील संभाव्यता (Probability) असते!',
          },
          {
            topicTitle: '२. विज्ञान: प्रयोगशीलता आणि चुका सुधारणे (Debugging)',
            explanation:
              'गृहीतक मांडणे, एका वेळी एक बदल करून तपासणे आणि प्रयोगातून शिकणे हीच वैज्ञानिक पद्धत मॉडेल सुधारताना वापरली जाते.',
            example: 'रोपाची वाढ तपासण्यासारखेच ३ आणि ८ या अंकांमधील गोंधळ प्रयोगाने दुरुस्त करणे.',
          },
          {
            topicTitle: '३. भाषा (मराठी, हिंदी, इंग्रजी): अचूक संवाद व तर्क',
            explanation:
              'समृद्ध शब्दसंग्रह आणि व्याकरणामुळे स्पष्ट प्रॉम्प्ट लिहिता येतात, प्रोग्रॅम समजावून सांगता येतात आणि भारतीय भाषांतील AI घडवता येते.',
            example: '४-स्तंभी अचूक प्रॉम्प्ट लिहिणे थेट भाषेच्या स्पष्टतेवर अवलंबून असते.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: आलेख कागदावरील (x, y) = संगणक दृष्टी',
            scenario: 'इयत्ता ६ वी ते ८ वीच्या गणितात बिंदू स्थापन करणे.',
            howItWorks: 'स्वयंचलित कारमध्ये पादचाऱ्यांभोवती आखला जाणारा आयताकृती चौकोन याच (x, y) निर्देशांकांवर चालतो!',
          },
          {
            title: 'प्रात्यक्षिक २: विज्ञान प्रयोग वही = AI चाचणी नोंद',
            scenario: 'प्रयोगशाळेत निरीक्षण व निष्कर्ष नोंदी ठेवणे.',
            howItWorks: 'AI संशोधकही अगदी त्याच प्रकारे कोणता बदल अचूकता वाढवतो याचे तक्ते जपतात.',
          },
        ],
        keyPoints: [
          'गणित (संभाव्यता, टक्केवारी, निर्देशांक, मॅट्रिक्स) सर्व AI गणना चालवते.',
          'विज्ञान पद्धतशीर चाचणी, निरीक्षण आणि शांतपणे चुका सुधारण्याची सवय देते.',
          'भाषा प्रभुत्व स्पष्ट संवाद, संघकार्य आणि प्रॉम्प्ट इंजिनिअरिंग भक्कम करते.',
          'शाळेतील प्रत्येक विषय भविष्यातील नवनिर्मितीचा भक्कम पाया घडवतो.',
        ],
        summary:
          'शालेय गणित, विज्ञान आणि भाषा तंत्रज्ञानापासून वेगळ्या नाहीत—त्याच AI, रोबोटिक्स आणि अभियांत्रिकीच्या थेट पायाभूत विटा आहेत.',
        revision: {
          quickRecap: 'गणित (संभाव्यता व आलेख) + विज्ञान (प्रयोग व पडताळणी) + भाषा (स्पष्ट विचार व प्रॉम्प्ट) = भविष्यातील शोधक.',
          glossary: [
            { term: 'संभाव्यता (Probability)', meaning: 'एखादी घटना किंवा उत्तर अचूक असण्याची ०% ते १००% मधील गणितीय शक्यता.' },
            { term: 'निर्देशांक भूमिती', meaning: 'पडद्यावर किंवा नकाशावर (x, y) अंकांनी नेमके स्थान दाखवणारी पद्धत.' },
            { term: 'गृहीतक (Hypothesis)', meaning: 'प्रयोग व निरीक्षणांद्वारे तपासून पाहण्याजोगे वैज्ञानिक अनुमान.' },
          ],
          memoryTip: 'गणित = AI चे इंजिन | विज्ञान = AI ची प्रयोगशाळा | भाषा = AI चे सुकाणू!',
        },
        practiceActivity: {
          title: 'आजचा गृहपाठ AI कौशल्याशी जोडा',
          steps: [
            'या आठवड्यातील गणित, विज्ञान व भाषेचा प्रत्येकी एक धडा निवडा.',
            'प्रत्येक धड्यासमोर AI किंवा रोबोट इंजिनिअर तो विषय कसा वापरतो याची एक ओळ लिहा.',
            'आलेख कागदावर (x, y) बिंदू जोडून एक हसणाऱ्या रोबोटचे चित्र काढा!',
          ],
          reflectionQuestion: 'भारतासाठी उपयुक्त तंत्रज्ञान घडवताना इंग्रजीसोबत मराठी आणि हिंदी या प्रादेशिक भाषा अवगत असण्याचा काय फायदा होतो?',
        },
        visualCaption: 'गणित, विज्ञान आणि भाषा हे तीन शालेय पूल एकत्र येऊन आधुनिक AI क्षमता निर्माण करताना.',
        visualAccessibilityDescription: 'आकृतीमध्ये गणित (संभाव्यता, आलेख), विज्ञान (प्रयोग चाचणी) आणि भाषा (प्रॉम्प्ट, संवाद) हे तीन पूल AI केंद्राकडे जाताना दाखवले आहेत.',
      },
      Hindi: {
        title: 'भविष्य के टेक लीडर्स के लिए आधारभूत स्कूली विषय',
        subtitle: 'स्कूल का गणित, विज्ञान और भाषाएं सीधे आधुनिक AI करियर से कैसे जुड़ती हैं',
        introduction:
          'क्या कभी गणित या व्याकरण की कक्षा में आपने सोचा है, "भिन्न, ग्राफ या शुद्ध वाक्य लिखना आधुनिक तकनीक में भला किस काम आएगा?" रोचक सच्चाई यह है कि आर्टिफिशियल इंटेलिजेंस की हर बड़ी खोज उन्हीं स्कूली विषयों की नींव पर खड़ी है जिन्हें आप अभी पढ़ रहे हैं!',
        simpleExplanation:
          'किसी भी AI रोबोट या स्मार्ट ऐप के नीचे तीन मजबूत स्कूली स्तंभ होते हैं। गणित AI को संभाव्यता ("इस फोटो के आम होने की कितनी संभावना है?") और ग्राफ ग्रिड देता है। विज्ञान प्रयोग करने, निरीक्षण करने और शांत रहकर गलतियां सुधारने का तरीका सिखाता है। वहीं अंग्रेजी, हिंदी और मराठी स्पष्ट सोच, प्रॉम्प्ट इंजीनियरिंग व टीम संवाद की शक्ति देती हैं।',
        topics: [
          {
            topicTitle: '1. गणित: AI की मूल कार्य-भाषा',
            explanation:
              'दशमलव, प्रतिशत, अनुपात, निर्देशांक (x, y) और सांख्यिकी न्यूरल नेटवर्क की हर परत की गणना संभालते हैं।',
            example: 'जब छवि मॉडल "92% शेर, 8% तेंदुआ" दिखाता है, तो वह वास्तविक संभाव्यता (Probability) गिन रहा होता है!',
          },
          {
            topicTitle: '2. विज्ञान: प्रयोग और डिबगिंग की आदत',
            explanation:
              'अनुमान लगाना, एक बार में एक चर बदलकर परखना और असफल प्रयोग से सीखना—यही वैज्ञानिक तरीका AI मॉडल सुधारने में चलता है।',
            example: 'पौधों के प्रयोग की तरह यह जांचना कि मॉडल 3 और 8 के हस्तलेखन में क्यों उलझा।',
          },
          {
            topicTitle: '3. भाषाएं (हिंदी, मराठी व अंग्रेजी): सटीक संवाद और सोच',
            explanation:
              'अच्छी शब्दावली, व्याकरण और समझ आपको स्पष्ट प्रॉम्प्ट लिखने, कोड समझाने और भारतीय भाषाओं के AI टूल्स बनाने योग्य बनाती है।',
            example: '4-स्तंभ वाला सटीक प्रॉम्प्ट सीधे स्पष्ट भाषा लेखन पर निर्भर करता है।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: ग्राफ पेपर के (x, y) = कंप्यूटर विज़न',
            scenario: 'कक्षा 6–8 के गणित में ग्राफ पेपर पर बिंदु अंकित करना।',
            howItWorks: 'स्वचालित कार में पैदल यात्री के चारों ओर बनने वाला पहचान बॉक्स ठीक उन्हीं (x, y) निर्देशांकों से बनता है!',
          },
          {
            title: 'प्रदर्शन 2: विज्ञान प्रैक्टिकल कॉपी = मॉडल लॉग',
            scenario: 'स्कूल प्रयोगशाला में व्यवस्थित निरीक्षण तालिका बनाना।',
            howItWorks: 'AI शोधकर्ता भी बिल्कुल वैसी ही तालिकाओं में दर्ज करते हैं कि किस बदलाव से सटीकता बढ़ी।',
          },
        ],
        keyPoints: [
          'गणित (संभाव्यता, प्रतिशत, ग्राफ, मैट्रिक्स) हर AI गणना की रीढ़ है।',
          'विज्ञान क्रमबद्ध परीक्षण, अवलोकन और त्रुटि-सुधार (Debugging) सिखाता है।',
          'भाषाओं की पकड़ संवाद, दस्तावेज़ीकरण और प्रॉम्प्ट इंजीनियरिंग मजबूत करती है।',
          'स्कूल का हर विषय भविष्य के आविष्कारकों की आधारशिला रखता है।',
        ],
        summary:
          'स्कूल का गणित, विज्ञान और भाषाएं तकनीक से अलग नहीं हैं—यही सीधे AI, रोबोटिक्स और इंजीनियरिंग की इमारत खड़ी करते हैं।',
        revision: {
          quickRecap: 'गणित (संभाव्यता व ग्राफ) + विज्ञान (प्रयोग व जांच) + भाषा (स्पष्ट प्रॉम्प्ट) = टेक लीडर।',
          glossary: [
            { term: 'संभाव्यता (Probability)', meaning: '0% से 100% के बीच किसी घटना या अनुमान के सही होने की गणितीय संभावना।' },
            { term: 'निर्देशांक ज्यामिति', meaning: 'स्क्रीन या नक्शे पर (x, y) द्वारा सटीक स्थान दर्शाने की प्रणाली।' },
            { term: 'परिकल्पना (Hypothesis)', meaning: 'प्रयोग और अवलोकन द्वारा परखने योग्य वैज्ञानिक विचार।' },
          ],
          memoryTip: 'गणित = AI का इंजन | विज्ञान = AI की प्रयोगशाला | भाषा = AI का स्टीयरिंग व्हील!',
        },
        practiceActivity: {
          title: 'आज के होमवर्क को AI कौशल से जोड़ें',
          steps: [
            'इस सप्ताह पढ़े गए गणित, विज्ञान और भाषा के एक-एक विषय को चुनें।',
            'हर विषय के सामने लिखें कि कोई AI इंजीनियर उस कौशल का उपयोग कैसे करता है।',
            'ग्राफ पेपर पर (x, y) बिंदु जोड़कर मुस्कुराते हुए रोबोट की आकृति बनाएं!',
          ],
          reflectionQuestion: 'भारत के लिए उपयोगी तकनीक बनाने में अंग्रेजी के साथ हिंदी और मराठी का ज्ञान क्यों विशेष शक्ति देता है?',
        },
        visualCaption: 'गणित, विज्ञान और भाषा के तीन स्कूली पुल आधुनिक AI क्षमता का निर्माण करते हुए।',
        visualAccessibilityDescription: 'चित्र जिसमें गणित (संभाव्यता, निर्देशांक), विज्ञान (प्रयोग) और भाषाएं (प्रॉम्प्ट, संवाद) एक साथ AI केंद्र को शक्ति देते दिखाए गए हैं।',
      },
    },
  },

  'ai-les-24': {
    lessonId: 'ai-les-24',
    classBand: 'Classes 4–10 · Capstone Project',
    diagramTitle: 'Student Capstone Blueprint: Idea → Dataset → Train Model → Test & Share',
    visualSteps: [
      { label: 'Step 1 · Pick Real Idea', detail: 'Choose a helpful problem: sorting classroom waste, sign gestures, or plant health.' },
      { label: 'Step 2 · Build Clean Samples', detail: 'Record balanced webcam/audio examples per class using Teachable Machine or Python.' },
      { label: 'Step 3 · Train, Test & Iterate', detail: 'Test unseen examples with classmates, fix edge cases, and share responsibly.' },
    ],
    localized: {
      English: {
        title: 'Building Your First AI Project & Lifelong Learning',
        subtitle: 'Turning your knowledge into real no-code or Python student projects',
        introduction:
          'Congratulations on reaching Lesson 24—the grand finale of AI Learning Academy! You do not need to wait until university to become a creator. Using free browser tools like Google Teachable Machine, Scratch, and Python, school students everywhere are building smart classifiers today!',
        simpleExplanation:
          'Every real student project follows a crisp four-step loop: Pick a clear everyday problem, Collect balanced sample examples (such as plastic vs. paper waste photos under varied lighting), Train your model in minutes, and Test it rigorously on brand-new items to spot mistakes. Most importantly, true champions keep learning curiously as technology evolves!',
        topics: [
          {
            topicTitle: '1. No-Code Starts with Google Teachable Machine',
            explanation:
              'In your web browser without typing a single line of code, you can train image, audio, or body-pose recognizers using your laptop webcam.',
            example: 'Building a "Paper vs. Plastic Recycling Sorter" trained on 40 varied photos of bottles and notebooks.',
          },
          {
            topicTitle: '2. Leveling Up with Scratch & Python',
            explanation:
              'Once comfortable with concepts, connect your trained model to Scratch games or write clean Python scripts with NumPy and PyTorch.',
            example: 'Raising your left hand moves a Scratch spaceship left; thumbs-up pauses the game automatically!',
          },
          {
            topicTitle: '3. Champion Mindset: Curiosity & Lifelong Learning',
            explanation:
              'Tools change every year, but problem-solving, asking "why?", ethical care, and joyfully tinkering stay valuable forever.',
            example: 'Treating model mistakes not as failure, but as helpful clues showing what extra examples to collect next.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'Demonstration 1: Hand-Sign Classroom Quiz Buzzer',
            scenario: 'Students answer A, B, or C silently by holding up 1, 2, or 3 fingers to a webcam.',
            howItWorks: 'Trained on 50 varied hand photos per number (left and right hands, near and far), the model displays live answer counts safely.',
          },
          {
            title: 'Demonstration 2: Seedlings Water-Check Assistant',
            scenario: 'Distinguishing dry drooping leaves from healthy watered classroom saplings.',
            howItWorks: 'Weekly webcam snapshots train a simple binary classifier that reminds the class science monitor when soil looks too dry.',
          },
        ],
        keyPoints: [
          'Student creators can start today using free tools like Google Teachable Machine, Scratch, and Python.',
          'Follow the 4-stage project workflow: Define Problem → Gather Diverse Samples → Train → Test Unseen Cases.',
          'Python is the world’s top programming language for modern AI libraries.',
          'Lifelong curiosity, ethics, and persistence define a true Champion Learner.',
        ],
        summary:
          'Combining hands-on student projects with curiosity and ethical responsibility completes your journey from AI learner to thoughtful young creator.',
        revision: {
          quickRecap: 'Idea → Balanced Samples → Train (Teachable Machine / Python) → Test Unseen → Improve!',
          glossary: [
            { term: 'Google Teachable Machine', meaning: 'Free no-code web tool enabling students to train image, sound, and pose models cleanly.' },
            { term: 'Python', meaning: 'Clean, popular programming language powering AI research and educational machine learning.' },
            { term: 'Capstone Project', meaning: 'Final hands-on project bringing together everything learned across all course modules.' },
          ],
          memoryTip: 'Build Small · Test Unseen · Stay Curious Forever!',
        },
        practiceActivity: {
          title: 'Plan Your First 15-Minute AI Project on Paper',
          steps: [
            'Write your project title (e.g., "Sign-Language Hello Detector" or "Dry vs. Wet Waste Helper").',
            'List the 2 or 3 classes your model will recognize and write down 4 varied backgrounds/angles to capture.',
            'Complete the final Knowledge Check quiz below to celebrate finishing all 24 AI Academy lessons!',
          ],
          reflectionQuestion: 'Now that you completed all 8 Modules of the AI Learning Academy, what positive problem in your school or community would you love to solve?',
        },
        visualCaption: 'End-to-end 4-step student capstone pipeline from Idea and Sample Collection to Testing and Celebration.',
        visualAccessibilityDescription: 'Horizontal 4-station roadmap showing Step 1 Problem Idea, Step 2 Balanced Webcam Samples, Step 3 Teachable Machine/Python Training, and Step 4 Real-World Testing loop.',
      },
      Marathi: {
        title: 'तुमचा पहिला AI प्रकल्प आणि आजीवन शिक्षण',
        subtitle: 'कोडिंगशिवाय किंवा Python द्वारे स्वतःचे पहिले AI प्रकल्प साकारण्याचा राजमार्ग',
        introduction:
          'AI लर्निंग अकादमीच्या २४ व्या आणि अंतिम पाठात पोहोचल्याबद्दल तुमचे मनःपूर्वक अभिनंदन! AI निर्माता बनण्यासाठी महाविद्यालयाची वाट पाहण्याची गरज नाही. Google Teachable Machine, Scratch आणि Python सारख्या मोफत साधनांच्या मदतीने आज शालेय विद्यार्थीही स्वतःचे स्मार्ट प्रकल्प बनवत आहेत!',
        simpleExplanation:
          'कोणताही यशस्वी प्रकल्प ४ सोप्या टप्प्यांत पूर्ण होतो: एक उपयुक्त समस्या निवडा, प्रत्येक प्रकाराची विविध नमुना उदाहरणे गोळा करा (उदा. वेगवेगळ्या प्रकाशातील कागद व प्लास्टिकचे फोटो), संगणकाला मॉडेल शिकवा आणि शेवटी नवीन वस्तूंवर चाचणी करून सुधारणा करा. सर्वात महत्त्वाचे म्हणजे, आयुष्यभर शिकण्याची जिज्ञासा कायम ठेवा!',
        topics: [
          {
            topicTitle: '१. Google Teachable Machine ने कोडिंगशिवाय सुरुवात',
            explanation:
              'वेब ब्राउझरमध्ये एकही ओळ कोड न लिहिता तुम्ही वेबकॅमवरून हाताचे इशारे, आवाज किंवा वस्तू ओळखणारे मॉडेल काही मिनिटांत बनवू शकता.',
            example: 'कागद व बाटल्यांचे ४० वेगवेगळे फोटो देऊन "ओला व सुका कचरा ओळखणारा प्रकल्प" तयार करणे.',
          },
          {
            topicTitle: '२. Scratch आणि Python ची पुढची झेप',
            explanation:
              'मूलभूत कल्पना पक्क्या झाल्यावर तुम्ही हे मॉडेल Scratch खेळांशी जोडू शकता किंवा जगातील सर्वात लोकप्रिय Python भाषेत कोड लिहू शकता.',
            example: 'डावा हात वर केल्यास Scratch मधील अंतराळयान डावीकडे वळणे आणि अंगठा दाखवल्यास खेळ थांबणे!',
          },
          {
            topicTitle: '३. खऱ्या चॅम्पियनची वृत्ती: कुतूहल आणि निरंतर शिक्षण',
            explanation:
              'सॉफ्टवेअर साधने बदलत राहतील, पण प्रश्न विचारण्याची सवय, चुकांमधून शिकणे आणि जबाबदारीने विचार करणे ही कौशल्ये कायम टिकतात.',
            example: 'मॉडेल चुकल्यास निराश न होता "आणखी कोणते नमुने जोडले पाहिजेत?" हा विचार करणे.',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रात्यक्षिक १: हातांच्या इशाऱ्यांवर चालणारा वर्ग प्रश्नमंजुषा खेळ',
            scenario: 'विद्यार्थी वेबकॅमला १, २ किंवा ३ बोटे दाखवून उत्तर देतात.',
            howItWorks: 'वेगवेगळ्या कोनांतून प्रत्येकी ५० फोटो देऊन शिकवलेले मॉडेल बिनचूक उत्तर मोजते.',
          },
          {
            title: 'प्रात्यक्षिक २: रोपांना पाणी तपासणारा मदतनीस',
            scenario: 'कोमेजलेले रोप आणि ताजेतवाने रोप ओळखणे.',
            howItWorks: 'दर आठवड्याचे फोटो वापरून रोपाला पाण्याची गरज असल्याचा इशारा देणारा छोटा प्रकल्प.',
          },
        ],
        keyPoints: [
          'Google Teachable Machine, Scratch आणि Python द्वारे विद्यार्थी आजच प्रकल्प बनवू शकतात.',
          'प्रकल्प क्रम: समस्या → विविध नमुने → प्रशिक्षण → नवीन वस्तूंवर चाचणी.',
          'AI क्षेत्रात Python ही जगातील सर्वात लोकप्रिय प्रोग्रॅमिंग भाषा आहे.',
          'जिज्ञासा, चिकाटी आणि आजीवन शिक्षण हेच खऱ्या चॅम्पियनचे लक्षण आहे.',
        ],
        summary:
          'प्रत्यक्ष छोटे प्रकल्प बनवणे, नवीन उदाहरणांवर तपासणे आणि शिकण्याची आवड जपणे यातून तुम्ही एका जबाबदार तरुण निर्मात्याचा प्रवास पूर्ण करता.',
        revision: {
          quickRecap: 'कल्पना → संतुलित नमुने → प्रशिक्षण (Teachable Machine / Python) → चाचणी → सुधारणा!',
          glossary: [
            { term: 'Google Teachable Machine', meaning: 'कोडिंगशिवाय चित्र, आवाज व हालचाल ओळखणारे मॉडेल बनवणारे मोफत वेब साधन.' },
            { term: 'Python', meaning: 'AI व डेटा सायन्ससाठी जगात सर्वाधिक वापरली जाणारी सोपी प्रोग्रॅमिंग भाषा.' },
            { term: 'कॅपस्टोन प्रकल्प', meaning: 'संपूर्ण अभ्यासक्रमातील ज्ञान एकत्र आणून साकारलेला अंतिम प्रात्यक्षिक प्रकल्प.' },
          ],
          memoryTip: 'छोटा प्रकल्प सुरू करा · नवीन चाचण्या घ्या · आयुष्यभर जिज्ञासू राहा!',
        },
        practiceActivity: {
          title: 'तुमच्या पहिल्या १५-मिनिटांच्या AI प्रकल्पाचा आराखडा काढा',
          steps: [
            'प्रकल्पाचे नाव लिहा (उदा. "शालेय घंटा आवाज ओळख" किंवा "सुका-ओला कचरा मदतनीस").',
            'तुमचे मॉडेल ओळखेल असे २-३ गट आणि त्यासाठी गोळा करायचे ४ वेगवेगळे कोन लिहा.',
            'आता खालील अंतिम प्रश्नमंजुषा सोडवून सर्व २४ पाठांचा यशस्वी टप्पा पूर्ण करा!',
          ],
          reflectionQuestion: 'AI लर्निंग अकादमीचे सर्व ८ विभाग पूर्ण केल्यानंतर तुमच्या शाळेत किंवा परिसरात कोणती समस्या सोडवायला तुम्हाला आवडेल?',
        },
        visualCaption: 'समस्या निवडीपासून ते नमुने संकलन, मॉडेल प्रशिक्षण आणि चाचणीपर्यंतचा ४-टप्प्यांचा विद्यार्थी प्रकल्प प्रवास.',
        visualAccessibilityDescription: 'आकृतीमध्ये विचार कल्पना, वेबकॅम नमुने, Teachable Machine/Python प्रशिक्षण आणि चाचणी चक्र या ४ पायऱ्यांचा प्रकल्प नकाशा दाखवला आहे.',
      },
      Hindi: {
        title: 'अपना पहला AI प्रोजेक्ट बनाना और आजीवन सीखना',
        subtitle: 'नो-कोड टूल्स, Scratch और Python से छात्रों के वास्तविक AI प्रोजेक्ट की शुरुआत',
        introduction:
          'AI लर्निंग अकादमी के 24वें और अंतिम पाठ तक पहुंचने पर बहुत-बहुत बधाई! कुछ बुद्धिमान बनाने के लिए आपको कॉलेज तक इंतजार करने की जरूरत नहीं है। Google Teachable Machine, Scratch और Python जैसे मुफ़्त साधनों से आज स्कूल के विद्यार्थी भी कमाल के मॉडल बना रहे हैं!',
        simpleExplanation:
          'हर बढ़िया छात्र प्रोजेक्ट चार आसान चरणों में पूरा होता है: कोई उपयोगी समस्या चुनें, हर श्रेणी के विविध नमूने जमा करें (जैसे अलग रोशनी में कागज़ बनाम प्लास्टिक के फोटो), कंप्यूटर पर मॉडल प्रशिक्षित करें और बिल्कुल नई चीज़ों पर परखकर सुधार करें। सबसे बड़ी बात—तकनीक बदलती रहेगी, इसलिए आजीवन सीखने की जिज्ञासा बनाए रखें!',
        topics: [
          {
            topicTitle: '1. Google Teachable Machine से बिना कोड शुरुआत',
            explanation:
              'वेब ब्राउज़र में बिना एक भी पंक्ति कोड लिखे, लैपटॉप वेबकैम से तस्वीर, आवाज़ या मुद्रा पहचानने वाला मॉडल कुछ मिनटों में तैयार हो जाता है।',
            example: 'कागज़ और प्लास्टिक बोतलों की 40 अलग तस्वीरें देकर "कचरा पृथक्करण सहायक" बनाना।',
          },
          {
            topicTitle: '2. Scratch और Python के साथ अगला कदम',
            explanation:
              'बुनियादी समझ पक्की होने पर अपने मॉडल को Scratch गेम्स से जोड़ें या AI की दुनिया की सबसे लोकप्रिय भाषा Python सीखें।',
            example: 'बायां हाथ उठाने पर Scratch अंतरिक्ष यान बाईं ओर चले और अंगूठा दिखाने पर गेम पॉज़ हो जाए!',
          },
          {
            topicTitle: '3. चैंपियन सोच: जिज्ञासा और निरंतर सीखना',
            explanation:
              'उपकरण बदलते रहते हैं, परंतु समस्या सुलझाने की लगन, सवाल पूछना, और नैतिक जिम्मेदारी हमेशा साथ रहती है।',
            example: 'मॉडेल की गलती को हार न मानकर यह सोचना कि आगे कौन-सा नया उदाहरण जोड़ना चाहिए।',
          },
        ],
        examplesAndDemonstrations: [
          {
            title: 'प्रदर्शन 1: हाथ के संकेत से कक्षा क्विज़ बज़र',
            scenario: 'छात्र वेबकैम के सामने 1, 2 या 3 उंगली दिखाकर उत्तर चुनते हैं।',
            howItWorks: 'हर अंक के विभिन्न कोणों से 50 नमूनों पर प्रशिक्षित मॉडल तुरंत सही विकल्प गिनता है।',
          },
          {
            title: 'प्रदर्शन 2: पौधों में पानी जांच सहायक',
            scenario: 'मुरझाए हुए सूखे पौधे और स्वस्थ पौधे में अंतर पहचानना।',
            howItWorks: 'साप्ताहिक वेबकैम फोटो पर प्रशिक्षित सरल मॉडल समय पर सिंचाई की याद दिलाता है।',
          },
        ],
        keyPoints: [
          'छात्र आज ही Google Teachable Machine, Scratch और Python से शुरुआत कर सकते हैं।',
          '4-चरणीय प्रोजेक्ट चक्र: समस्या → विविध नमूने → प्रशिक्षण → नई वस्तु पर जांच।',
          'Python आधुनिक AI और मशीन लर्निंग के लिए दुनिया की प्रमुख प्रोग्रामिंग भाषा है।',
          'जिज्ञासा, रचनात्मकता और आजीवन सीखना ही सच्चे चैंपियन की पहचान है।',
        ],
        summary:
          'व्यावहारिक प्रोजेक्ट बनाना, नई जांच करना और आजीवन सीखने का उत्साह बनाए रखना आपको एक कुशल युवा निर्माता बनाता है।',
        revision: {
          quickRecap: 'विचार → संतुलित नमूने → प्रशिक्षण (Teachable Machine / Python) → नई जांच → सुधार!',
          glossary: [
            { term: 'Google Teachable Machine', meaning: 'बिना कोड लिखे चित्र, ध्वनि व पोज़ मॉडल बनाने का मुफ़्त वेब उपकरण।' },
            { term: 'Python', meaning: 'आर्टिफिशियल इंटेलिजेंस और डेटा विज्ञान में सबसे अधिक उपयोग की जाने वाली सरल भाषा।' },
            { term: 'कैपस्टोन प्रोजेक्ट', meaning: 'पूरे पाठ्यक्रम के कौशल जोड़कर बनाया गया अंतिम व्यावहारिक प्रोजेक्ट।' },
          ],
          memoryTip: 'छोटा प्रोजेक्ट बनाएं · नए डेटा पर परखें · हमेशा जिज्ञासु बने रहें!',
        },
        practiceActivity: {
          title: 'कागज पर अपना पहला 15-मिनट AI प्रोजेक्ट खाका बनाएं',
          steps: [
            'अपने प्रोजेक्ट का नाम लिखें (जैसे "हाथ-इशारा नमस्ते डिटेक्टर" या "सूखा-गीला कचरा सहायक")।',
            '2–3 श्रेणियां चुनें और लिखें कि आप किन 4 अलग कोणों या रोशनी में नमूने जमा करेंगे।',
            'अब नीचे अंतिम प्रश्नोत्तरी हल करके सभी 24 पाठों की सफलता का जश्न मनाएं!',
          ],
          reflectionQuestion: 'AI लर्निंग अकादमी के सभी 8 मॉड्यूल पूरे करने के बाद, आप अपने स्कूल या समाज की किस समस्या को हल करना चाहेंगे?',
        },
        visualCaption: 'समस्या विचार से नमूने संग्रह, मॉडल प्रशिक्षण और परीक्षण तक का 4-चरणीय छात्र प्रोजेक्ट रोडमैप।',
        visualAccessibilityDescription: 'चित्र जिसमें समस्या विचार, संतुलित वेबकैम नमूने, Teachable Machine/Python प्रशिक्षण और वास्तविक परीक्षण का 4-चरणीय मार्ग दिखाया गया है।',
      },
    },
  },
};
