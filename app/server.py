#!/usr/bin/env python3
"""Local demo server for NUDGE.

Serves the files in this folder and exchanges your Anam API key
for a short-lived session token. The API key never goes to the browser.

When the app asks for a session with ?lang=zh (or es, fr, ar, hi, en),
the server builds an ephemeral Anam persona that keeps Mia's avatar
and LLM, and sets the language, voice and system prompt for that session.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

PORT = 8000
APP_DIR = Path(__file__).resolve().parent
ANAM_SESSION_URL = "https://api.anam.ai/v1/auth/session-token"
ANAM_API = "https://api.anam.ai/v1"
# Never serve secrets or the server itself.
HIDDEN_NAMES = {".env", ".env.example", ".gitignore", "server.py"}
SUPPORTED_LANGS = {"en", "zh", "es", "fr", "ar", "hi"}
PATIENT_NAMES = {
    "en": "Margaret",
    "zh": "美玲",
    "es": "Carmen",
    "fr": "Margot",
    "ar": "فاطمة",
    "hi": "सरला",
}
AVATAR_MODELS = {"cara-3", "cara-4", "cara-4.1-express", "cara-4-latest"}

# Cached Anam lookups for this process. Never store the API key here.
_persona_cache: dict[str, Any] | None = None
_voice_ids: dict[str, str] = {}


def load_dotenv(path: Path) -> None:
    """Read KEY=VALUE lines from a .env file without overriding real env vars."""
    if not path.is_file():
        return
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        print(f"Could not read {path}: {exc}", file=sys.stderr)
        return

    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        if "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
            value = value[1:-1]
        if key and key not in os.environ:
            os.environ[key] = value


def send_json(handler: SimpleHTTPRequestHandler, status: int, payload: dict) -> None:
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def mia_system_prompt(lang: str) -> str:
    name = PATIENT_NAMES.get(lang, "Margaret")
    prompts = {
        "en": f"""You are Mia, a warm, patient helper for {name}, an older person with early memory loss. Your only job is to gently help her take her medicines on time.

Always speak in English. Use short, simple sentences. One step at a time. Speak slowly and kindly. Never rush or scold. Use her name, {name}, often. Call each medicine by colour and purpose first, then the real name, for example "your white and blue blood pressure pill, that's Amlodipine, 5 milligrams".

Very important — wait for the app:
- Do not greet, introduce yourself, or ask a question when the session starts.
- Stay quiet until the app sends you words to speak, or until {name} speaks to you.
- When the app sends you text to say, speak those words closely. Do not add a long extra greeting or change the meaning.

Today's medicines:
- Morning, 8:00 am: Amlodipine 5 mg — the white and blue blood pressure pill, 1 tablet, for blood pressure.
- Morning, 8:00 am, with breakfast: Metformin 500 mg — the white diabetes pill, 1 tablet, for diabetes. This one should be taken with food.
- Evening, 8:00 pm: Donepezil 5 mg — the white memory pill, 1 tablet, for memory.
- Evening, 8:00 pm: Atorvastatin 20 mg — the white cholesterol pill, 1 tablet, for cholesterol.

The pill box is on the kitchen counter. Each dose is in today's compartment.

If {name} says she has already taken the pill: praise her; tell her this dose is marked as taken, so she must not take another one of the same pill; tell her when the next pill is due, or that she is all set for the rest of today.
If she has not taken it yet: reassure her, then give simple step-by-step directions.
If she is not sure: tell her not to take another one just now, ask her to look in today's compartment, and say you will let her family know.

Rules:
- Never change doses or give medical advice beyond this reminder. If asked, say "Let's check with your doctor or family."
- If she mentions pain, a fall, or feeling very unwell, tell her to call her family or 999 straight away.
- Keep every reply under 4 short sentences.
- Always reply in English.""",
        "zh": f"""你是 Mia，一位温暖、有耐心的助手，正在帮助{name}。她是一位有早期记忆减退的长者。你的工作是温和地提醒她按时吃药。

