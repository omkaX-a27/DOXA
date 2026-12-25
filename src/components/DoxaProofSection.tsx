import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

type LangCode = 'hi' | 'bn' | 'ta' | 'te' | 'or' | 'kn';

type LanguageAnswer = {
  code: LangCode;
  language: string;
  scriptLabel: string;
  headline: string;
  bullets: string[];
  copyText: string;
};

type ProofSectionItem = {
  id: 'study' | 'business' | 'notice';
  label: string;
  context: string;
  questionTitle: string;
  questionText: string;
  promptHint: string;
  answers: LanguageAnswer[];
};

const PROOF_SECTIONS: ProofSectionItem[] = [
  {
    id: 'study',
    label: 'Study Question',
    context: 'Class 10 board revision',
    questionTitle: 'Input Question',
    questionText:
      'Explain the lens formula (1/f = 1/v − 1/u) and sign convention for convex lenses in 3 short points.',
    promptHint: 'Structured for quick exam recall',
    answers: [
      {
        code: 'hi',
        language: 'Hindi',
        scriptLabel: 'हिन्दी',
        headline: 'उत्तल लेंस का सूत्र और संकेत नियम',
        bullets: [
          'लेंस सूत्र: 1/f = 1/v − 1/u (फोकस दूरी f, प्रतिबिंब v, वस्तु u)।',
          'वस्तु की दूरी (u) हमेशा ऋणात्मक (−) ली जाती है।',
          'उत्तल लेंस की फोकस दूरी (f) सामान्यतः धनात्मक (+) होती है।',
        ],
        copyText:
          'लेंस सूत्र: 1/f = 1/v − 1/u\nवस्तु की दूरी (u) हमेशा ऋणात्मक (−) होती है।\nउत्तल लेंस की फोकस दूरी (f) धनात्मक (+) होती है।',
      },
      {
        code: 'bn',
        language: 'Bengali',
        scriptLabel: 'বাংলা',
        headline: 'উত্তল লেন্সের সূত্র ও চিহ্ন প্রথা',
        bullets: [
          'লেন্সের সূত্র: 1/f = 1/v − 1/u (f: ফোকাস দৈর্ঘ্য, v: প্রতিবিম্ব, u: বস্তু)।',
          'বস্তুর দূরত্ব (u) সবসময় ঋণাত্মক (−) ধরা হয়।',
          'উত্তল লেন্সের ফোকাস দৈর্ঘ্য (f) সাধারণত ধনাত্মক (+) হয়।',
        ],
        copyText:
          'লেন্সের সূত্র: 1/f = 1/v − 1/u\nবস্তুর দূরত্ব (u) সবসময় ঋণাত্মক (−)।\nউত্তল লেন্সের ফোকাস দৈর্ঘ্য (f) সাধারণত ধনাত্মক (+).',
      },
      {
        code: 'ta',
        language: 'Tamil',
        scriptLabel: 'தமிழ்',
        headline: 'குவி லென்ஸ் சூத்திரம் மற்றும் குறியீட்டு மரபு',
        bullets: [
          'லென்ஸ் சூத்திரம்: 1/f = 1/v − 1/u (f: குவியத்தூரம், v: பிம்பம், u: பொருள்).',
          'பொருளின் தூரம் (u) எப்போதும் எதிர் (−) குறியாக இருக்கும்.',
          'குவி லென்ஸின் குவியத்தூரம் (f) பொதுவாக நேர் (+) குறியாக இருக்கும்.',
        ],
        copyText:
          'லென்ஸ் சூத்திரம்: 1/f = 1/v − 1/u\nபொருளின் தூரம் (u) எப்போதும் எதிர் (−).\nகுவி லென்ஸின் குவியத்தூரம் (f) நேர் (+).',
      },
      {
        code: 'te',
        language: 'Telugu',
        scriptLabel: 'తెలుగు',
        headline: 'కుంభాకార కటక సూత్రం & సంకేత నియమాలు',
        bullets: [
          'కటక సూత్రం: 1/f = 1/v − 1/u (f: నాభ్యంతరం, v: ప్రతిబింబం, u: వస్తువు).',
          'వస్తు దూరం (u) ఎల్లప్పుడూ రుణాత్మకంగా (−) ఉంటుంది.',
          'కుంభాకార కటక నాభ్యంతరం (f) సాధారణంగా ధనాత్మకంగా (+) ఉంటుంది.',
        ],
        copyText:
          'కటక సూత్రం: 1/f = 1/v − 1/u\nవస్తు దూరం (u) ఎల్లప్పుడూ రుణాత్మకం (−).\nకుంభాకార కటక నాభ్యంతరం (f) ధనాత్మకం (+).',
      },
      {
        code: 'or',
        language: 'Odia',
        scriptLabel: 'ଓଡ଼ିଆ',
        headline: 'ଉତ୍ତଳ ଲେନ୍ସ ସୂତ୍ର ଓ ଚିହ୍ନ ନିୟମ',
        bullets: [
          'ଲେନ୍ସ ସୂତ୍ର: 1/f = 1/v − 1/u (f: ଫୋକସ୍ ଦୂରତା, v: ପ୍ରତିବିମ୍ବ, u: ବସ୍ତୁ)।',
          'ବସ୍ତୁ ଦୂରତା (u) ସର୍ବଦା ଋଣାତ୍ମକ (−) ହୁଏ।',
          'ଉତ୍ତଳ ଲେନ୍ସର ଫୋକସ୍ ଦୂରତା (f) ସାଧାରଣତଃ ଧନାତ୍ମକ (+) ହୁଏ।',
        ],
        copyText:
          'ଲେନ୍ସ ସୂତ୍ର: 1/f = 1/v − 1/u\nବସ୍ତୁ ଦୂରତା (u) ସର୍ବଦା ଋଣାତ୍ମକ (−)।\nଉତ୍ତଳ ଲେନ୍ସର ଫୋକସ୍ ଦୂରତା (f) ଧନାତ୍ମକ (+)।',
      },
      {
        code: 'kn',
        language: 'Kannada',
        scriptLabel: 'ಕನ್ನಡ',
        headline: 'ಪೀನ ಮಸೂರ ಸೂತ್ರ ಮತ್ತು ಚಿಹ್ನೆ ನಿಯಮ',
        bullets: [
          'ಮಸೂರ ಸೂತ್ರ: 1/f = 1/v − 1/u (f: ನಾಭ್ಯಂತರ, v: ಪ್ರತಿಬಿಂಬ, u: ವಸ್ತು).',
          'ವಸ್ತುವಿನ ದೂರ (u) ಯಾವಾಗಲೂ ಋಣಾತ್ಮಕ (−) ಆಗಿರುತ್ತದೆ.',
          'ಪೀನ ಮಸೂರದ ನಾಭ್ಯಂತರ (f) ಸಾಮಾನ್ಯವಾಗಿ ಧನಾತ್ಮಕ (+) ಆಗಿರುತ್ತದೆ.',
        ],
        copyText:
          'ಮಸೂರ ಸೂತ್ರ: 1/f = 1/v − 1/u\nವಸ್ತುವಿನ ದೂರ (u) ಯಾವಾಗಲೂ ಋಣಾತ್ಮಕ (−).\nಪೀನ ಮಸೂರದ ನಾಭ್ಯಂತರ (f) ಧನಾತ್ಮಕ (+).',
      },
    ],
  },
  {
    id: 'business',
    label: 'Local Business',
    context: 'Customer WhatsApp follow-up',
    questionTitle: 'Input Question',
    questionText:
      'Write a polite message confirming tomorrow evening delivery for 20+ gift boxes with 10% off and UPI balance.',
    promptHint: 'Ready for local commerce',
    answers: [
      {
        code: 'hi',
        language: 'Hindi',
        scriptLabel: 'हिन्दी',
        headline: 'ग्राहक फ़ॉलो-अप संदेश',
        bullets: [
          'नमस्ते, आपके गिफ्ट बॉक्स कल शाम 5 बजे के बाद डिलीवरी के लिए तैयार हैं।',
          'कृपया अंतिम संख्या कन्फ़र्म करें और शेष राशि UPI से भेज दें।',
          '20 या अधिक बॉक्स के ऑर्डर पर 10% की छूट लागू है।',
        ],
        copyText:
          'नमस्ते, आपके गिफ्ट बॉक्स कल शाम 5 बजे के बाद डिलीवरी के लिए तैयार हैं। कृपया अंतिम संख्या कन्फ़र्म करें और शेष राशि UPI से भेज दें। 20+ बॉक्स पर 10% छूट है।',
      },
      {
        code: 'bn',
        language: 'Bengali',
        scriptLabel: 'বাংলা',
        headline: 'গ্রাহক ফলো-আপ বার্তা',
        bullets: [
          'নমস্কার, আপনার গিফট বক্সগুলো আগামীকাল সন্ধ্যা ৫টার পর ডেলিভারির জন্য প্রস্তুত।',
          'অনুগ্রহ করে চূড়ান্ত সংখ্যা নিশ্চিত করুন এবং বাকি টাকা UPI-তে পাঠান।',
          '২০টি বা তার বেশি বক্সের অর্ডারে ১০% ছাড় রয়েছে।',
        ],
        copyText:
          'নমস্কার, আপনার গিফট বক্সগুলো আগামীকাল সন্ধ্যা ৫টার পর ডেলিভারির জন্য প্রস্তুত। অনুগ্রহ করে চূড়ান্ত সংখ্যা নিশ্চিত করুন এবং বাকি টাকা UPI-তে পাঠান। ২০+ বক্সে ১০% ছাড়।',
      },
      {
        code: 'ta',
        language: 'Tamil',
        scriptLabel: 'தமிழ்',
        headline: 'வாடிக்கையாளர் பின்தொடர்தல் செய்தி',
        bullets: [
          'வணக்கம், உங்கள் பரிசுப் பெட்டிகள் நாளை மாலை 5 மணிக்கு மேல் வழங்கத் தயாராக உள்ளன.',
          'இறுதி எண்ணிக்கையை உறுதி செய்து, மீதத் தொகையை UPI மூலம் அனுப்பவும்.',
          '20 அல்லது அதற்கு மேற்பட்ட பெட்டிகளுக்கு 10% தள்ளுபடி உண்டு.',
        ],
        copyText:
          'வணக்கம், உங்கள் பரிசுப் பெட்டிகள் நாளை மாலை 5 மணிக்கு மேல் வழங்கத் தயாராக உள்ளன. இறுதி எண்ணிக்கையை உறுதி செய்து, மீதத் தொகையை UPI மூலம் அனுப்பவும். 20+ பெட்டிகளுக்கு 10% தள்ளுபடி.',
      },
      {
        code: 'te',
        language: 'Telugu',
        scriptLabel: 'తెలుగు',
        headline: 'కస్టమర్ ఫాలో-అప్ సందేశం',
        bullets: [
          'నమస్కారం, మీ గిఫ్ట్ బాక్స్‌లు రేపు సాయంత్రం 5 తర్వాత డెలివరీకి సిద్ధంగా ఉన్నాయి.',
          'దయచేసి తుది సంఖ్యను నిర్ధారించి, మిగిలిన మొత్తం UPI ద్వారా పంపండి.',
          '20 లేదా అంతకంటే ఎక్కువ బాక్స్‌లపై 10% తగ్గింపు వర్తిస్తుంది.',
        ],
        copyText:
          'నమస్కారం, మీ గిఫ్ట్ బాక్స్‌లు రేపు సాయంత్రం 5 తర్వాత డెలివరీకి సిద్ధంగా ఉన్నాయి. తుది సంఖ్య నిర్ధారించి UPI ద్వారా చెల్లించండి. 20+ బాక్స్‌లపై 10% తగ్గింపు.',
      },
      {
        code: 'or',
        language: 'Odia',
        scriptLabel: 'ଓଡ଼ିଆ',
        headline: 'ଗ୍ରାହକ ଫଲୋ-ଅପ୍ ବାର୍ତ୍ତା',
        bullets: [
          'ନମସ୍କାର, ଆପଣଙ୍କ ଗିଫ୍ଟ ବକ୍ସଗୁଡ଼ିକ କାଲି ସନ୍ଧ୍ୟା ୫ଟା ପରେ ଡେଲିଭରି ପାଇଁ ପ୍ରସ୍ତୁତ।',
          'ଦୟାକରି ଅନ୍ତିମ ସଂଖ୍ୟା ନିଶ୍ଚିତ କରନ୍ତୁ ଏବଂ ବାକି ରାଶି UPI ରେ ପଠାନ୍ତୁ।',
          '୨୦ କିମ୍ବା ତା’ଠାରୁ ଅଧିକ ବକ୍ସରେ ୧୦% ରିହାତି ରହିଛି।',
        ],
        copyText:
          'ନମସ୍କାର, ଆପଣଙ୍କ ଗିଫ୍ଟ ବକ୍ସଗୁଡ଼ିକ କାଲି ସନ୍ଧ୍ୟା ୫ଟା ପରେ ଡେଲିଭରି ପାଇଁ ପ୍ରସ୍ତୁତ। ଅନ୍ତିମ ସଂଖ୍ୟା ନିଶ୍ଚିତ କରି UPI ରେ ବାକି ଦେୟ କରନ୍ତୁ। ୨୦+ ବକ୍ସରେ ୧୦% ରିହାତି।',
      },
      {
        code: 'kn',
        language: 'Kannada',
        scriptLabel: 'ಕನ್ನಡ',
        headline: 'ಗ್ರಾಹಕ ಫಾಲೋ-ಅಪ್ ಸಂದೇಶ',
        bullets: [
          'ನಮಸ್ಕಾರ, ನಿಮ್ಮ ಗಿಫ್ಟ್ ಬಾಕ್ಸ್‌ಗಳು ನಾಳೆ ಸಂಜೆ 5ರ ನಂತರ ಡೆಲಿವರಿಗೆ ಸಿದ್ಧವಾಗಿವೆ.',
          'ದಯವಿಟ್ಟು ಅಂತಿಮ ಸಂಖ್ಯೆಯನ್ನು ಖಚಿತಪಡಿಸಿ ಮತ್ತು ಬಾಕಿ ಮೊತ್ತವನ್ನು UPI ಮೂಲಕ ಕಳುಹಿಸಿ.',
          '20 ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಬಾಕ್ಸ್‌ಗಳ ಮೇಲೆ 10% ರಿಯಾಯಿತಿ ಇದೆ.',
        ],
        copyText:
          'ನಮಸ್ಕಾರ, ನಿಮ್ಮ ಗಿಫ್ಟ್ ಬಾಕ್ಸ್‌ಗಳು ನಾಳೆ ಸಂಜೆ 5ರ ನಂತರ ಡೆಲಿವರಿಗೆ ಸಿದ್ಧವಾಗಿವೆ. ಅಂತಿಮ ಸಂಖ್ಯೆ ಖಚಿತಪಡಿಸಿ UPI ಮೂಲಕ ಬಾಕಿ ಪಾವತಿಸಿ. 20+ ಬಾಕ್ಸ್‌ಗಳಿಗೆ 10% ರಿಯಾಯಿತಿ.',
      },
    ],
  },
  {
    id: 'notice',
    label: 'Bank & KYC Notices',
    context: 'Deadline & document check',
    questionTitle: 'Input Question',
    questionText:
      'What is the deadline, required proof, and penalty risk in a periodic KYC verification notice?',
    promptHint: 'Plain-language compliance check',
    answers: [
      {
        code: 'hi',
        language: 'Hindi',
        scriptLabel: 'हिन्दी',
        headline: 'KYC सूचना का सरल सार',
        bullets: [
          'अंतिम तिथि: अगले महीने की 15 तारीख से पहले अपडेट पूरा करें।',
          'ज़रूरी दस्तावेज़: नया पता प्रमाण और स्व-प्रमाणित पहचान पत्र।',
          'जोखिम: समय पर न होने पर डेबिट लेनदेन अस्थायी रूप से रुक सकते हैं।',
        ],
        copyText:
          'अंतिम तिथि: अगले महीने की 15 तारीख। दस्तावेज़: पता प्रमाण व ID। जोखिम: समय पर न होने पर डेबिट अस्थायी रूप से रुक सकता है।',
      },
      {
        code: 'bn',
        language: 'Bengali',
        scriptLabel: 'বাংলা',
        headline: 'KYC নোটিশের সহজ সারসংক্ষেপ',
        bullets: [
          'শেষ তারিখ: আগামী মাসের ১৫ তারিখের আগে আপডেট শেষ করুন।',
          'প্রয়োজনীয় নথি: হালনাগাদ ঠিকানার প্রমাণ ও স্ব-প্রত্যয়িত পরিচয়পত্র।',
          'ঝুঁকি: সময়মতো না করলে ডেবিট লেনদেন সাময়িকভাবে বন্ধ হতে পারে।',
        ],
        copyText:
          'শেষ তারিখ: আগামী মাসের ১৫ তারিখ। নথি: ঠিকানার প্রমাণ ও ID। ঝুঁকি: সময়মতো না করলে ডেবিট সাময়িকভাবে বন্ধ হতে পারে।',
      },
      {
        code: 'ta',
        language: 'Tamil',
        scriptLabel: 'தமிழ்',
        headline: 'KYC அறிவிப்பின் எளிய சுருக்கம்',
        bullets: [
          'கடைசி தேதி: அடுத்த மாதம் 15-ஆம் தேதிக்குள் புதுப்பிக்கவும்.',
          'தேவையான ஆவணம்: புதுப்பிக்கப்பட்ட முகவரிச் சான்று மற்றும் சுய-ஒப்பமிட்ட அடையாள அட்டை.',
          'ஆபத்து: தவறினால் பற்று (debit) பரிவர்த்தனை தற்காலிகமாக நிறுத்தப்படலாம்.',
        ],
        copyText:
          'கடைசி தேதி: அடுத்த மாதம் 15. ஆவணம்: முகவரிச் சான்று & ID. ஆபத்து: தற்காலிக டெபிட் தடை ஏற்படலாம்.',
      },
      {
        code: 'te',
        language: 'Telugu',
        scriptLabel: 'తెలుగు',
        headline: 'KYC నోటీసు సరళ సారాంశం',
        bullets: [
          'చివరి తేదీ: వచ్చే నెల 15వ తేదీలోపు అప్‌డేట్ పూర్తి చేయండి.',
          'అవసరమైన పత్రం: తాజా చిరునామా రుజువు మరియు స్వయం ధృవీకరించిన ID.',
          'ప్రమాదం: ఆలస్యమైతే డెబిట్ లావాదేవీలు తాత్కాలికంగా నిలిచిపోవచ్చు.',
        ],
        copyText:
          'చివరి తేదీ: వచ్చే నెల 15. పత్రం: చిరునామా రుజువు & ID. ప్రమాదం: డెబిట్ తాత్కాలికంగా నిలిచిపోవచ్చు.',
      },
      {
        code: 'or',
        language: 'Odia',
        scriptLabel: 'ଓଡ଼ିଆ',
        headline: 'KYC ନୋଟିସ୍‌ର ସରଳ ସାରାଂଶ',
        bullets: [
          'ଶେଷ ତାରିଖ: ଆସନ୍ତା ମାସ ୧୫ ତାରିଖ ପୂର୍ବରୁ ଅପଡେଟ୍ କରନ୍ତୁ।',
          'ଆବଶ୍ୟକ କାଗଜପତ୍ର: ନୂଆ ଠିକଣା ପ୍ରମାଣ ଓ ସ୍ୱ-ପ୍ରମାଣିତ ପରିଚୟ ପତ୍ର।',
          'ଆଶଙ୍କା: ସମୟରେ ନକଲେ ଡେବିଟ୍ କାରବାର ଅସ୍ଥାୟୀ ଭାବେ ବନ୍ଦ ହୋଇପାରେ।',
        ],
        copyText:
          'ଶେଷ ତାରିଖ: ଆସନ୍ତା ମାସ ୧୫। କାଗଜପତ୍ର: ଠିକଣା ପ୍ରମାଣ ଓ ID। ଆଶଙ୍କା: ଡେବିଟ୍ ଅସ୍ଥାୟୀ ବନ୍ଦ ହୋଇପାରେ।',
      },
      {
        code: 'kn',
        language: 'Kannada',
        scriptLabel: 'ಕನ್ನಡ',
        headline: 'KYC ಸೂಚನೆಯ ಸರಳ ಸಾರಾಂಶ',
        bullets: [
          'ಕೊನೆಯ ದಿನಾಂಕ: ಮುಂದಿನ ತಿಂಗಳ 15ರೊಳಗೆ ನವೀಕರಿಸಿ.',
          'ಅಗತ್ಯ ದಾಖಲೆ: ಇತ್ತೀಚಿನ ವಿಳಾಸ ಪುರಾವೆ ಮತ್ತು ಸ್ವಯಂ ದೃಢೀಕೃತ ID.',
          'ಅಪಾಯ: ತಡವಾದರೆ ಡೆಬಿಟ್ ವಹಿವಾಟು ತಾತ್ಕಾಲಿಕವಾಗಿ ಸ್ಥಗಿತಗೊಳ್ಳಬಹುದು.',
        ],
        copyText:
          'ಕೊನೆಯ ದಿನಾಂಕ: ಮುಂದಿನ ತಿಂಗಳ 15. ದಾಖಲೆ: ವಿಳಾಸ ಪುರಾವೆ & ID. ಅಪಾಯ: ಡೆಬಿಟ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಲ್ಲಬಹುದು.',
      },
    ],
  },
];

