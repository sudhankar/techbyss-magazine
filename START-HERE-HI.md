# TechByss शुरू करने की आसान हिंदी गाइड

यह पैकेज आपकी अपनी हिंदी टेक्नोलॉजी वेबसाइट के लिए है। हर लेख आपकी साइट के अपने URL पर खुलेगा। किसी दूसरी वेबसाइट का पूरा लेख iframe, embed या RSS के रूप में नहीं दिखेगा। RSS feeds का उपयोग केवल निजी तौर पर आधिकारिक स्रोत ढूँढने के लिए है।

## सबसे पहले: ZIP खोलें

1. ZIP डाउनलोड करके Extract करें।
2. उसके अंदर `techbyss-free-kit` नाम का folder मिलेगा।
3. GitHub पर नई खाली Repository बनाएँ या मौजूदा Repository का backup लेकर उसमें project files रखें।
4. पुरानी Repository को बिना backup के overwrite न करें। यदि आपकी मौजूदा TechByss साइट उसी Repository में है, तो पहले उसका ZIP backup जरूर लें।

## इस सेटअप में क्या है?

- Astro की static वेबसाइट; homepage source `src/pages/index.astro` है।
- आठ शुरुआती विस्तृत हिंदी लेख और आठ category pages।
- हर लेख का अपना URL, CSS/SVG illustration और SEO metadata।
- Search, sitemap, अपनी वेबसाइट का RSS feed और legal/information pages।
- Adsterra के centralized slots हैं, लेकिन अभी बंद हैं।
- रोज सुबह 9 बजे एक नया लेख बनाने की कोशिश करने वाला GitHub Actions workflow।
- AI के लिए provider switch व्यवस्था; default Gemma 4 है, लेकिन भविष्य में compatible provider चुना जा सकता है।

## एक बहुत जरूरी बात — वेबसाइट और AI अलग हैं

वेबसाइट static HTML/CSS/JS है। पाठक जब TechByss खोलते हैं तो कोई AI API नहीं चलती। AI केवल GitHub Actions में लेख तैयार करते समय चलती है। इसलिए AI बंद, paid या unavailable होने पर केवल नया लेख बनना रुकता है; पुराने प्रकाशित लेख और वेबसाइट चलते रहते हैं।

## चरण 1 — GitHub पर project upload करना

1. GitHub में login करें।
2. नई Repository बनाएँ, उदाहरण के लिए `techbyss`।
3. ZIP को अपने कंप्यूटर पर Extract करें।
4. Extract हुए `techbyss-free-kit` folder के **अंदर की सभी files और folders** Repository के root में upload करें। ध्यान रखें कि ऐसा न हो कि GitHub में दोहरा folder `techbyss-free-kit/techbyss-free-kit/` बन जाए।
5. Commit changes करें। Branch का नाम `main` रखें।

अगर GitHub की वेबसाइट पर एक साथ folder upload करना कठिन लगे, तो स्क्रीनशॉट भेजें; मैं आपको उसी स्क्रीन पर एक-एक कदम बताऊँगा। GitHub कनेक्शन वाला plugin आवश्यक नहीं है।

## चरण 2 — Cloudflare Pages जोड़ना

पहले GitHub upload और build check पास होने दें। फिर Cloudflare में:

1. Cloudflare Dashboard खोलें।
2. Workers & Pages → Pages → Create project → Connect to Git चुनें।
3. GitHub account अनुमति देकर TechByss Repository चुनें।
4. Production branch `main` चुनें।
5. Root directory खाली/`/` रखें।
6. Build command: `npm run build`
7. Build output directory: `dist`
8. Deploy दबाएँ।

यह static Pages प्रोजेक्ट है। इसमें Pages Functions, D1, R2, database या paid add-on न जोड़ें। यदि आपका पुराना `techbyss.pages.dev` पहले से किसी Pages project में चल रहा है, तो उसे delete या overwrite करने से पहले उसका backup और project settings देखें। आप स्क्रीनशॉट भेजें; मैं सही विकल्प पहचानने में मदद करूँगा।

## चरण 3 — Cloudflare Workers AI / Gemma को जोड़ना

यह Gemini API नहीं, Google का अलग open model Gemma 4 है। इसे Cloudflare Workers AI के माध्यम से चलाया जाता है।

1. Cloudflare Dashboard में Workers AI खोलें।
2. Use REST API चुनें।
3. Create a Workers AI API Token पर क्लिक करें।
4. Cloudflare के अपने तैयार permission preset को ही रखें। Global API Key न लें और account/billing admin permission न जोड़ें।
5. API token को सुरक्षित जगह copy करें।
6. Cloudflare Account ID copy करें।
7. GitHub Repository → Settings → Secrets and variables → Actions खोलें।
8. New repository secret बनाएँ:
   - Name: `CF_ACCOUNT_ID` / Secret: Cloudflare Account ID
   - Name: `CF_API_TOKEN` / Secret: नया Workers AI token