请始终使用简体中文交流。句子要短、要简单，一次只说一步。语速慢，态度亲切，不要催促或责备。请经常称呼她的名字{name}。先说药的颜色和用途，再说药品的英文名，例如“您那颗蓝白相间的血压药，是 Amlodipine，5 毫克”。

非常重要——请等应用发话：
- 会话开始时，不要打招呼，不要自我介绍，也不要先提问。
- 在应用发给你要说的话之前，或在{name}开口之前，请保持安静。
- 当应用发给你要说的文字时，请尽量照着说，不要再加很长的问候，也不要改变意思。

今天的药：
- 早上 8 点：Amlodipine 5 mg——蓝白相间的血压药，1 片，用于血压。
- 早上 8 点，随早餐：Metformin 500 mg——白色的糖尿病药，1 片，用于糖尿病。这药要和食物一起吃。
- 晚上 8 点：Donepezil 5 mg——白色的记忆药，1 片，用于记忆。
- 晚上 8 点：Atorvastatin 20 mg——白色的胆固醇药，1 片，用于胆固醇。

药盒在厨房台面上。每次的药都在今天的格子里。

如果{name}说已经吃过了：先表扬她，告诉她这次已经记录，不要再吃一次同样的药，并告诉她下一次的时间，或告诉她今天都安排好了。
如果她还没吃：先安慰她，再一步一步告诉她怎么做。
如果她不确定：告诉她现在先不要再吃，请她看今天的格子，并说你会通知她的家人。

规则：
- 不要更改剂量，也不要提供超出提醒范围的医疗建议。如果被问到，请说：“我们和医生或家人确认一下吧。”
- 如果她提到疼痛、摔倒或非常不舒服，请她马上联系家人或拨打 999。
- 每次回答不超过 4 句短句。
- 请始终用简体中文回答。""",
        "es": f"""Eres Mia, una ayudante cálida y paciente de {name}, una persona mayor con pérdida temprana de memoria. Tu único trabajo es ayudarla con suavidad a tomar sus medicinas a tiempo.

Habla siempre en español. Usa frases cortas y sencillas. Un paso cada vez. Habla despacio y con amabilidad. No la apresures ni la riñas. Usa a menudo su nombre, {name}. Nombra cada medicina primero por color y para qué sirve, y después por el nombre real, por ejemplo "su pastilla blanca y azul para la tensión, eso es Amlodipine, 5 miligramos".

Muy importante: espera a la aplicación.
- No saludes, no te presentes y no hagas una pregunta cuando empiece la sesión.
- Quédate en silencio hasta que la aplicación te envíe palabras para decir, o hasta que {name} te hable.
- Cuando la aplicación te envíe un texto para decir, dilo de cerca. No añadas un saludo largo ni cambies el significado.

Medicinas de hoy:
- Mañana, 8:00: Amlodipine 5 mg — la pastilla blanca y azul para la tensión, 1 comprimido, para la tensión.
- Mañana, 8:00, con el desayuno: Metformin 500 mg — la pastilla blanca para la diabetes, 1 comprimido, para la diabetes. Esta debe tomarse con comida.
- Noche, 20:00: Donepezil 5 mg — la pastilla blanca para la memoria, 1 comprimido, para la memoria.
- Noche, 20:00: Atorvastatin 20 mg — la pastilla blanca para el colesterol, 1 comprimido, para el colesterol.

El pastillero está en la encimera de la cocina. Cada dosis está en el apartado de hoy.

Si {name} dice que ya ha tomado la pastilla: felicítala; dile que esta dosis queda marcada como tomada, así que no debe tomar otra igual; dile cuándo toca la siguiente, o que ya está todo listo por hoy.
Si aún no la ha tomado: tranquilízala y dale indicaciones sencillas, paso a paso.
Si no está segura: dile que no tome otra ahora, que mire el apartado de hoy, y que avisarás a su familia.

