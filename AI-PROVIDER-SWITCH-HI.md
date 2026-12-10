# TechByss: AI बदलने की आसान गाइड

यह प्रोजेक्ट एक AI कंपनी पर स्थायी रूप से निर्भर नहीं है। AI बदलने के लिए पूरे प्रोजेक्ट का कोड बदलने की जरूरत नहीं है; GitHub की Repository Variables और Secrets बदलकर provider चुना जा सकता है।

## अभी का default

- `AI_PROVIDER` खाली हो तो default `cloudflare-workers-ai` है।
- Default model: `@cf/google/gemma-4-26b-a4b-it` (Google Gemma 4).
- Cloudflare के लिए GitHub Secrets: `CF_ACCOUNT_ID` और `CF_API_TOKEN`.
- AI केवल GitHub Actions में लेख बनाते समय चलता है। साइट के पाठक AI API नहीं चलाते।

## तीन मोड

### 1. Cloudflare Workers AI (अभी का मुफ्त-लक्ष्य)

Repository → Settings → Secrets and variables → Actions:

- Repository Variable `AI_PROVIDER` = `cloudflare-workers-ai` (या इसे खाली छोड़ सकते हैं; यही default है)
- Repository Variable `AI_MODEL` = `@cf/google/gemma-4-26b-a4b-it`
- Repository Secrets `CF_ACCOUNT_ID` और `CF_API_TOKEN` भरे रहें।

Cloudflare खाते को Workers Free पर ही रखें। कोई Paid plan या prepaid credits चालू न करें। Model catalog और pricing समय के साथ बदल सकते हैं; हर बदलाव से पहले Cloudflare की current free eligibility देखें। अगर चुना गया model Free पर उपलब्ध न हो तो request fail होगी; यह workflow अपने आप Paid plan या दूसरी service पर switch नहीं करेगा।

### 2. दूसरा OpenAI-compatible provider (केवल भविष्य में, हाथ से चयन)

यह adapter ऐसे किसी provider के लिए है जो OpenAI-compatible `/chat/completions` API देता हो। हर provider की free limits, data rules और terms अलग होती हैं; पहले उनकी जाँच जरूरी है। कोई provider default से सक्रिय नहीं होगा।

GitHub Repository → Settings → Secrets and variables → Actions:

**Variables**
- `AI_PROVIDER` = `openai-compatible`
- `AI_BASE_URL` = provider का HTTPS API base URL, उदाहरण `https://api.example.com/v1`
- `AI_MODEL` = provider का model ID

**Secret**
- `AI_API_KEY` = उस provider की API key

फिर Actions → Daily original TechByss article → Run workflow से परीक्षण करें। Provider बदलने पर पुरानी Cloudflare secrets delete करना जरूरी नहीं; वे उपयोग नहीं होंगी जब तक `AI_PROVIDER=cloudflare-workers-ai` न हो।

### 3. AI पूरी तरह बंद करना

Repository Variable `AI_PROVIDER` = `disabled` रखें। रोज का workflow चलेगा, लेकिन कोई AI API call नहीं होगी और कोई article generate नहीं होगा। पुरानी साइट और लेख सामान्य रूप से चलते रहेंगे।

## पैसे अपने आप खर्च न हों — जरूरी नियम

- Workflow में automatic paid fallback नहीं है।
- AI request fail होने पर उसी provider पर retry loop नहीं है; उस दिन प्रकाशन skip होगा।
- इस workflow में Workers Paid plan, AI Gateway prepaid credits या किसी दूसरे provider को activate करने का कोई action नहीं है।
- Cloudflare Workers AI Free की documented allocation 10,000 Neurons/day है; सीमा/मॉडल पात्रता बदल सकती है। Free account पर quota समाप्त होने पर request fail होनी चाहिए। खाता Workers Free पर रखें और billing/upgrade का prompt दिखे तो upgrade न करें।
- OpenAI-compatible provider चुनना एक स्पष्ट manual बदलाव है। उसकी billing किसी तीसरे पक्ष के control में हो सकती है, इसलिए उसे तभी चुनें जब उसकी no-cost सीमा और billing controls जाँच लिए हों।
- कोई भी provider हमेशा मुफ्त रहने की गारंटी नहीं देता। Site static है: AI बंद होने पर भी पहले से published pages चलते रहेंगे।

## तकनीकी रूप से क्या समर्थित है?

- Cloudflare Workers AI adapter (Gemma 4 default; `AI_MODEL` बदलकर अन्य compatible Workers AI chat model चुन सकते हैं, पर पहले Free eligibility जाँचें)
- Generic OpenAI-compatible Chat Completions adapter
- Disabled/manual-only mode

Anthropic-style, Google Gemini-specific या अन्य non-OpenAI-compatible APIs को सीधे switch नहीं किया जा सकता; उनके लिए अलग adapter जोड़ना होगा। भविष्य में मैं आपके चुने हुए provider के अनुसार यह बदलाव कर सकता हूँ।

## सुरक्षा

किसी भी API key/token को चैट, public GitHub file, README, issue या source code में न लिखें। केवल GitHub Repository Secrets में रखें।