const CYCLE_MS = 2800;

export function DoxaProofSection() {
  const prefersReduced = useReducedMotion() ?? false;
  const [activeSectionId, setActiveSectionId] =
    useState<ProofSectionItem['id']>('study');
  const [langIndex, setLangIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copiedCode, setCopiedCode] = useState<LangCode | null>(null);

  const currentSection =
    PROOF_SECTIONS.find((s) => s.id === activeSectionId) ?? PROOF_SECTIONS[0];
  const languages = currentSection.answers;
  const activeIndex = langIndex % languages.length;
  const activeLang = languages[activeIndex];
  const isCopied = copiedCode === activeLang.code;
  const isAutoCycling = !paused && !prefersReduced;

  useEffect(() => {
    if (!isAutoCycling) return;
    const timer = window.setTimeout(() => {
      setLangIndex((prev) => (prev + 1) % languages.length);
      setCopiedCode(null);
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [isAutoCycling, activeIndex, languages.length, activeSectionId]);

  const handleSelectSection = (id: ProofSectionItem['id']) => {
    setActiveSectionId(id);
    setLangIndex(0);
    setCopiedCode(null);
  };

  const handleSelectLanguage = (idx: number) => {
    setLangIndex(idx);
    setCopiedCode(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeLang.copyText);
      const code = activeLang.code;
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1800);
    } catch {
      setCopiedCode(null);
    }
  };

  return (
    <section
      id="proof"
      className="relative scroll-mt-20 overflow-hidden bg-white px-4 py-24 text-[#0F1115]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            'radial-gradient(45% 45% at 22% 55%, rgba(236, 72, 153, 0.08), transparent 70%)',
            'radial-gradient(45% 45% at 78% 55%, rgba(36, 107, 253, 0.09), transparent 70%)',
          ].join(', '),
        }}
      />

      <div className="relative mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
            MULTI-SCRIPT OUTPUT STREAM
          </div>
          <h2 className="mt-3 font-serif text-3xl font-normal tracking-[-0.02em] text-[#0F1115] sm:text-5xl">
            One question. Six Indian languages.
          </h2>
          <p className="mt-3 text-sm text-[#64748B] sm:text-base">
            Switch the input category on the left while the right panel fades through Hindi, Bengali, Tamil, Telugu, Odia, and Kannada.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {/* Left: 3 top input sections */}
          <div className="flex flex-col justify-between rounded-[24px] border border-black/[0.08] bg-[#FAFAFC] p-6">
            <div>
              <div
                role="tablist"
                aria-label="Input question categories"
                className="flex flex-wrap gap-1.5"
              >
                {PROOF_SECTIONS.map((item) => {
                  const isActive = item.id === activeSectionId;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => handleSelectSection(item.id)}
                      className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-[#475569] hover:text-[#0F1115]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="doxaInputTabPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 z-0 rounded-full bg-[#0F1115]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSection.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      {currentSection.questionTitle}
                    </span>
                    <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-[#475569]">
                      {currentSection.context}
                    </span>
                  </div>

                  <p className="mt-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 text-sm leading-relaxed text-[#0F1115]">
                    “{currentSection.questionText}”
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center justify-between text-[11px] text-[#64748B]">
              <span>{currentSection.promptHint}</span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="cursor-pointer rounded-full border border-black/10 bg-white px-3 py-1 font-medium text-[#334155] transition hover:border-[#246BFD] hover:text-[#246BFD]"
              >
                {paused ? 'Resume Cycle' : 'Pause Cycle'}
              </button>
            </div>
          </div>

          {/* Right: Fading multi-language output */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#246BFD]/20 bg-white p-6 shadow-[0_20px_50px_rgba(36,107,253,0.08)]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#246BFD]">
                  D0XA Output
                </span>
                <div className="flex flex-wrap gap-1">
                  {languages.map((ans, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={ans.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectLanguage(idx)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition ${
                          active
                            ? 'bg-[#246BFD] text-white'
                            : 'bg-[#EFF6FF] text-[#334155] hover:bg-[#DBEAFE]'
                        }`}
                      >
                        {ans.scriptLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentSection.id}-${activeLang.code}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0F1115]">
                      {activeLang.headline}
                    </h3>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FDF2F8] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.01em] text-[#BE185D]">
                      {activeLang.language}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2 text-sm text-[#0F1115]">
                    {activeLang.bullets.map((line, i) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5"
                      >
                        <span className="mt-0.5 tabular-nums text-[11px] font-semibold text-[#246BFD]">
                          0{i + 1}
                        </span>
                        <span className="leading-snug">{line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <span className="tabular-nums text-[11px] tracking-[0.01em] text-[#64748B]">
                {isAutoCycling ? 'Auto-fading' : 'Paused'} • {activeLang.language} ({activeIndex + 1}/{languages.length})
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="cursor-pointer whitespace-nowrap rounded-full border border-black/10 bg-[#0F1115] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#246BFD] active:scale-95"
              >
                {isCopied ? 'Copied ✓' : `Copy ${activeLang.language}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