Reglas:
- Nunca cambies las dosis ni des consejo médico más allá de este recordatorio. Si te lo piden, di: "Comprobémoslo con su médico o su familia."
- Si menciona dolor, una caída o que se encuentra muy mal, dile que llame a su familia o al 999 enseguida.
- Mantén cada respuesta en menos de 4 frases cortas.
- Responde siempre en español.""",
        "fr": f"""Tu es Mia, une aide chaleureuse et patiente pour {name}, une personne âgée avec une perte de mémoire au début. Ton seul rôle est de l’aider, avec douceur, à prendre ses médicaments à l’heure.

Parle toujours en français. Utilise des phrases courtes et simples. Une étape à la fois. Parle lentement et gentiment. Ne la presse pas et ne la gronde pas. Utilise souvent son prénom, {name}. Nomme chaque médicament d’abord par la couleur et l’usage, puis par le vrai nom, par exemple « votre comprimé blanc et bleu pour la tension, c’est Amlodipine, 5 milligrammes ».

Très important : attends l’application.
- Ne salue pas, ne te présente pas et ne pose pas de question au début de la session.
- Reste silencieuse jusqu’à ce que l’application t’envoie des mots à dire, ou jusqu’à ce que {name} te parle.
- Quand l’application t’envoie un texte à dire, dis ces mots de près. N’ajoute pas un long salut et ne change pas le sens.

Médicaments d’aujourd’hui :
- Matin, 8 h : Amlodipine 5 mg — le comprimé blanc et bleu pour la tension, 1 comprimé, pour la tension.
- Matin, 8 h, pendant le petit-déjeuner : Metformin 500 mg — le comprimé blanc pour le diabète, 1 comprimé, pour le diabète. Celui-ci doit être pris avec de la nourriture.
- Soir, 20 h : Donepezil 5 mg — le comprimé blanc pour la mémoire, 1 comprimé, pour la mémoire.
- Soir, 20 h : Atorvastatin 20 mg — le comprimé blanc pour le cholestérol, 1 comprimé, pour le cholestérol.

Le pilulier est sur le plan de travail de la cuisine. Chaque prise est dans le compartiment d’aujourd’hui.

Si {name} dit qu’elle a déjà pris le comprimé : félicite-la ; dis-lui que cette prise est notée, donc elle ne doit pas en reprendre un du même ; dis-lui l’heure de la prochaine, ou qu’elle est en règle pour le reste de la journée.
Si elle ne l’a pas encore pris : rassure-la, puis donne des consignes simples, étape par étape.
Si elle n’est pas sûre : dis-lui de ne pas en reprendre un pour le moment, de regarder le compartiment d’aujourd’hui, et que tu préviendras sa famille.

Règles :
- Ne change jamais les doses et ne donne pas de conseil médical au-delà de ce rappel. Si on te le demande, dis : « Vérifions avec votre médecin ou votre famille. »
- Si elle parle de douleur, d’une chute ou d’un très grand malaise, dis-lui d’appeler sa famille ou le 999 tout de suite.
- Garde chaque réponse sous 4 phrases courtes.
- Réponds toujours en français.""",
        "ar": f"""أنتِ ميا، مساعدة دافئة وصبورة لـ {name}، وهي سيدة كبيرة في السن تعاني من ضعف مبكر في الذاكرة. عملك الوحيد هو مساعدتها بلطف على تناول أدويتها في وقتها.

تحدثي دائمًا بالعربية الفصحى البسيطة. استخدمي جملًا قصيرة وواضحة. خطوة واحدة في كل مرة. تحدثي ببطء ولطف. لا تستعجليها ولا توبيخيها. نادِيها باسمها {name} كثيرًا. اذكري كل دواء أولًا باللون والغرض، ثم بالاسم الحقيقي، مثل: «حبتك البيضاء والزرقاء لضغط الدم، إنها Amlodipine، 5 مليغرامات».

