/**
 * सभी विज्ञापन एक ही जगह नियंत्रित होते हैं।
 * सुरक्षा के लिए डिफ़ॉल्ट रूप से सब बंद हैं।
 * केवल अपने Adsterra dashboard से प्राप्त आधिकारिक code ही यहाँ paste करें।
 * किसी अनजान स्रोत का HTML/JavaScript यहाँ न डालें।
 */
export const ads = {
  enabled: false,
  slots: {
    header: { enabled: false, label: 'विज्ञापन', html: '' },
    homeAfterHero: { enabled: false, label: 'विज्ञापन', html: '' },
    articleTop: { enabled: false, label: 'विज्ञापन', html: '' },
    articleMiddle: { enabled: false, label: 'विज्ञापन', html: '' },
    articleBottom: { enabled: false, label: 'विज्ञापन', html: '' },
    sidebar: { enabled: false, label: 'विज्ञापन', html: '' },
    footer: { enabled: false, label: 'विज्ञापन', html: '' },
  },
};
