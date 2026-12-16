# JEEVAN LAL GARASIYA – OPEN WORLD

यह GitHub Pages पर चलने वाला शुरुआती 3D browser game demo है।

## फाइलें
- `index.html` — गेम का मुख्य पेज और मेन्यू
- `style.css` — गेम का डिजाइन और मोबाइल UI
- `game.js` — Three.js 3D दुनिया, कैरेक्टर, गाड़ी, कंट्रोल और मिशन

## GitHub पर अपलोड
1. GitHub में अपनी repository खोलें।
2. `Add file` → `Upload files` चुनें।
3. तीनों फाइलें (`index.html`, `style.css`, `game.js`) अपलोड करें।
4. Commit changes दबाएँ।
5. Repository → Settings → Pages खोलें।
6. Deploy from a branch चुनें।
7. Branch `main`, folder `/ (root)` चुनकर Save करें।
8. कुछ मिनट बाद GitHub Pages URL खोलें।

## चलाने के लिए
Three.js CDN से लोड होता है, इसलिए पहली बार इंटरनेट आवश्यक है। GitHub Pages पर चलाना सबसे आसान है। मोबाइल में Chrome या अन्य आधुनिक WebGL browser उपयोग करें।

## कंट्रोल
### मोबाइल
- बायाँ जॉयस्टिक: चलना
- JUMP: कूदना
- RUN: तेज चलना
- ENTER: स्कॉर्पियो में बैठना/बाहर आना
- स्क्रीन पर उंगली घुमाएँ: कैमरा घुमाना

### PC
- W/A/S/D: चलना या गाड़ी चलाना
- Shift: दौड़ना
- Space: कूदना
- E: गाड़ी में बैठना/बाहर आना
- माउस: कैमरा
- Esc: Pause

## इस Phase 1 डेमो में काम करने वाली चीजें
- 3D procedural city और इमारतें
- पाँच कैरेक्टर चुनने का मेन्यू और अलग रंग/रूप
- तीसरे व्यक्ति का कैमरा
- पैदल चलना, दौड़ना और कूदना
- ब्लैक SUV/Scorpio-शैली की गाड़ी चलाना
- मोबाइल touch controls और PC keyboard controls
- एक शुरुआती मिशन और इनाम
- दिन-रात का सरल चक्र
- स्थानीय सेविंग (पैसा, पोजीशन, मिशन)

## अभी शामिल नहीं / आगे विकास चाहिए
- असली विस्तृत 3D मानव मॉडल और motion-capture animation
- असली वाहन मॉडल, ट्रैफिक AI और पैदल NPC
- बैंक, जेल, व्यवसाय, घर खरीदना, मौसम के सभी प्रभाव
- हेलीकॉप्टर/जेट, underground city के पूर्ण मिशन
- असली online multiplayer के लिए backend/server
- Android APK और Windows installer

## जरूरी
यह एक शुरुआती playable prototype है, पूरा AAA गेम नहीं। Three.js CDN के कारण इंटरनेट कनेक्शन जरूरी है। ऑनलाइन मल्टीप्लेयर केवल फ्रंटएंड HTML से संभव नहीं; इसके लिए सर्वर और नेटवर्किंग की जरूरत होगी।