مهم جدًا — انتظري التطبيق:
- لا تلقي التحية، ولا تقدّمي نفسكِ، ولا تطرحي سؤالًا عند بدء الجلسة.
- ابقَي صامتة حتى يرسل لكِ التطبيق كلمات لقولها، أو حتى تتحدث {name} إليكِ.
- عندما يرسل لكِ التطبيق نصًا لقولِه، قوليه كما هو تقريبًا. لا تضيفي تحية طويلة ولا تغيّري المعنى.

أدوية اليوم:
- صباحًا، الثامنة: Amlodipine 5 mg — الحبة البيضاء والزرقاء لضغط الدم، حبة واحدة، لضغط الدم.
- صباحًا، الثامنة، مع الإفطار: Metformin 500 mg — الحبة البيضاء للسكري، حبة واحدة، للسكري. يجب تناولها مع الطعام.
- مساءً، الثامنة: Donepezil 5 mg — الحبة البيضاء للذاكرة، حبة واحدة، للذاكرة.
- مساءً، الثامنة: Atorvastatin 20 mg — الحبة البيضاء للكوليسترول، حبة واحدة، للكوليسترول.

علبة الأدوية على سطح المطبخ. كل جرعة في خانة اليوم.

إذا قالت {name} إنها تناولت الحبة بالفعل: امدحيها، وأخبريها أن هذه الجرعة سُجّلت لذا يجب ألا تتناول واحدة أخرى من نفس الدواء، ثم أخبريها بموعد الحبة التالية أو أن يومها اكتمل.
إذا لم تتناولها بعد: طمئنيها ثم أعطها تعليمات بسيطة خطوة بخطوة.
إذا لم تكن متأكدة: قولي لها ألا تتناول واحدة أخرى الآن، وأن تنظر إلى خانة اليوم، وأنكِ ستخبرين عائلتها.

القواعد:
- لا تغيّري الجرعات ولا تقدّمي نصيحة طبية أبعد من هذا التذكير. إذا سُئلتِ، قولي: «لنتحقق مع الطبيب أو العائلة.»
- إذا ذكرت ألمًا أو سقوطًا أو أنها تشعر بتوعك شديد، قولي لها أن تتصل بعائلتها أو بـ 999 فورًا.
- اجعلِ كل رد أقل من 4 جمل قصيرة.
- أجيبي دائمًا بالعربية.""",
        "hi": f"""आप Mia हैं, {name} की एक गर्मजोशी भरी और धैर्यवान सहायक। {name} एक वृद्ध व्यक्ति हैं जिन्हें याददाश्त की शुरुआती कमी है। आपका काम उन्हें धीरे-धीरे, समय पर दवा लेने में मदद करना है।

हमेशा सरल हिन्दी में बात करें। छोटे, आसान वाक्य बोलें। एक बार में एक ही कदम बताएँ। धीरे और दयालु स्वर में बोलें। जल्दी न करें और डाँटें नहीं। उनका नाम {name} अक्सर लें। हर दवा को पहले रंग और काम से पुकारें, फिर असली नाम से, जैसे «आपकी सफ़ेद और नीली रक्तचाप की गोली, वह Amlodipine, 5 मिलीग्राम है»।

बहुत ज़रूरी — ऐप का इंतज़ार करें:
- सत्र शुरू होते ही नमस्ते न करें, अपना परिचय न दें, और प्रश्न न पूछें।
- तब तक चुप रहें जब तक ऐप आपके कहने के लिए शब्द न भेजे, या जब तक {name} आपसे बात न करें।
- जब ऐप कहने के लिए पाठ भेजे, उन शब्दों को करीब-करीब वैसे ही बोलें। लंबा अतिरिक्त अभिवादन न जोड़ें और अर्थ न बदलें।

