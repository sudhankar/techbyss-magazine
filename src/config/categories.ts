export const categories = {
  'mobile-apps': {
    title: 'मोबाइल ऐप्स',
    shortTitle: 'Apps',
    description: 'Android, iOS, पढ़ाई, उत्पादकता और रोज़मर्रा के उपयोगी ऐप्स को समझें।',
    icon: '▣',
    theme: 'apps',
  },
  'mobile-tips': {
    title: 'मोबाइल टिप्स एवं ट्रिक्स',
    shortTitle: 'Mobile Tips',
    description: 'स्मार्टफोन सेटिंग्स, बैटरी, गोपनीयता और समस्या-समाधान के आसान तरीके।',
    icon: '◉',
    theme: 'mobile',
  },
  'pc-tips': {
    title: 'PC टिप्स एवं ट्रिक्स',
    shortTitle: 'PC Tips',
    description: 'Windows, कंप्यूटर सुरक्षा, सॉफ्टवेयर और उत्पादकता से जुड़े ट्यूटोरियल।',
    icon: '⌘',
    theme: 'pc',
  },
  technology: {
    title: 'टेक्नोलॉजी आसान भाषा में',
    shortTitle: 'Technology',
    description: 'क्लाउड, नेटवर्क, इंटरनेट और नई तकनीकों की सरल व्याख्या।',
    icon: '◇',
    theme: 'technology',
  },
  'cyber-security': {
    title: 'साइबर सुरक्षा',
    shortTitle: 'Cyber Safety',
    description: 'ऑनलाइन धोखाधड़ी, फ़िशिंग, पासवर्ड और डिजिटल सुरक्षा की शिक्षा।',
    icon: '⬡',
    theme: 'security',
  },
  gadgets: {
    title: 'गैजेट्स एवं गाइड',
    shortTitle: 'Gadgets',
    description: 'मोबाइल, लैपटॉप और इलेक्ट्रॉनिक गैजेट चुनने के व्यावहारिक सुझाव।',
    icon: '▤',
    theme: 'gadgets',
  },
  'internet-services': {
    title: 'इंटरनेट एवं डिजिटल सेवाएँ',
    shortTitle: 'Internet',
    description: 'वेबसाइट, ऑनलाइन सेवाएँ, डिजिटल काम और इंटरनेट को सुरक्षित समझें।',
    icon: '◎',
    theme: 'internet',
  },
  'ai-technology': {
    title: 'AI एवं भविष्य की तकनीक',
    shortTitle: 'AI & Future',
    description: 'Artificial Intelligence को सरल उदाहरणों, उपयोग और सावधानियों के साथ समझें।',
    icon: '✳',
    theme: 'ai',
  },
} as const;

export type CategorySlug = keyof typeof categories;