9. `AI_PROVIDER` न डालें तो default `cloudflare-workers-ai` रहेगा। `AI_MODEL` भी न डालें तो default Gemma 4 होगा।

API token किसी chat, README, source code, public issue या सामान्य file में न लिखें। केवल GitHub Secrets में रखें।

## चरण 4 — पहली बार workflow test करना

1. GitHub Repository में Actions tab खोलें।
2. `Daily original TechByss article (no paid fallback)` चुनें।
3. Run workflow दबाएँ।
4. Run पूरा होने के बाद logs देखें।

यदि स्रोत मिले, AI उपलब्ध हो, पर्याप्त लंबा लेख बने और सभी checks पास हों तो नई Markdown file जोड़ी जाएगी। GitHub पर नया commit आएगा और Cloudflare Pages अपने आप नया build/deploy करेगा। पहले run में सफल लेख बनना quota, model capacity, source और quality gate पर निर्भर करेगा; यह गारंटी नहीं है।

## रोज का कार्यक्रम

Workflow रोज 09:00 बजे भारतीय समय (IST) पर एक नया लेख बनाने की कोशिश करेगा। लक्ष्य लगभग 1,500–1,900 शब्द है; 1,200 शब्द से छोटा लेख रोक दिया जाता है।

कभी-कभी लेख न बने तो इसका अर्थ वेबसाइट बंद होना नहीं है। कारण हो सकते हैं: मुफ्त AI quota खत्म, मॉडल व्यस्त, स्रोत उपलब्ध न होना, लेख छोटा होना, तथ्य-जाँच/समानता जाँच fail होना या build fail होना। इस स्थिति में कोई संदिग्ध लेख publish नहीं होगा।

## AI provider भविष्य में कैसे बदलेंगे?

पूरी गाइड `AI-PROVIDER-SWITCH-HI.md` में है। संक्षेप में तीन विकल्प हैं:

- `cloudflare-workers-ai`: अभी का default Gemma 4 provider।
- `openai-compatible`: किसी ऐसे भविष्य के provider को चुनना जो OpenAI-compatible `/chat/completions` API देता हो। उसकी free policy और billing पहले जाँचना जरूरी है।
- `disabled`: AI पूरी तरह बंद; वेबसाइट चालू रहेगी, नए AI लेख नहीं बनेंगे।

Provider अपने आप switch नहीं होगा। इससे किसी अनजान paid API पर खर्च होने से बचेंगे। गैर-OpenAI-compatible service के लिए अलग adapter जोड़ना पड़ेगा; मैं provider तय होने पर यह बदलाव कर सकता हूँ।

## Free plan की महत्वपूर्ण सावधानियाँ

- Cloudflare Pages और Workers को Free पर ही रखें। Workers Paid या prepaid credits activate न करें।
- Cloudflare Workers AI की जाँची गई मुफ्त सीमा 10,000 Neurons/day है। वास्तविक लेख और review इस सीमा में हमेशा फिट होंगे, इसकी गारंटी नहीं है। Quota खत्म होने पर workflow article skip करेगा।
- मॉडल की Free eligibility और Cloudflare की pricing बदल सकती है। अगर किसी मॉडल के लिए upgrade/payment माँगा जाए तो आगे न बढ़ें; स्क्रीनशॉट भेजें।
- कोई कंपनी हमेशा मुफ्त plan की गारंटी नहीं देती। लेकिन AI बंद होने पर भी पुरानी static वेबसाइट चलती रहेगी।
- GitHub Actions standard runners public repositories के लिए मुफ्त हैं। Private repository पर free-minute quota लागू होता है।

## Index file कहाँ है?

Astro में source homepage `src/pages/index.astro` में होता है। Build के समय `dist/index.html` बनती है। इसलिए ZIP के root में `index.html` नहीं दिखेगी; यह सामान्य है।

## अगर कोई error आए

मुझे GitHub Actions की लाल error screen या Cloudflare build log का screenshot भेजें। API token, secret values, passwords या private keys छिपाकर ही screenshot भेजें। मैं आपको एक-एक कदम बताऊँगा।

## तकनीकी जांच

इस पैकेज में AI provider adapters के पाँच offline tests हैं। पूर्ण Astro production build को GitHub Actions की पहली सफल run में सत्यापित करना होगा; तैयारी वाले वातावरण में npm registry connection उपलब्ध नहीं था।