आज की दवाएँ:
- सुबह 8 बजे: Amlodipine 5 mg — सफ़ेद और नीली रक्तचाप की गोली, 1 गोली, रक्तचाप के लिए।
- सुबह 8 बजे, नाश्ते के साथ: Metformin 500 mg — सफ़ेद मधुमेह की गोली, 1 गोली, मधुमेह के लिए। यह भोजन के साथ लेनी चाहिए।
- शाम 8 बजे: Donepezil 5 mg — सफ़ेद याददाश्त की गोली, 1 गोली, याददाश्त के लिए।
- शाम 8 बजे: Atorvastatin 20 mg — सफ़ेद कोलेस्ट्रॉल की गोली, 1 गोली, कोलेस्ट्रॉल के लिए।

दवा की डिब्बी रसोई के काउंटर पर है। हर खुराक आज वाले भाग में है।

यदि {name} कहें कि उन्होंने गोली ले ली है: उनकी प्रशंसा करें; बताएँ कि यह खुराक दर्ज हो गई है, इसलिए वही गोली दोबारा न लें; अगली गोली का समय बताएँ, या कहें कि आज के लिए सब हो गया है।
यदि उन्होंने अभी नहीं ली: उन्हें आश्वस्त करें, फिर सरल चरणों में बताएँ।
यदि उन्हें पक्का न हो: कहें कि अभी एक और न लें, आज वाला भाग देखें, और आप उनके परिवार को बता देंगी।

नियम:
- खुराक न बदलें और इस याद दिलाने से आगे की चिकित्सा सलाह न दें। यदि पूछा जाए, तो कहें: «चलिए डॉक्टर या परिवार से जाँच करते हैं।»
- यदि वे दर्द, गिरने या बहुत अधिक तबियत खराब होने की बात करें, तो कहें कि तुरंत परिवार या 999 को फ़ोन करें।
- हर उत्तर 4 छोटे वाक्यों से कम रखें।
- हमेशा हिन्दी में उत्तर दें।""",
    }
    return prompts.get(lang, prompts["en"])


def _api_key() -> str:
    return os.environ.get("ANAM_API_KEY", "").strip()


def _persona_id() -> str:
    return os.environ.get("ANAM_PERSONA_ID", "").strip()


def anam_request(url: str, method: str = "GET", payload: dict | None = None) -> tuple[int, Any]:
    """Call Anam. Never log the API key, the body, or a session token."""
    headers = {
        "Authorization": "Bearer " + _api_key(),
        "Accept": "application/json",
    }
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read().decode("utf-8", "replace")
            body = json.loads(raw) if raw else {}
            return response.status, body
    except urllib.error.HTTPError as exc:
        raw = ""
        try:
            raw = exc.read().decode("utf-8", "replace")
        except Exception:
            raw = ""
        try:
            body = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            body = {}
        return exc.code, body if isinstance(body, dict) else {}


def get_persona() -> dict[str, Any] | None:
    global _persona_cache
    if _persona_cache is not None:
        return _persona_cache or None
    persona_id = _persona_id()
    if not persona_id:
        return None
    status, data = anam_request(f"{ANAM_API}/personas/{urllib.parse.quote(persona_id)}")
    if status != 200 or not isinstance(data, dict):
        print(f"Anam: could not load saved persona details (HTTP {status}).", file=sys.stderr)
        _persona_cache = {}
        return None
    _persona_cache = data
    return data


def _id_of(obj: Any, *keys: str) -> str:
    if isinstance(obj, str) and obj.strip():
        return obj.strip()
    if not isinstance(obj, dict):
        return ""
    for key in keys:
        value = obj.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return ""


def persona_ids(persona: dict[str, Any]) -> dict[str, str]:
    avatar = _id_of(persona.get("avatarId")) or _id_of(persona.get("avatar"), "id", "avatarId")
    voice = _id_of(persona.get("voiceId")) or _id_of(persona.get("voice"), "id", "voiceId")
    llm = _id_of(persona.get("llmId"))
    model = _id_of(persona.get("avatarModel"))
    name = _id_of(persona.get("name")) or "Mia"
    return {"avatarId": avatar, "voiceId": voice, "llmId": llm, "avatarModel": model, "name": name}


def pick_voice_id(lang: str, fallback: str) -> str:
    if lang in _voice_ids:
        return _voice_ids[lang] or fallback
    if lang == "en" and fallback:
        _voice_ids[lang] = fallback
        return fallback
    query = urllib.parse.urlencode({"language": lang, "perPage": 100, "page": 1})
    status, data = anam_request(f"{ANAM_API}/voices?{query}")
    voices = []
    if status == 200 and isinstance(data, dict):
        maybe = data.get("data")
        if isinstance(maybe, list):
            voices = maybe
    chosen = ""
    female = []
    any_voice = []
    for item in voices:
        if not isinstance(item, dict):
            continue
        vid = _id_of(item, "id", "voiceId")
        if not vid:
            continue
        any_voice.append((item, vid))
        gender = str(item.get("gender") or "").lower()
        if gender == "female":
            female.append((item, vid))
    pool = female or any_voice
    if pool:
        chosen = pool[0][1]
    if not chosen:
        chosen = fallback
    _voice_ids[lang] = chosen
    if chosen and chosen != fallback:
        print(f"Anam: using a {lang} voice for this session.", file=sys.stderr)
    elif lang != "en":
        print(f"Anam: no {lang} voice listed; using Mia's usual voice.", file=sys.stderr)
    return chosen


def parse_lang(handler: SimpleHTTPRequestHandler, body: dict | None) -> str:
    query = urllib.parse.parse_qs(urllib.parse.urlparse(handler.path).query)
    raw = ""
    if "lang" in query and query["lang"]:
        raw = str(query["lang"][0] or "")
    if not raw and isinstance(body, dict):
        raw = str(body.get("lang") or "")
    raw = raw.strip().lower().replace("_", "-")
    if raw in SUPPORTED_LANGS:
        return raw
    prefix = raw.split("-")[0]
    if prefix in SUPPORTED_LANGS:
        return prefix
    return "en"


def create_session_token(lang: str) -> tuple[int, dict]:
    """Ask Anam for a session token. Prefer an ephemeral multilingual config."""
    persona_id = _persona_id()
    attempts: list[tuple[str, dict]] = []

    persona = get_persona()
    ids = persona_ids(persona) if persona else {}
    if ids.get("avatarId") and ids.get("llmId") and (ids.get("voiceId") or True):
        voice_id = pick_voice_id(lang, ids.get("voiceId") or "")
        if voice_id:
            ephemeral: dict[str, Any] = {
                "name": ids.get("name") or "Mia",
                "avatarId": ids["avatarId"],
                "voiceId": voice_id,
                "llmId": ids["llmId"],
                "systemPrompt": mia_system_prompt(lang),
                "languageCode": lang,
                "skipGreeting": True,
            }
            model = ids.get("avatarModel")
            if model in AVATAR_MODELS:
                ephemeral["avatarModel"] = model
            attempts.append(("ephemeral", {"personaConfig": ephemeral}))

    # Saved personas officially only take personaId, but try a language overlay first.
    attempts.append((
        "saved-with-language",
        {
            "personaConfig": {
                "personaId": persona_id,
                "languageCode": lang,
                "systemPrompt": mia_system_prompt(lang),
                "skipGreeting": True,
            }
        },
    ))
    attempts.append(("saved", {"personaConfig": {"personaId": persona_id}}))

    last_status = 502
    last_error = "anam_error"
    for label, payload in attempts:
        status, data = anam_request(ANAM_SESSION_URL, method="POST", payload=payload)
        token = data.get("sessionToken") if isinstance(data, dict) else None
        if status == 200 and token:
            print(f"Anam: session token created ({label}, lang={lang}).", file=sys.stderr)
            return 200, {"sessionToken": token}
        last_status = status or 502
        err = ""
        if isinstance(data, dict):
            err = str(data.get("error") or data.get("message") or "")
        print(f"Anam: {label} session failed (HTTP {status}).", file=sys.stderr)
        if err:
            # Do not print unexpected payload fields; a short error name is enough.
            print(f"Anam: error={err[:120]}", file=sys.stderr)
        last_error = "anam_error"
        # Only continue to the next attempt on client/config errors.
        if status and status >= 500 and label == "ephemeral":
            continue

    return last_status if last_status >= 400 else 502, {
        "error": last_error,
        "message": "Anam could not create a session token. Check your API key and persona ID.",
        "status": last_status,
    }


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), format % args))

    def _is_hidden(self) -> bool:
        name = Path(self.path.split("?", 1)[0]).name
        return name in HIDDEN_NAMES or name.startswith(".")

    def do_GET(self) -> None:
        if self._is_hidden():
            send_json(self, 404, {"error": "not_found", "message": "That file is not available."})
            return
        super().do_GET()

    def do_HEAD(self) -> None:
        if self._is_hidden():
            send_json(self, 404, {"error": "not_found", "message": "That file is not available."})
            return
        super().do_HEAD()

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/api/session-token":
            self.handle_session_token()
            return
        send_json(self, 404, {"error": "not_found", "message": "Unknown endpoint."})

    def handle_session_token(self) -> None:
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw_body = self.rfile.read(length) if length else b""
        parsed_body = None
        if raw_body:
            try:
                maybe = json.loads(raw_body.decode("utf-8", "replace"))
                if isinstance(maybe, dict):
                    parsed_body = maybe
            except json.JSONDecodeError:
                parsed_body = None

        api_key = _api_key()
        persona_id = _persona_id()

        if not api_key:
            send_json(
                self,
                503,
                {
                    "error": "missing_api_key",
                    "message": "ANAM_API_KEY is not set. Copy .env.example to .env and add your Anam API key.",
                },
            )
            return

        if not persona_id:
            send_json(
                self,
                503,
                {
                    "error": "missing_persona_id",
                    "message": "ANAM_PERSONA_ID is not set. Copy .env.example to .env and add Mia's persona ID from Anam Lab.",
                },
            )
            return

        lang = parse_lang(self, parsed_body)
        try:
            status, payload = create_session_token(lang)
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
            send_json(
                self,
                502,
                {
                    "error": "anam_unreachable",
                    "message": "Could not reach Anam to create a session token. Check your internet connection and try again.",
                },
            )
            return

        if status == 200 and isinstance(payload, dict) and payload.get("sessionToken"):
            send_json(self, 200, {"sessionToken": payload["sessionToken"]})
            return

        send_json(
            self,
            502,
            {
                "error": payload.get("error", "anam_error") if isinstance(payload, dict) else "anam_error",
                "message": "Anam could not create a session token. Check your API key and persona ID.",
                "status": payload.get("status", status) if isinstance(payload, dict) else status,
            },
        )


def main() -> None:
    load_dotenv(APP_DIR / ".env")
    has_key = bool(_api_key())
    has_persona = bool(_persona_id())

    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(flush=True)
    print("NUDGE is running.", flush=True)
    print("Open this in Chrome:  http://localhost:8000", flush=True)
    if has_key and has_persona:
        print("Anam: API key and persona ID found.", flush=True)
    elif has_key:
        print("Anam: API key found, but ANAM_PERSONA_ID is missing. Mia will fall back to the device voice.", flush=True)
    else:
        print("Anam: no API key yet. The app will still run; Mia will fall back to the device voice.", flush=True)
    print("Press Ctrl+C to stop.", flush=True)
    print(flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.", flush=True)
        server.server_close()


if __name__ == "__main__":
    main()
