/* NUDGE demo app. All medicine data stays in this browser (localStorage). */
(function () {
  "use strict";

  const STORAGE_KEY = "nudge-demo-v4";
  const OLD_STORAGE_KEYS = ["steady-demo-v1", "steady-demo-v2", "steady-demo-v3", "nudge-demo-v3"];
  const PATIENT_NAME = "Margaret";

  const LANG_KEY = "nudge-lang";
  const LANGS = [
    { id: "en", native: "English", locale: "en-GB", dir: "ltr", htmlLang: "en-GB", name: "Margaret", spokenName: "Margaret", fullName: "Margaret Smith" },
    { id: "zh", native: "中文", locale: "zh-CN", dir: "ltr", htmlLang: "zh-CN", name: "美玲", spokenName: "Meiling", fullName: "美玲" },
    { id: "es", native: "Español", locale: "es", dir: "ltr", htmlLang: "es", name: "Carmen", spokenName: "Carmen", fullName: "Carmen" },
    { id: "fr", native: "Français", locale: "fr", dir: "ltr", htmlLang: "fr", name: "Margot", spokenName: "Margot", fullName: "Margot" },
    { id: "ar", native: "العربية", locale: "ar", dir: "rtl", htmlLang: "ar", name: "فاطمة", spokenName: "Fatima", fullName: "فاطمة" },
    { id: "hi", native: "हिन्दी", locale: "hi", dir: "ltr", htmlLang: "hi", name: "सरला", spokenName: "Sarla", fullName: "सरला" }
  ];
  const STRINGS = {
  "en": {
    "appTitle": "NUDGE — Medicine reminders",
    "todayPills": "Today's pills",
    "talkToMia": "Talk to Mia",
    "resetDemo": "Reset demo",
    "connectingMia": "Connecting to Mia…",
    "haveYouTakenMedicine": "Have you taken your medicine?",
    "letsTakeItNow": "Let's take it now",
    "carerNotified": "Carer notified",
    "carerNoticeBody": "This is only a demo message. In a real app, {name}'s family would be told she was not sure about this dose.",
    "reminderBeingRead": "The reminder is being read aloud.",
    "yesITookIt": "Yes, I took it",
    "notYet": "Not yet",
    "imNotSure": "I'm not sure",
    "sayOutLoud": "You can also say “yes”, “not yet”, or “I'm not sure” out loud.",
    "iveTakenItNow": "I've taken it now",
    "backToToday": "Back to today's pills",
    "doseTaken": "Dose taken",
    "recentDoses": "Recent doses",
    "historySub": "A simple record of doses marked taken on this device.",
    "setup": "Setup",
    "setupSub": "Add medicines and reminder times for {name}.",
    "prescription": "Prescription",
    "uploadPhotoStrong": "Upload a prescription photo",
    "uploadPhotoHelp": "We'll show the medicines we find, and you can check each one.",
    "uploadPhotoBtn": "Upload prescription photo",
    "uploadPhotoAria": "Upload a prescription photo",
    "addAMedicine": "Add a medicine",
    "enterManually": "Enter details manually",
    "medicineName": "Medicine name",
    "dose": "Dose",
    "colourOrDesc": "Colour or description",
    "reminderTime": "Reminder time",
    "readAloud": "Read reminder aloud",
    "repeatEveryDay": "Repeat every day",
    "enterExactly": "Enter the medicine and dose exactly as shown on the prescription label.",
    "saveMedicine": "Save medicine",
    "addAnother": "Add another medicine",
    "readingRx": "Reading your prescription…",
    "weFoundOne": "We found 1 medicine",
    "weFoundMany": "We found {n} medicines",
    "forPatient": "For {name}",
    "medicineNofM": "Medicine {n} of {total}",
    "whatItsFor": "What it's for",
    "time": "Time",
    "am8": "8am",
    "pm8": "8pm",
    "instructions": "Instructions",
    "pillDescription": "Pill description",
    "quantity": "Quantity",
    "back": "Back",
    "next": "Next",
    "finish": "Finish",
    "close": "Close",
    "navToday": "Today",
    "navHistory": "History",
    "navSetup": "Setup",
    "uploadedPhotoAlt": "Uploaded prescription photo",
    "language": "Language",
    "cancel": "Cancel",
    "reminderTitle": "Reminder",
    "noMedsYet": "No medicines yet",
    "emptyTodayCopy": "Add your prescription in Setup to see today's medicines.",
    "goToSetup": "Go to Setup",
    "takenToday": "Taken today",
    "taken": "TAKEN",
    "notTaken": "NOT TAKEN",
    "takeNow": "Take now",
    "morning": "Morning",
    "afternoon": "Afternoon",
    "evening": "Evening",
    "am": "am",
    "pm": "pm",
    "dueNow": "due now",
    "periodMedicine": "{period} medicine",
    "allSetToday": "You're all set for today, {name}.",
    "miaHereToTalk": "Mia is here if you'd like to talk.",
    "haveYouTakenYour": "Have you taken your {name}?",
    "letsTakeYourNow": "Let's take your {name} now.",
    "wellDone": "Well done, {name}.",
    "dontTakeAnother": "Don't take another one just now.",
    "checkCompartment": "Check today's compartment in your pill box on the kitchen counter.",
    "miaGivingSteps": "Mia is giving you the steps. Follow them, then press I've taken it now.",
    "miaWithYou": "Mia is with you now.",
    "miaCanHear": "Mia can hear you. Talk naturally, or go back when you are finished.",
    "answerOutLoud": "You can answer Mia out loud, or use the buttons below.",
    "miaCouldNotSpeak": "Mia could not speak the question. Reading it aloud instead.",
    "readOnScreen": "Read the question on the screen, then use a button below.",
    "dirPillBox": "Your pill box is on the kitchen counter.",
    "dirLook": "Look in today's compartment for your {name}. That's {drug}, {tablet}.",
    "dirWithFood": "Take one tablet with a glass of water, with your breakfast or some food.",
    "dirWithWater": "Take one tablet with a glass of water.",
    "dirPressTaken": "When you have taken it, press I've taken it now.",
    "doseTakenBanner": "DOSE TAKEN",
    "doseRecorded": "This dose is recorded. Do not take another.",
    "takenLabel": "Taken",
    "historyEmptyNoMeds": "No medicines added yet. Add a prescription in Setup first.",
    "historyEmptyNoneTaken": "Nothing taken yet today.",
    "resetConfirm": "Reset the demo? This clears today's medicines and ticks.",
    "allMedsAdded": "All {n} medicines added",
    "photoError": "Sorry, I couldn't use that picture. Please try another photo.",
    "oneTablet": "1 tablet",
    "phMedName": "e.g. Amlodipine 5 mg",
    "phDose1": "1 tablet",
    "phColour": "White and blue",
    "phDose2": "e.g. 5 mg",
    "phPurpose": "e.g. blood pressure",
    "phInstructions": "e.g. with breakfast",
    "phPillDesc": "e.g. white and blue pill",
    "phQuantity": "e.g. 28",
    "toggleOn": "ON",
    "toggleOff": "OFF",
    "purposeBloodPressure": "blood pressure",
    "purposeDiabetes": "diabetes",
    "purposeMemory": "memory",
    "purposeCholesterol": "cholesterol",
    "instrMorning": "One tablet each morning",
    "instrBreakfast": "With breakfast",
    "instrEvening": "One each evening",
    "colourWhiteBlue": "White and blue pill",
    "colourWhite": "White pill",
    "forPurpose": "for {purpose}",
    "spokenWhiteBlueBP": "white and blue blood pressure pill",
    "spokenWhiteDiabetes": "white diabetes pill",
    "spokenWhiteMemory": "white memory pill",
    "spokenWhiteCholesterol": "white cholesterol pill",
    "helloName": "Hello {name}.",
    "noMedsOnList": "There are no medicines on your list yet. You can add your prescription in Setup.",
    "alreadyTakenAll": "You have already taken today's medicines. You're all set. I'm here if you'd like to talk.",
    "thatsDrugDose": "That's {drug}, {tablet}.",
    "youCanSayYes": "You can say yes, not yet, or I'm not sure.",
    "allSetRestOfToday": "You're all set for the rest of today.",
    "nextPillIs": "Your next pill is your {name} at {time}.",
    "markedTaken": "I've marked your {name} as taken. Please don't take another one of those.",
    "thatsOkayName": "That's okay, {name}.",
    "letsDoTogether": "Let's do it together.",
    "unsureFamily": "Please don't take another {name} just now. Have a look in today's compartment in your pill box on the kitchen counter. I'll let your family know, so they can help you check."
  },
  "zh": {
    "appTitle": "NUDGE — 用药提醒",
    "todayPills": "今天的药",
    "talkToMia": "和 Mia 说话",
    "resetDemo": "重置演示",
    "connectingMia": "正在连接 Mia…",
    "haveYouTakenMedicine": "您吃药了吗？",
    "letsTakeItNow": "我们现在来吃药",
    "carerNotified": "已通知照护人",
    "carerNoticeBody": "这只是一条演示信息。在正式应用中，会告诉 {name} 的家人，她对这次用药不太确定。",
    "reminderBeingRead": "正在朗读提醒。",
    "yesITookIt": "是的，我吃了",
    "notYet": "还没有",
    "imNotSure": "我不确定",
    "sayOutLoud": "您也可以大声说“是的”、“还没有”或“我不确定”。",
    "iveTakenItNow": "我现在已经吃了",
    "backToToday": "返回今天的药",
    "doseTaken": "已经服药",
    "recentDoses": "最近服药记录",
    "historySub": "这是本设备上已标记为服用的简单记录。",
    "setup": "设置",
    "setupSub": "为 {name} 添加药品和提醒时间。",
    "prescription": "处方",
    "uploadPhotoStrong": "上传处方照片",
    "uploadPhotoHelp": "我们会显示找到的药品，您可以逐一核对。",
    "uploadPhotoBtn": "上传处方照片",
    "uploadPhotoAria": "上传处方照片",
    "addAMedicine": "添加药品",
    "enterManually": "手动填写",
    "medicineName": "药品名称",
    "dose": "剂量",
    "colourOrDesc": "颜色或外观",
    "reminderTime": "提醒时间",
    "readAloud": "朗读提醒",
    "repeatEveryDay": "每天重复",
    "enterExactly": "请按处方标签上的内容，准确填写药品和剂量。",
    "saveMedicine": "保存药品",
    "addAnother": "添加另一种药品",
    "readingRx": "正在识别处方…",
    "weFoundOne": "我们找到 1 种药品",
    "weFoundMany": "我们找到 {n} 种药品",
    "forPatient": "患者：{name}",
    "medicineNofM": "药品 {n} / {total}",
    "whatItsFor": "用途",
    "time": "时间",
    "am8": "上午8点",
    "pm8": "晚上8点",
    "instructions": "用法",
    "pillDescription": "药片外观",
    "quantity": "数量",
    "back": "上一步",
    "next": "下一步",
    "finish": "完成",
    "close": "关闭",
    "navToday": "今天",
    "navHistory": "记录",
    "navSetup": "设置",
    "uploadedPhotoAlt": "已上传的处方照片",
    "language": "语言",
    "cancel": "取消",
    "reminderTitle": "提醒",
    "noMedsYet": "还没有药品",
    "emptyTodayCopy": "请先在设置中添加处方，即可看到今天要吃的药。",
    "goToSetup": "前往设置",
    "takenToday": "今天已服用",
    "taken": "已服用",
    "notTaken": "未服用",
    "takeNow": "现在服用",
    "morning": "早上",
    "afternoon": "下午",
    "evening": "晚上",
    "am": "上午",
    "pm": "下午",
    "dueNow": "现在该吃",
    "periodMedicine": "{period}的药",
    "allSetToday": "{name}，今天的药都已经吃完了。",
    "miaHereToTalk": "如果您想聊天，Mia 在这里。",
    "haveYouTakenYour": "您吃过{name}了吗？",
    "letsTakeYourNow": "我们现在来吃{name}。",
    "wellDone": "做得好，{name}。",
    "dontTakeAnother": "现在先不要再吃一次。",
    "checkCompartment": "请查看厨房台面上药盒里今天的格子。",
    "miaGivingSteps": "Mia 正在告诉您步骤。请跟着做，然后按“我现在已经吃了”。",
    "miaWithYou": "Mia 现在和您在一起。",
    "miaCanHear": "Mia 听得见您说话。您可以自然地交谈，结束后再返回。",
    "answerOutLoud": "您可以大声回答 Mia，或使用下面的按钮。",
    "miaCouldNotSpeak": "Mia 暂时无法朗读问题，改为用语音朗读。",
    "readOnScreen": "请阅读屏幕上的问题，然后使用下面的按钮。",
    "dirPillBox": "您的药盒在厨房台面上。",
    "dirLook": "请在今天的格子里找您的{name}。那是{drug}，{tablet}。",
    "dirWithFood": "请用一杯水服药，并与早餐或食物一起服用。",
    "dirWithWater": "请用一杯水服药。",
    "dirPressTaken": "吃完后，请按“我现在已经吃了”。",
    "doseTakenBanner": "已服药",
    "doseRecorded": "这次剂量已记录。请不要再吃一次。",
    "takenLabel": "已服用",
    "historyEmptyNoMeds": "还没有添加药品。请先在设置中添加处方。",
    "historyEmptyNoneTaken": "今天还没有服药记录。",
    "resetConfirm": "要重置演示吗？这将清除今天的药品和已服用标记。",
    "allMedsAdded": "已添加全部 {n} 种药品",
    "photoError": "抱歉，这张照片无法使用。请换一张再试。",
    "oneTablet": "1 片",
    "phMedName": "例如 Amlodipine 5 mg",
    "phDose1": "1 片",
    "phColour": "白色和蓝色",
    "phDose2": "例如 5 mg",
    "phPurpose": "例如 血压",
    "phInstructions": "例如 随早餐服用",
    "phPillDesc": "例如 蓝白相间的药片",
    "phQuantity": "例如 28",
    "toggleOn": "开",
    "toggleOff": "关",
    "purposeBloodPressure": "血压",
    "purposeDiabetes": "糖尿病",
    "purposeMemory": "记忆",
    "purposeCholesterol": "胆固醇",
    "instrMorning": "每天早上一次，一次一片",
    "instrBreakfast": "随早餐服用",
    "instrEvening": "每天晚上一次",
    "colourWhiteBlue": "蓝白相间的药片",
    "colourWhite": "白色药片",
    "forPurpose": "用于{purpose}",
    "spokenWhiteBlueBP": "蓝白相间的血压药",
    "spokenWhiteDiabetes": "白色的糖尿病药",
    "spokenWhiteMemory": "白色的记忆药",
    "spokenWhiteCholesterol": "白色的胆固醇药",
    "helloName": "{name}，您好。",
    "noMedsOnList": "您的清单上还没有药品。您可以在设置中添加处方。",
    "alreadyTakenAll": "今天的药您都已经吃过了。都安排好了。如果想聊天，我就在这里。",
    "thatsDrugDose": "那是{drug}，{tablet}。",
    "youCanSayYes": "您可以说“是的”、“还没有”或“我不确定”。",
    "allSetRestOfToday": "今天剩下的时间都安排好了。",
    "nextPillIs": "下一次要吃的是您的{name}，时间是{time}。",
    "markedTaken": "我已经把您的{name}标记为已服用。请不要再吃一次。",
    "thatsOkayName": "没关系，{name}。",
    "letsDoTogether": "我们一起来做。",
    "unsureFamily": "现在先不要再吃一次{name}。请看一下厨房台面上药盒里今天的格子。我会告诉您的家人，让他们帮您确认。"
  },
  "es": {
    "appTitle": "NUDGE — Recordatorios de medicinas",
    "todayPills": "Pastillas de hoy",
    "talkToMia": "Hablar con Mia",
    "resetDemo": "Reiniciar la demo",
    "connectingMia": "Conectando con Mia…",
    "haveYouTakenMedicine": "¿Ha tomado su medicina?",
    "letsTakeItNow": "Vamos a tomarla ahora",
    "carerNotified": "Cuidador avisado",
    "carerNoticeBody": "Esto es solo un mensaje de demostración. En una aplicación real, se avisaría a la familia de {name} de que no estaba segura de esta dosis.",
    "reminderBeingRead": "El recordatorio se está leyendo en voz alta.",
    "yesITookIt": "Sí, ya la tomé",
    "notYet": "Todavía no",
    "imNotSure": "No estoy segura",
    "sayOutLoud": "También puede decir “sí”, “todavía no” o “no estoy segura” en voz alta.",
    "iveTakenItNow": "Ya la he tomado",
    "backToToday": "Volver a las pastillas de hoy",
    "doseTaken": "Dosis tomada",
    "recentDoses": "Dosis recientes",
    "historySub": "Un registro simple de las dosis marcadas como tomadas en este aparato.",
    "setup": "Ajustes",
    "setupSub": "Añada medicinas y horarios de recordatorio para {name}.",
    "prescription": "Receta",
    "uploadPhotoStrong": "Suba una foto de la receta",
    "uploadPhotoHelp": "Mostraremos las medicinas que encontremos, y usted podrá revisar cada una.",
    "uploadPhotoBtn": "Subir foto de la receta",
    "uploadPhotoAria": "Subir una foto de la receta",
    "addAMedicine": "Añadir una medicina",
    "enterManually": "Escribir los datos a mano",
    "medicineName": "Nombre de la medicina",
    "dose": "Dosis",
    "colourOrDesc": "Color o descripción",
    "reminderTime": "Hora del recordatorio",
    "readAloud": "Leer el recordatorio en voz alta",
    "repeatEveryDay": "Repetir todos los días",
    "enterExactly": "Escriba la medicina y la dosis exactamente como aparecen en la etiqueta de la receta.",
    "saveMedicine": "Guardar medicina",
    "addAnother": "Añadir otra medicina",
    "readingRx": "Leyendo su receta…",
    "weFoundOne": "Hemos encontrado 1 medicina",
    "weFoundMany": "Hemos encontrado {n} medicinas",
    "forPatient": "Para {name}",
    "medicineNofM": "Medicina {n} de {total}",
    "whatItsFor": "Para qué sirve",
    "time": "Hora",
    "am8": "8 de la mañana",
    "pm8": "8 de la noche",
    "instructions": "Instrucciones",
    "pillDescription": "Descripción de la pastilla",
    "quantity": "Cantidad",
    "back": "Atrás",
    "next": "Siguiente",
    "finish": "Terminar",
    "close": "Cerrar",
    "navToday": "Hoy",
    "navHistory": "Historial",
    "navSetup": "Ajustes",
    "uploadedPhotoAlt": "Foto de la receta subida",
    "language": "Idioma",
    "cancel": "Cancelar",
    "reminderTitle": "Recordatorio",
    "noMedsYet": "Todavía no hay medicinas",
    "emptyTodayCopy": "Añada su receta en Ajustes para ver las medicinas de hoy.",
    "goToSetup": "Ir a Ajustes",
    "takenToday": "Tomadas hoy",
    "taken": "TOMADA",
    "notTaken": "NO TOMADA",
    "takeNow": "Tomar ahora",
    "morning": "Mañana",
    "afternoon": "Tarde",
    "evening": "Noche",
    "am": "a. m.",
    "pm": "p. m.",
    "dueNow": "ahora toca",
    "periodMedicine": "Medicina de {period}",
    "allSetToday": "Ya está todo listo por hoy, {name}.",
    "miaHereToTalk": "Mia está aquí si quiere hablar.",
    "haveYouTakenYour": "¿Ha tomado su {name}?",
    "letsTakeYourNow": "Vamos a tomar su {name} ahora.",
    "wellDone": "Muy bien, {name}.",
    "dontTakeAnother": "No tome otra ahora.",
    "checkCompartment": "Mire el apartado de hoy en su pastillero, en la encimera de la cocina.",
    "miaGivingSteps": "Mia le está dando los pasos. Sígalos y luego pulse Ya la he tomado.",
    "miaWithYou": "Mia está con usted ahora.",
    "miaCanHear": "Mia puede oírle. Hable con naturalidad, o vuelva cuando haya terminado.",
    "answerOutLoud": "Puede responderle a Mia en voz alta, o usar los botones de abajo.",
    "miaCouldNotSpeak": "Mia no pudo decir la pregunta. Se leerá en voz alta en su lugar.",
    "readOnScreen": "Lea la pregunta en la pantalla y luego use un botón de abajo.",
    "dirPillBox": "Su pastillero está en la encimera de la cocina.",
    "dirLook": "Busque en el apartado de hoy su {name}. Es {drug}, {tablet}.",
    "dirWithFood": "Tome un comprimido con un vaso de agua, con el desayuno o con algo de comida.",
    "dirWithWater": "Tome un comprimido con un vaso de agua.",
    "dirPressTaken": "Cuando la haya tomado, pulse Ya la he tomado.",
    "doseTakenBanner": "DOSIS TOMADA",
    "doseRecorded": "Esta dosis queda registrada. No tome otra.",
    "takenLabel": "Tomada",
    "historyEmptyNoMeds": "Todavía no hay medicinas. Añada primero una receta en Ajustes.",
    "historyEmptyNoneTaken": "Hoy todavía no se ha tomado ninguna.",
    "resetConfirm": "¿Reiniciar la demo? Esto borra las medicinas de hoy y las marcas.",
    "allMedsAdded": "Se han añadido las {n} medicinas",
    "photoError": "Lo siento, no pude usar esa foto. Pruebe con otra.",
    "oneTablet": "1 comprimido",
    "phMedName": "p. ej. Amlodipine 5 mg",
    "phDose1": "1 comprimido",
    "phColour": "Blanca y azul",
    "phDose2": "p. ej. 5 mg",
    "phPurpose": "p. ej. la tensión",
    "phInstructions": "p. ej. con el desayuno",
    "phPillDesc": "p. ej. pastilla blanca y azul",
    "phQuantity": "p. ej. 28",
    "toggleOn": "SÍ",
    "toggleOff": "NO",
    "purposeBloodPressure": "la tensión",
    "purposeDiabetes": "la diabetes",
    "purposeMemory": "la memoria",
    "purposeCholesterol": "el colesterol",
    "instrMorning": "Un comprimido cada mañana",
    "instrBreakfast": "Con el desayuno",
    "instrEvening": "Uno cada noche",
    "colourWhiteBlue": "Pastilla blanca y azul",
    "colourWhite": "Pastilla blanca",
    "forPurpose": "para {purpose}",
    "spokenWhiteBlueBP": "pastilla blanca y azul para la tensión",
    "spokenWhiteDiabetes": "pastilla blanca para la diabetes",
    "spokenWhiteMemory": "pastilla blanca para la memoria",
    "spokenWhiteCholesterol": "pastilla blanca para el colesterol",
    "helloName": "Hola, {name}.",
    "noMedsOnList": "Todavía no hay medicinas en su lista. Puede añadir su receta en Ajustes.",
    "alreadyTakenAll": "Ya ha tomado las medicinas de hoy. Ya está todo listo. Estoy aquí si quiere hablar.",
    "thatsDrugDose": "Es {drug}, {tablet}.",
    "youCanSayYes": "Puede decir “sí”, “todavía no” o “no estoy segura”.",
    "allSetRestOfToday": "Ya está todo listo para el resto del día.",
    "nextPillIs": "Su próxima pastilla es su {name} a las {time}.",
    "markedTaken": "He marcado su {name} como tomada. Por favor, no tome otra.",
    "thatsOkayName": "No pasa nada, {name}.",
    "letsDoTogether": "Vamos a hacerlo juntas.",
    "unsureFamily": "No tome otro {name} ahora. Mire el apartado de hoy en su pastillero, en la encimera de la cocina. Avisaré a su familia para que le ayuden a comprobarlo."
  },
  "fr": {
    "appTitle": "NUDGE — Rappels de médicaments",
    "todayPills": "Médicaments d’aujourd’hui",
    "talkToMia": "Parler avec Mia",
    "resetDemo": "Réinitialiser la démo",
    "connectingMia": "Connexion à Mia…",
    "haveYouTakenMedicine": "Avez-vous pris votre médicament ?",
    "letsTakeItNow": "Prenons-le maintenant",
    "carerNotified": "Aidant prévenu",
    "carerNoticeBody": "Ceci est seulement un message de démonstration. Dans une vraie application, la famille de {name} serait prévenue qu’elle n’était pas sûre de cette prise.",
    "reminderBeingRead": "Le rappel est lu à voix haute.",
    "yesITookIt": "Oui, je l’ai pris",
    "notYet": "Pas encore",
    "imNotSure": "Je ne suis pas sûre",
    "sayOutLoud": "Vous pouvez aussi dire « oui », « pas encore » ou « je ne suis pas sûre » à voix haute.",
    "iveTakenItNow": "Je l’ai pris maintenant",
    "backToToday": "Retour aux médicaments d’aujourd’hui",
    "doseTaken": "Prise effectuée",
    "recentDoses": "Prises récentes",
    "historySub": "Un simple relevé des prises cochées sur cet appareil.",
    "setup": "Réglages",
    "setupSub": "Ajoutez les médicaments et les heures de rappel pour {name}.",
    "prescription": "Ordonnance",
    "uploadPhotoStrong": "Envoyer une photo de l’ordonnance",
    "uploadPhotoHelp": "Nous afficherons les médicaments trouvés, et vous pourrez vérifier chacun.",
    "uploadPhotoBtn": "Envoyer la photo de l’ordonnance",
    "uploadPhotoAria": "Envoyer une photo de l’ordonnance",
    "addAMedicine": "Ajouter un médicament",
    "enterManually": "Saisir les informations à la main",
    "medicineName": "Nom du médicament",
    "dose": "Dose",
    "colourOrDesc": "Couleur ou description",
    "reminderTime": "Heure du rappel",
    "readAloud": "Lire le rappel à voix haute",
    "repeatEveryDay": "Répéter chaque jour",
    "enterExactly": "Saisissez le médicament et la dose exactement comme sur l’étiquette de l’ordonnance.",
    "saveMedicine": "Enregistrer le médicament",
    "addAnother": "Ajouter un autre médicament",
    "readingRx": "Lecture de votre ordonnance…",
    "weFoundOne": "Nous avons trouvé 1 médicament",
    "weFoundMany": "Nous avons trouvé {n} médicaments",
    "forPatient": "Pour {name}",
    "medicineNofM": "Médicament {n} sur {total}",
    "whatItsFor": "À quoi ça sert",
    "time": "Heure",
    "am8": "8 h du matin",
    "pm8": "20 h",
    "instructions": "Consignes",
    "pillDescription": "Description du comprimé",
    "quantity": "Quantité",
    "back": "Retour",
    "next": "Suivant",
    "finish": "Terminer",
    "close": "Fermer",
    "navToday": "Aujourd’hui",
    "navHistory": "Historique",
    "navSetup": "Réglages",
    "uploadedPhotoAlt": "Photo de l’ordonnance envoyée",
    "language": "Langue",
    "cancel": "Annuler",
    "reminderTitle": "Rappel",
    "noMedsYet": "Pas encore de médicaments",
    "emptyTodayCopy": "Ajoutez votre ordonnance dans Réglages pour voir les médicaments d’aujourd’hui.",
    "goToSetup": "Aller aux Réglages",
    "takenToday": "Pris aujourd’hui",
    "taken": "PRIS",
    "notTaken": "NON PRIS",
    "takeNow": "Prendre maintenant",
    "morning": "Matin",
    "afternoon": "Après-midi",
    "evening": "Soir",
    "am": "du matin",
    "pm": "du soir",
    "dueNow": "à prendre maintenant",
    "periodMedicine": "Médicament du {period}",
    "allSetToday": "C’est tout bon pour aujourd’hui, {name}.",
    "miaHereToTalk": "Mia est là si vous souhaitez parler.",
    "haveYouTakenYour": "Avez-vous pris votre {name} ?",
    "letsTakeYourNow": "Prenons maintenant votre {name}.",
    "wellDone": "Bravo, {name}.",
    "dontTakeAnother": "N’en prenez pas un autre pour le moment.",
    "checkCompartment": "Regardez le compartiment d’aujourd’hui dans votre pilulier, sur le plan de travail de la cuisine.",
    "miaGivingSteps": "Mia vous donne les étapes. Suivez-les, puis appuyez sur Je l’ai pris maintenant.",
    "miaWithYou": "Mia est avec vous maintenant.",
    "miaCanHear": "Mia vous entend. Parlez naturellement, ou revenez quand vous avez fini.",
    "answerOutLoud": "Vous pouvez répondre à Mia à voix haute, ou utiliser les boutons ci-dessous.",
    "miaCouldNotSpeak": "Mia n’a pas pu dire la question. Elle va être lue à voix haute.",
    "readOnScreen": "Lisez la question à l’écran, puis utilisez un bouton ci-dessous.",
    "dirPillBox": "Votre pilulier est sur le plan de travail de la cuisine.",
    "dirLook": "Cherchez dans le compartiment d’aujourd’hui votre {name}. C’est {drug}, {tablet}.",
    "dirWithFood": "Prenez un comprimé avec un verre d’eau, pendant le petit-déjeuner ou avec un peu de nourriture.",
    "dirWithWater": "Prenez un comprimé avec un verre d’eau.",
    "dirPressTaken": "Quand vous l’avez pris, appuyez sur Je l’ai pris maintenant.",
    "doseTakenBanner": "PRISE EFFECTUÉE",
    "doseRecorded": "Cette prise est enregistrée. N’en prenez pas une autre.",
    "takenLabel": "Pris",
    "historyEmptyNoMeds": "Aucun médicament ajouté pour le moment. Ajoutez d’abord une ordonnance dans Réglages.",
    "historyEmptyNoneTaken": "Rien n’a encore été pris aujourd’hui.",
    "resetConfirm": "Réinitialiser la démo ? Cela efface les médicaments d’aujourd’hui et les coches.",
    "allMedsAdded": "Les {n} médicaments ont été ajoutés",
    "photoError": "Désolé, je n’ai pas pu utiliser cette photo. Essayez une autre photo.",
    "oneTablet": "1 comprimé",
    "phMedName": "ex. Amlodipine 5 mg",
    "phDose1": "1 comprimé",
    "phColour": "Blanc et bleu",
    "phDose2": "ex. 5 mg",
    "phPurpose": "ex. la tension",
    "phInstructions": "ex. pendant le petit-déjeuner",
    "phPillDesc": "ex. comprimé blanc et bleu",
    "phQuantity": "ex. 28",
    "toggleOn": "OUI",
    "toggleOff": "NON",
    "purposeBloodPressure": "la tension",
    "purposeDiabetes": "le diabète",
    "purposeMemory": "la mémoire",
    "purposeCholesterol": "le cholestérol",
    "instrMorning": "Un comprimé chaque matin",
    "instrBreakfast": "Pendant le petit-déjeuner",
    "instrEvening": "Un chaque soir",
    "colourWhiteBlue": "Comprimé blanc et bleu",
    "colourWhite": "Comprimé blanc",
    "forPurpose": "pour {purpose}",
    "spokenWhiteBlueBP": "comprimé blanc et bleu pour la tension",
    "spokenWhiteDiabetes": "comprimé blanc pour le diabète",
    "spokenWhiteMemory": "comprimé blanc pour la mémoire",
    "spokenWhiteCholesterol": "comprimé blanc pour le cholestérol",
    "helloName": "Bonjour, {name}.",
    "noMedsOnList": "Il n’y a pas encore de médicaments sur votre liste. Vous pouvez ajouter votre ordonnance dans Réglages.",
    "alreadyTakenAll": "Vous avez déjà pris les médicaments d’aujourd’hui. C’est tout bon. Je suis là si vous souhaitez parler.",
    "thatsDrugDose": "C’est {drug}, {tablet}.",
    "youCanSayYes": "Vous pouvez dire « oui », « pas encore » ou « je ne suis pas sûre ».",
    "allSetRestOfToday": "C’est tout bon pour le reste de la journée.",
    "nextPillIs": "Votre prochain comprimé est votre {name} à {time}.",
    "markedTaken": "J’ai noté que vous avez pris votre {name}. N’en prenez pas un autre.",
    "thatsOkayName": "Ce n’est pas grave, {name}.",
    "letsDoTogether": "Faisons-le ensemble.",
    "unsureFamily": "N’en prenez pas un autre {name} pour le moment. Regardez le compartiment d’aujourd’hui dans votre pilulier, sur le plan de travail de la cuisine. Je préviendrai votre famille pour qu’elle puisse vous aider à vérifier."
  },
  "ar": {
    "appTitle": "NUDGE — تذكير بالأدوية",
    "todayPills": "أدوية اليوم",
    "talkToMia": "التحدث مع ميا",
    "resetDemo": "إعادة ضبط العرض",
    "connectingMia": "جارٍ الاتصال بميا…",
    "haveYouTakenMedicine": "هل تناولتِ دواءك؟",
    "letsTakeItNow": "لنتناولها الآن",
    "carerNotified": "تم إشعار مقدّم الرعاية",
    "carerNoticeBody": "هذه رسالة للعرض فقط. في تطبيق حقيقي، سيتم إخبار عائلة {name} بأنها لم تكن متأكدة من هذه الجرعة.",
    "reminderBeingRead": "يتم قراءة التذكير بصوت عالٍ.",
    "yesITookIt": "نعم، تناولته",
    "notYet": "ليس بعد",
    "imNotSure": "لست متأكدة",
    "sayOutLoud": "يمكنكِ أيضًا أن تقولي «نعم» أو «ليس بعد» أو «لست متأكدة» بصوت عالٍ.",
    "iveTakenItNow": "تناولته الآن",
    "backToToday": "العودة إلى أدوية اليوم",
    "doseTaken": "تم تناول الجرعة",
    "recentDoses": "الجرعات الأخيرة",
    "historySub": "سجل بسيط للجرعات التي تم تعليمها كمتناولة على هذا الجهاز.",
    "setup": "الإعداد",
    "setupSub": "أضيفي الأدوية وأوقات التذكير لـ {name}.",
    "prescription": "الوصفة الطبية",
    "uploadPhotoStrong": "ارفعي صورة للوصفة الطبية",
    "uploadPhotoHelp": "سنعرض الأدوية التي نجدها، ويمكنكِ مراجعة كل واحدة منها.",
    "uploadPhotoBtn": "رفع صورة الوصفة",
    "uploadPhotoAria": "رفع صورة للوصفة الطبية",
    "addAMedicine": "إضافة دواء",
    "enterManually": "أدخلي التفاصيل يدويًا",
    "medicineName": "اسم الدواء",
    "dose": "الجرعة",
    "colourOrDesc": "اللون أو الوصف",
    "reminderTime": "وقت التذكير",
    "readAloud": "قراءة التذكير بصوت عالٍ",
    "repeatEveryDay": "التكرار كل يوم",
    "enterExactly": "أدخلي اسم الدواء والجرعة كما هما مكتوبان على ملصق الوصفة.",
    "saveMedicine": "حفظ الدواء",
    "addAnother": "إضافة دواء آخر",
    "readingRx": "جارٍ قراءة وصفتك الطبية…",
    "weFoundOne": "وجدنا دواءً واحدًا",
    "weFoundMany": "وجدنا {n} أدوية",
    "forPatient": "للمريض: {name}",
    "medicineNofM": "الدواء {n} من {total}",
    "whatItsFor": "لما يُستخدم",
    "time": "الوقت",
    "am8": "الثامنة صباحًا",
    "pm8": "الثامنة مساءً",
    "instructions": "التعليمات",
    "pillDescription": "وصف الحبة",
    "quantity": "الكمية",
    "back": "رجوع",
    "next": "التالي",
    "finish": "إنهاء",
    "close": "إغلاق",
    "navToday": "اليوم",
    "navHistory": "السجل",
    "navSetup": "الإعداد",
    "uploadedPhotoAlt": "صورة الوصفة المرفوعة",
    "language": "اللغة",
    "cancel": "إلغاء",
    "reminderTitle": "تذكير",
    "noMedsYet": "لا توجد أدوية بعد",
    "emptyTodayCopy": "أضيفي وصفتك الطبية في الإعداد لترى أدوية اليوم.",
    "goToSetup": "الانتقال إلى الإعداد",
    "takenToday": "تم تناولها اليوم",
    "taken": "تم التناول",
    "notTaken": "لم يُتناول",
    "takeNow": "تناول الآن",
    "morning": "صباحًا",
    "afternoon": "بعد الظهر",
    "evening": "مساءً",
    "am": "صباحًا",
    "pm": "مساءً",
    "dueNow": "حان الوقت الآن",
    "periodMedicine": "دواء {period}",
    "allSetToday": "انتهيتِ من أدوية اليوم، {name}.",
    "miaHereToTalk": "ميا هنا إذا رغبت في التحدث.",
    "haveYouTakenYour": "هل تناولتِ {name}؟",
    "letsTakeYourNow": "لنتناول {name} الآن.",
    "wellDone": "أحسنت، {name}.",
    "dontTakeAnother": "لا تتناولي حبة أخرى الآن.",
    "checkCompartment": "انظري إلى خانة اليوم في علبة الأدوية على سطح المطبخ.",
    "miaGivingSteps": "ميا تعطيكِ الخطوات. اتبعيها ثم اضغطي «تناولته الآن».",
    "miaWithYou": "ميا معك الآن.",
    "miaCanHear": "ميا تسمعكِ. تحدثي بشكل طبيعي، أو عودي عندما تنتهين.",
    "answerOutLoud": "يمكنكِ أن تجيبي ميا بصوت عالٍ، أو تستخدمي الأزرار أدناه.",
    "miaCouldNotSpeak": "لم تستطع ميا نطق السؤال. سيتم قراءته بصوت عالٍ بدلًا من ذلك.",
    "readOnScreen": "اقرئي السؤال على الشاشة، ثم استخدمي زرًا أدناه.",
    "dirPillBox": "علبة أدويتك على سطح المطبخ.",
    "dirLook": "ابحثي في خانة اليوم عن {name}. إنه {drug}، {tablet}.",
    "dirWithFood": "تناولي حبة واحدة مع كوب من الماء، مع الإفطار أو مع بعض الطعام.",
    "dirWithWater": "تناولي حبة واحدة مع كوب من الماء.",
    "dirPressTaken": "عندما تتناولينه، اضغطي «تناولته الآن».",
    "doseTakenBanner": "تم تناول الجرعة",
    "doseRecorded": "تم تسجيل هذه الجرعة. لا تتناولي جرعة أخرى.",
    "takenLabel": "تم التناول",
    "historyEmptyNoMeds": "لم تُضف أدوية بعد. أضف وصفة طبية في الإعداد أولًا.",
    "historyEmptyNoneTaken": "لم يُتناول شيء اليوم بعد.",
    "resetConfirm": "هل تريدين إعادة ضبط العرض؟ سيؤدي ذلك إلى مسح أدوية اليوم والعلامات.",
    "allMedsAdded": "تمت إضافة جميع الأدوية ({n})",
    "photoError": "عذرًا، لم أستطع استخدام تلك الصورة. جرّبي صورة أخرى.",
    "oneTablet": "حبة واحدة",
    "phMedName": "مثال: Amlodipine 5 mg",
    "phDose1": "حبة واحدة",
    "phColour": "أبيض وأزرق",
    "phDose2": "مثال: 5 mg",
    "phPurpose": "مثال: ضغط الدم",
    "phInstructions": "مثال: مع الإفطار",
    "phPillDesc": "مثال: حبة بيضاء وزرقاء",
    "phQuantity": "مثال: 28",
    "toggleOn": "تشغيل",
    "toggleOff": "إيقاف",
    "purposeBloodPressure": "ضغط الدم",
    "purposeDiabetes": "السكري",
    "purposeMemory": "الذاكرة",
    "purposeCholesterol": "الكوليسترول",
    "instrMorning": "حبة واحدة كل صباح",
    "instrBreakfast": "مع الإفطار",
    "instrEvening": "حبة واحدة كل مساء",
    "colourWhiteBlue": "حبة بيضاء وزرقاء",
    "colourWhite": "حبة بيضاء",
    "forPurpose": "ل{purpose}",
    "spokenWhiteBlueBP": "حبة بيضاء وزرقاء لضغط الدم",
    "spokenWhiteDiabetes": "حبة بيضاء للسكري",
    "spokenWhiteMemory": "حبة بيضاء للذاكرة",
    "spokenWhiteCholesterol": "حبة بيضاء للكوليسترول",
    "helloName": "مرحبًا {name}.",
    "noMedsOnList": "لا توجد أدوية في قائمتك بعد. يمكنكِ إضافة الوصفة في الإعداد.",
    "alreadyTakenAll": "لقد تناولتِ بالفعل أدوية اليوم. كل شيء جاهز. أنا هنا إذا رغبتِ في التحدث.",
    "thatsDrugDose": "إنه {drug}، {tablet}.",
    "youCanSayYes": "يمكنكِ أن تقولي «نعم» أو «ليس بعد» أو «لست متأكدة».",
    "allSetRestOfToday": "كل شيء جاهز لبقية اليوم.",
    "nextPillIs": "حبتكِ التالية هي {name} في {time}.",
    "markedTaken": "لقد سجّلتُ أنكِ تناولتِ {name}. من فضلكِ لا تتناولي واحدة أخرى.",
    "thatsOkayName": "لا بأس، {name}.",
    "letsDoTogether": "لنقم بذلك معًا.",
    "unsureFamily": "من فضلكِ لا تتناولي {name} أخرى الآن. انظري إلى خانة اليوم في علبة الأدوية على سطح المطبخ. سأخبر عائلتكِ حتى يساعدوكِ في التحقق."
  },
  "hi": {
    "appTitle": "NUDGE — दवा याद दिलाने वाला",
    "todayPills": "आज की दवाएँ",
    "talkToMia": "Mia से बात करें",
    "resetDemo": "डेमो रीसेट करें",
    "connectingMia": "Mia से जुड़ रहे हैं…",
    "haveYouTakenMedicine": "क्या आपने अपनी दवा ले ली है?",
    "letsTakeItNow": "चलिए अब दवा लेते हैं",
    "carerNotified": "देखभाल करने वाले को सूचना दी गई",
    "carerNoticeBody": "यह केवल डेमो संदेश है। असल ऐप में {name} के परिवार को बताया जाएगा कि वे इस खुराक के बारे में निश्चित नहीं थीं।",
    "reminderBeingRead": "याद दिलाने वाला संदेश ज़ोर से पढ़ा जा रहा है।",
    "yesITookIt": "हाँ, मैंने ले ली",
    "notYet": "अभी नहीं",
    "imNotSure": "मुझे पक्का नहीं है",
    "sayOutLoud": "आप ज़ोर से «हाँ», «अभी नहीं» या «मुझे पक्का नहीं है» भी कह सकते हैं।",
    "iveTakenItNow": "मैंने अभी ले ली है",
    "backToToday": "आज की दवाओं पर वापस जाएँ",
    "doseTaken": "खुराक ले ली गई",
    "recentDoses": "हाल की खुराकें",
    "historySub": "इस डिवाइस पर ली गई बताई गई खुराकों का एक सादा रिकॉर्ड।",
    "setup": "सेटिंग",
    "setupSub": "{name} के लिए दवाएँ और याद दिलाने का समय जोड़ें।",
    "prescription": "नुस्खा",
    "uploadPhotoStrong": "नुस्खे की फोटो अपलोड करें",
    "uploadPhotoHelp": "हमें जो दवाएँ मिलेंगी उन्हें दिखाएँगे, और आप हर एक की जाँच कर सकते हैं।",
    "uploadPhotoBtn": "नुस्खे की फोटो अपलोड करें",
    "uploadPhotoAria": "नुस्खे की फोटो अपलोड करें",
    "addAMedicine": "दवा जोड़ें",
    "enterManually": "विवरण खुद लिखें",
    "medicineName": "दवा का नाम",
    "dose": "खुराक",
    "colourOrDesc": "रंग या विवरण",
    "reminderTime": "याद दिलाने का समय",
    "readAloud": "याद दिलाने वाला संदेश ज़ोर से पढ़ें",
    "repeatEveryDay": "हर दिन दोहराएँ",
    "enterExactly": "दवा और खुराक ठीक वैसे लिखें जैसे नुस्खे के लेबल पर लिखा है।",
    "saveMedicine": "दवा सहेजें",
    "addAnother": "एक और दवा जोड़ें",
    "readingRx": "आपका नुस्खा पढ़ा जा रहा है…",
    "weFoundOne": "हमें 1 दवा मिली",
    "weFoundMany": "हमें {n} दवाएँ मिलीं",
    "forPatient": "{name} के लिए",
    "medicineNofM": "{total} में से दवा {n}",
    "whatItsFor": "यह किस लिए है",
    "time": "समय",
    "am8": "सुबह 8 बजे",
    "pm8": "रात 8 बजे",
    "instructions": "निर्देश",
    "pillDescription": "गोली का विवरण",
    "quantity": "मात्रा",
    "back": "पीछे",
    "next": "आगे",
    "finish": "समाप्त",
    "close": "बंद करें",
    "navToday": "आज",
    "navHistory": "इतिहास",
    "navSetup": "सेटिंग",
    "uploadedPhotoAlt": "अपलोड की गई नुस्खे की फोटो",
    "language": "भाषा",
    "cancel": "रद्द करें",
    "reminderTitle": "याद दिलाना",
    "noMedsYet": "अभी कोई दवा नहीं है",
    "emptyTodayCopy": "आज की दवाएँ देखने के लिए सेटिंग में अपना नुस्खा जोड़ें।",
    "goToSetup": "सेटिंग पर जाएँ",
    "takenToday": "आज ली गई",
    "taken": "ले ली",
    "notTaken": "नहीं ली",
    "takeNow": "अब लें",
    "morning": "सुबह",
    "afternoon": "दोपहर",
    "evening": "शाम",
    "am": "सुबह",
    "pm": "शाम",
    "dueNow": "अब लेने का समय",
    "periodMedicine": "{period} की दवा",
    "allSetToday": "{name}, आज की दवाएँ पूरी हो गई हैं।",
    "miaHereToTalk": "अगर आप बात करना चाहें तो Mia यहाँ हैं।",
    "haveYouTakenYour": "क्या आपने अपनी {name} ले ली है?",
    "letsTakeYourNow": "चलिए अब आपकी {name} लेते हैं।",
    "wellDone": "बहुत अच्छा, {name}।",
    "dontTakeAnother": "अभी एक और न लें।",
    "checkCompartment": "रसोई के काउंटर पर अपनी दवा की डिब्बी में आज वाले भाग को देखें।",
    "miaGivingSteps": "Mia आपको चरण बता रही हैं। उन्हें अपनाएँ, फिर «मैंने अभी ले ली है» दबाएँ।",
    "miaWithYou": "Mia अब आपके साथ हैं।",
    "miaCanHear": "Mia आपकी बात सुन सकती हैं। स्वाभाविक रूप से बात करें, या जब काम पूरा हो जाए तब वापस आएँ।",
    "answerOutLoud": "आप Mia को ज़ोर से जवाब दे सकते हैं, या नीचे दिए बटन का उपयोग कर सकते हैं।",
    "miaCouldNotSpeak": "Mia प्रश्न नहीं बोल पाईं। इसके बजाय उसे ज़ोर से पढ़ा जाएगा।",
    "readOnScreen": "स्क्रीन पर प्रश्न पढ़ें, फिर नीचे दिए बटन का उपयोग करें।",
    "dirPillBox": "आपकी दवा की डिब्बी रसोई के काउंटर पर है।",
    "dirLook": "डिब्बी के आज वाले भाग में अपनी {name} खोजें। वह {drug}, {tablet} है।",
    "dirWithFood": "एक गोली एक गिलास पानी के साथ लें, नाश्ते या कुछ खाने के साथ।",
    "dirWithWater": "एक गोली एक गिलास पानी के साथ लें।",
    "dirPressTaken": "जब ले लें, तो «मैंने अभी ले ली है» दबाएँ।",
    "doseTakenBanner": "खुराक ले ली गई",
    "doseRecorded": "यह खुराक दर्ज हो गई है। एक और न लें।",
    "takenLabel": "ले ली",
    "historyEmptyNoMeds": "अभी कोई दवा नहीं जोड़ी गई। पहले सेटिंग में नुस्खा जोड़ें।",
    "historyEmptyNoneTaken": "आज अभी कुछ नहीं लिया गया।",
    "resetConfirm": "क्या डेमो रीसेट करें? इससे आज की दवाएँ और निशान साफ़ हो जाएँगे।",
    "allMedsAdded": "सभी {n} दवाएँ जोड़ दी गईं",
    "photoError": "माफ़ कीजिए, उस फोटो का उपयोग नहीं हो सका। कृपया दूसरी फोटो आज़माएँ।",
    "oneTablet": "1 गोली",
    "phMedName": "जैसे Amlodipine 5 mg",
    "phDose1": "1 गोली",
    "phColour": "सफ़ेद और नीली",
    "phDose2": "जैसे 5 mg",
    "phPurpose": "जैसे रक्तचाप",
    "phInstructions": "जैसे नाश्ते के साथ",
    "phPillDesc": "जैसे सफ़ेद और नीली गोली",
    "phQuantity": "जैसे 28",
    "toggleOn": "चालू",
    "toggleOff": "बंद",
    "purposeBloodPressure": "रक्तचाप",
    "purposeDiabetes": "मधुमेह",
    "purposeMemory": "याददाश्त",
    "purposeCholesterol": "कोलेस्ट्रॉल",
    "instrMorning": "हर सुबह एक गोली",
    "instrBreakfast": "नाश्ते के साथ",
    "instrEvening": "हर शाम एक गोली",
    "colourWhiteBlue": "सफ़ेद और नीली गोली",
    "colourWhite": "सफ़ेद गोली",
    "forPurpose": "{purpose} के लिए",
    "spokenWhiteBlueBP": "सफ़ेद और नीली रक्तचाप की गोली",
    "spokenWhiteDiabetes": "सफ़ेद मधुमेह की गोली",
    "spokenWhiteMemory": "सफ़ेद याददाश्त की गोली",
    "spokenWhiteCholesterol": "सफ़ेद कोलेस्ट्रॉल की गोली",
    "helloName": "नमस्ते, {name}।",
    "noMedsOnList": "आपकी सूची में अभी कोई दवा नहीं है। आप सेटिंग में नुस्खा जोड़ सकती हैं।",
    "alreadyTakenAll": "आप आज की दवाएँ ले चुकी हैं। सब हो गया है। अगर बात करना चाहें तो मैं यहाँ हूँ।",
    "thatsDrugDose": "वह {drug}, {tablet} है।",
    "youCanSayYes": "आप «हाँ», «अभी नहीं» या «मुझे पक्का नहीं है» कह सकती हैं।",
    "allSetRestOfToday": "आज के बाकी समय के लिए सब ठीक है।",
    "nextPillIs": "आपकी अगली गोली {name} है, समय {time} है।",
    "markedTaken": "मैंने आपकी {name} को लिया हुआ चिह्नित कर दिया है। कृपया एक और न लें।",
    "thatsOkayName": "कोई बात नहीं, {name}।",
    "letsDoTogether": "चलिए इसे साथ में करते हैं।",
    "unsureFamily": "अभी एक और {name} न लें। रसोई के काउंटर पर दवा की डिब्बी में आज वाला भाग देखें। मैं आपके परिवार को बता दूँगी, ताकि वे जाँच में मदद कर सकें।"
  }
};
  const PHRASE_GROUPS = {
    purpose: ["purposeBloodPressure", "purposeDiabetes", "purposeMemory", "purposeCholesterol"],
    instructions: ["instrMorning", "instrBreakfast", "instrEvening"],
    colour: ["colourWhiteBlue", "colourWhite"],
    dose: ["oneTablet"]
  };
  const FRIENDLY_KEYS = {
    "white and blue blood pressure pill": "spokenWhiteBlueBP",
    "white diabetes pill": "spokenWhiteDiabetes",
    "white memory pill": "spokenWhiteMemory",
    "white cholesterol pill": "spokenWhiteCholesterol"
  };

  let currentLang = "en";

  function langInfo(id) {
    const found = LANGS.find(function (item) { return item.id === (id || currentLang); });
    return found || LANGS[0];
  }

  function displayName() {
    return langInfo().name;
  }

  function spokenPatientName() {
    return langInfo().name;
  }

  function patientFullName() {
    return langInfo().fullName;
  }

  function t(key, vars) {
    const table = STRINGS[currentLang] || STRINGS.en;
    let str = table[key];
    if (str == null) str = STRINGS.en[key];
    if (str == null) str = key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        str = str.split("{" + name + "}").join(String(vars[name]));
      });
    }
    return str;
  }

  function canonicalPhrase(value, group) {
    const raw = String(value || "").trim();
    if (!raw) return raw;
    const keys = PHRASE_GROUPS[group] || [];
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (raw === STRINGS.en[key]) return STRINGS.en[key];
      for (let j = 0; j < LANGS.length; j += 1) {
        const translated = STRINGS[LANGS[j].id] && STRINGS[LANGS[j].id][key];
        if (translated && raw === translated) return STRINGS.en[key];
      }
    }
    return raw;
  }

  function displayPhrase(value, group) {
    const canon = canonicalPhrase(value, group);
    const keys = PHRASE_GROUPS[group] || [];
    for (let i = 0; i < keys.length; i += 1) {
      if (STRINGS.en[keys[i]] === canon) return t(keys[i]);
    }
    return value || "";
  }

  function displayFriendlyName(med) {
    const spoken = String((med && med.spokenName) || "").trim().toLowerCase();
    if (FRIENDLY_KEYS[spoken]) return t(FRIENDLY_KEYS[spoken]);
    if (med && med.colour && med.purpose) {
      const colour = displayPhrase(med.colour, "colour");
      const purpose = displayPhrase(med.purpose, "purpose");
      if (colour && purpose) return colour + " · " + purpose;
    }
    if (med && med.spokenName) return med.spokenName;
    return (med && med.name) || "";
  }

  function displayDetail(med) {
    const instructions = (med && med.instructions) || "";
    const purpose = (med && med.purpose) || "";
    if (instructions || purpose) {
      const bits = [];
      if (instructions.trim()) bits.push(displayPhrase(instructions, "instructions"));
      if (purpose.trim()) bits.push(t("forPurpose", { purpose: displayPhrase(purpose, "purpose") }));
      return bits.join(" · ");
    }
    return (med && med.detail) || "";
  }

  function loadLanguage() {
    let saved = "";
    try { saved = localStorage.getItem(LANG_KEY) || ""; } catch (err) { saved = ""; }
    currentLang = LANGS.some(function (item) { return item.id === saved; }) ? saved : "en";
  }

  function persistLanguage() {
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (err) { /* ignore */ }
  }

  // Demo only: the app does not read the photo with OCR.
  // After a short "Reading…" pause it fills these sample medicines
  // from Margaret Smith's demo prescription.
  const DEMO_PRESCRIPTION = {
    patient: "Margaret Smith",
    medicines: [
      {
        id: "med-amlodipine",
        name: "Amlodipine 5 mg",
        dose: "5 mg",
        purpose: "blood pressure",
        time: "08:00",
        instructions: "One tablet each morning",
        colour: "White and blue pill",
        quantity: "28",
        spokenName: "white and blue blood pressure pill",
        spokenDrug: "Amlodipine, 5 milligrams",
      },
      {
        id: "med-metformin",
        name: "Metformin 500 mg",
        dose: "500 mg",
        purpose: "diabetes",
        time: "08:00",
        instructions: "With breakfast",
        colour: "White pill",
        quantity: "28",
        spokenName: "white diabetes pill",
        spokenDrug: "Metformin, 500 milligrams",
      },
      {
        id: "med-donepezil",
        name: "Donepezil 5 mg",
        dose: "5 mg",
        purpose: "memory",
        time: "20:00",
        instructions: "One each evening",
        colour: "White pill",
        quantity: "28",
        spokenName: "white memory pill",
        spokenDrug: "Donepezil, 5 milligrams",
      },
      {
        id: "med-atorvastatin",
        name: "Atorvastatin 20 mg",
        dose: "20 mg",
        purpose: "cholesterol",
        time: "20:00",
        instructions: "One each evening",
        colour: "White pill",
        quantity: "28",
        spokenName: "white cholesterol pill",
        spokenDrug: "Atorvastatin, 20 milligrams",
      },
    ],
  };

  const rxWizard = {
    open: false,
    step: 0,
    photoDataUrl: "",
    medicines: [],
    timer: null,
    bannerTimer: null,
  };

  const state = {
    medicines: [],
    taken: {}, // { [id]: "2026-11-29T08:04:00.000Z" }
    screen: "today",
    currentId: null,
    chatOnly: false,
    flowStep: "ask",
    answerLock: false,
    date: todayKey(),
  };

  let anamClient = null;
  let recognition = null;
  let sessionGen = 0;
  let lastSpokenAnswer = "";
  let anamConnected = false;

  const els = {
    clock: document.getElementById("clock"),
    topRight: document.getElementById("top-right"),
    phone: document.getElementById("app"),
    screens: {
      today: document.getElementById("screen-today"),
      reminder: document.getElementById("screen-reminder"),
      done: document.getElementById("screen-done"),
      history: document.getElementById("screen-history"),
      setup: document.getElementById("screen-setup"),
    },
    todayDate: document.getElementById("today-date"),
    todayList: document.getElementById("today-list"),
    reminderPeriod: document.getElementById("reminder-period"),
    reminderQuestion: document.getElementById("reminder-question"),
    reminderDetail: document.getElementById("reminder-detail"),
    reminderStatus: document.getElementById("reminder-status"),
    video: document.getElementById("persona-video"),
    avatarWrap: document.getElementById("avatar-wrap") || document.querySelector(".avatar-wrap"),
    reminderActions: document.getElementById("reminder-actions"),
    reminderTakenNow: document.getElementById("reminder-taken-now"),
    reminderChatActions: document.getElementById("reminder-chat-actions"),
    directionsBox: document.getElementById("directions-box"),
    directionsHeading: document.getElementById("directions-heading"),
    directionsSteps: document.getElementById("directions-steps"),
    carerNotice: document.getElementById("carer-notice"),
    doneDetail: document.getElementById("done-detail"),
    doneCallout: document.getElementById("done-callout"),
    doneCard: document.getElementById("done-card"),
    historyList: document.getElementById("history-list"),
    form: document.getElementById("setup-form"),
    medicineDetails: document.getElementById("medicine-details"),
    manualEntry: document.getElementById("manual-entry"),
    photoInput: document.getElementById("prescription-photo-input"),
    photoPreview: document.getElementById("photo-preview"),
    setupBanner: document.getElementById("app-banner"),
    todayBanner: document.getElementById("today-banner"),
    rxModal: document.getElementById("rx-modal"),
    rxClose: document.getElementById("rx-close"),
    rxThumb: document.getElementById("rx-thumb"),
    rxReading: document.getElementById("rx-reading"),
    rxReview: document.getElementById("rx-review"),
    rxFound: document.getElementById("rx-found"),
    rxPatient: document.getElementById("rx-patient"),
    rxDots: document.getElementById("rx-dots"),
    rxStepTitle: document.getElementById("rx-step-title"),
    rxForm: document.getElementById("rx-form"),
    rxName: document.getElementById("rx-name"),
    rxDose: document.getElementById("rx-dose"),
    rxPurpose: document.getElementById("rx-purpose"),
    rxTimeAm: document.getElementById("rx-time-am"),
    rxTimePm: document.getElementById("rx-time-pm"),
    rxInstructions: document.getElementById("rx-instructions"),
    rxColour: document.getElementById("rx-colour"),
    rxQuantity: document.getElementById("rx-quantity"),
    rxBack: document.getElementById("rx-back"),
    rxNext: document.getElementById("rx-next"),
    toggleVoice: document.getElementById("toggle-voice"),
    toggleRepeat: document.getElementById("toggle-repeat"),
    tabBar: document.getElementById("tab-bar"),
  };

  function todayKey(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function load() {
    try {
      OLD_STORAGE_KEYS.forEach(function (key) {
        localStorage.removeItem(key);
      });
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return startFresh();
      const saved = JSON.parse(raw);
      state.medicines = Array.isArray(saved.medicines) ? saved.medicines : [];
      state.taken = saved.taken && typeof saved.taken === "object" ? saved.taken : {};
      state.date = saved.date || todayKey();
      if (state.date !== todayKey()) {
        state.taken = {};
        state.date = todayKey();
        persist();
      }
    } catch (err) {
      console.warn("Could not read saved demo data; starting fresh.", err);
      startFresh();
    }
  }

  function startFresh() {
    state.medicines = [];
    state.taken = {};
    state.date = todayKey();
    persist();
  }

  function copyMed(med) {
    return Object.assign({}, med);
  }

  function persist() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        medicines: state.medicines,
        taken: state.taken,
        date: state.date,
      })
    );
  }

  function formatLongDate(date) {
    return date.toLocaleDateString(langInfo().locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }

  function formatClock(date) {
    return date.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: false });
  }

  function formatTime(hhmm, withAmPm) {
    const parts = String(hhmm || "08:00").split(":");
    let h = parseInt(parts[0], 10);
    let m = parseInt(parts[1] || "0", 10);
    if (Number.isNaN(h)) h = 8;
    if (Number.isNaN(m)) m = 0;
    const ampm = h >= 12 ? t("pm") : t("am");
    const hour = h % 12 || 12;
    const mins = String(m).padStart(2, "0");
    const short = m === 0 ? hour + ":00" : hour + ":" + mins;
    return withAmPm ? short + " " + ampm : short;
  }

  function formatTakenAt(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString(langInfo().locale, { hour: "numeric", minute: "2-digit", hour12: true });
  }

  function periodFor(hhmm) {
    const h = parseInt(String(hhmm || "0").split(":")[0], 10);
    if (h < 12) return t("morning");
    if (h < 17) return t("afternoon");
    return t("evening");
  }

  function pillClass(colour) {
    const c = String(colour || "").toLowerCase();
    if ((c.includes("white") && c.includes("blue")) || c.includes("white-blue")) return "white-blue";
    if (c.includes("blue")) return "blue";
    if (c.includes("white") || c.includes("pale")) return "white";
    if (c.includes("yellow") || c.includes("gold") || c.includes("amber")) return "yellow";
    if (c.includes("green")) return "green";
    if (c.includes("pink") || c.includes("rose")) return "pink";
    if (c.includes("red")) return "red";
    return "";
  }

  function findMed(id) {
    return state.medicines.find(function (m) { return m.id === id; });
  }

  function isTaken(id) {
    return Boolean(state.taken[id]);
  }

  function friendlyName(med) {
    if (med && med.spokenName) return med.spokenName;
    const colour = (med && med.colour ? med.colour : "").split(/[·,]/)[0].trim().toLowerCase();
    const name = (med && med.name ? med.name : "medicine").toLowerCase();
    if (colour && !name.includes(colour)) return colour + " " + name;
    return name;
  }

  function spokenDrug(med) {
    if (med && med.spokenDrug) return med.spokenDrug;
    const name = (med && med.name) || "your medicine";
    return name.replace(/(\d+)\s*mg/i, "$1 milligrams");
  }

  function questionFor(med) {
    return t("haveYouTakenYour", { name: displayFriendlyName(med) });
  }

  function talkScript(med) {
    const name = displayName();
    if (!med) {
      if (!state.medicines.length) {
        return t("helloName", { name: name }) + " " + t("noMedsOnList");
      }
      return t("helloName", { name: name }) + " " + t("alreadyTakenAll");
    }
    return (
      t("helloName", { name: name }) + " " +
      t("haveYouTakenYour", { name: displayFriendlyName(med) }) + " " +
      t("thatsDrugDose", { drug: spokenDrug(med), tablet: displayPhrase(tabletPhrase(med), "dose") }) + " " +
      t("youCanSayYes")
    );
  }

  function needsFood(med) {
    return Boolean(med && (
      /breakfast|food|diabetes/i.test(med.detail || "") ||
      /breakfast|food/i.test(med.instructions || "") ||
      /metformin/i.test(med.name || "")
    ));
  }

  function tabletPhrase(med) {
    if (med && med.instructions && /\b(tablet|capsule|pill)\b/i.test(med.instructions)) {
      if (/^(one|1)\b/i.test(med.instructions.trim())) return "1 tablet";
    }
    if (med && med.dose && /\b(tablet|capsule|pill)\b/i.test(med.dose)) return med.dose;
    return "1 tablet";
  }

  function nextAfter(med) {
    return state.medicines
      .filter(function (m) { return !isTaken(m.id) && (!med || m.id !== med.id); })
      .slice()
      .sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); })[0] || null;
  }

  function nextDuePhrase(med) {
    const next = nextAfter(med);
    if (!next) return t("allSetRestOfToday");
    return t("nextPillIs", { name: displayFriendlyName(next), time: formatTime(next.time, true) });
  }

  function praiseScript(med) {
    return t("wellDone", { name: displayName() }) + " " + t("markedTaken", { name: displayFriendlyName(med) }) + " " + nextDuePhrase(med);
  }

  function directionSteps(med) {
    const food = needsFood(med)
      ? "Take one tablet with a glass of water, with your breakfast or some food."
      : "Take one tablet with a glass of water.";
    return [
      "Your pill box is on the kitchen counter.",
      "Look in today's compartment for your " + friendlyName(med) + ". That's " + spokenDrug(med) + ", " + tabletPhrase(med) + ".",
      food,
      "When you have taken it, press I've taken it now.",
    ];
  }

  function directionStepsUi(med) {
    const food = needsFood(med) ? t("dirWithFood") : t("dirWithWater");
    return [
      t("dirPillBox"),
      t("dirLook", {
        name: displayFriendlyName(med),
        drug: spokenDrug(med),
        tablet: displayPhrase(tabletPhrase(med), "dose")
      }),
      food,
      t("dirPressTaken"),
    ];
  }

  function directionsScript(med) {
    return t("thatsOkayName", { name: displayName() }) + " " + t("letsDoTogether") + " " + directionStepsUi(med).join(" ");
  }

  function unsureScript(med) {
    return t("thatsOkayName", { name: displayName() }) + " " + t("unsureFamily", { name: displayFriendlyName(med) });
  }

  function classifyAnswer(text, step) {
    const said = String(text || "").toLowerCase().replace(/[’]/g, "'").trim();
    if (!said) return null;
    if (
      /\b(not sure|don't know|dont know|do not know|unsure|can't remember|cannot remember|cant remember|i forget|i forgot)\b/.test(said) ||
      /不确定|不知道|不太确定/.test(said) ||
      /no estoy segura|no estoy seguro|no lo s[eé]/.test(said) ||
      /je ne suis pas s[uû]re|je ne sais pas/.test(said) ||
      /لست متأكد|لا أعرف|لا اعرف/.test(said) ||
      /पक्का नहीं|पता नहीं|निश्चित नहीं|समझ नहीं/.test(said)
    ) {
      return "unsure";
    }
    if (
      /\b(not yet|not taken|haven't|have not|hasn't|has not|not now)\b/.test(said) ||
      /^(no|nope|nah)\.?$/.test(said) ||
      /还没有|还没吃/.test(said) ||
      /todav[ií]a no|[aá]un no/.test(said) ||
      /pas encore/.test(said) ||
      /ليس بعد|ما زلت/.test(said) ||
      /अभी नहीं|नहीं ली/.test(said)
    ) {
      return "not-yet";
    }
    if (
      step === "directions" && (
        /\b(i'?ve taken|i took it|taken it now|all done|i have now|i did it)\b/.test(said) ||
        /现在已经吃了|我现在吃了|已经吃了/.test(said) ||
        /ya la he tomado|ya lo he tomado|ya la tomé ahora/.test(said) ||
        /je l'ai pris maintenant|je l'ai prise maintenant/.test(said) ||
        /تناولته الآن|تناولتها الآن|أخذتها الآن/.test(said) ||
        /मैंने अभी ले ली|अभी ले ली है|अभी ले ली/.test(said)
      )
    ) {
      return "taken-now";
    }
    if (
      /\b(yes|yeah|yep|yup|i took it|i'?ve taken it|already (took|taken)|i did)\b/.test(said) ||
      /是的|吃了|我吃了|已经吃/.test(said) ||
      /(^|\b)(sí|si)\b/.test(said) || /ya la tomé|ya lo tomé|ya la he tomado|ya lo he tomado/.test(said) ||
      /\boui\b/.test(said) || /je l'ai pris|je l'ai prise/.test(said) ||
      /نعم|تناولت|أخذت/.test(said) ||
      /हाँ|हां|ले ली|ले लिया/.test(said)
    ) {
      return "yes";
    }
    return null;
  }

  function spokenNameFromForm(colour, name) {
    const c = (colour || "").trim().toLowerCase();
    const n = (name || "medicine").trim();
    if (c) return c + " " + n;
    return n;
  }

  function nextUntaken(afterId) {
    const remaining = state.medicines
      .filter(function (m) { return !isTaken(m.id); })
      .slice()
      .sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); });
    if (!afterId) return remaining[0] || null;
    return remaining[0] || null;
  }

  function updateClock() {
    els.clock.textContent = formatClock(new Date());
  }

  function setTop(text, isButton, onClick) {
    els.topRight.replaceChildren();
    if (isButton) {
      els.topRight.className = "top-right";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn outline small top-action";
      btn.textContent = text;
      btn.addEventListener("click", onClick);
      els.topRight.appendChild(btn);
    } else {
      els.topRight.className = "profile";
      els.topRight.textContent = text === displayName() ? text + " ▾" : text;
    }
  }

  let updateFrameScrollbar = function () {};

  function showScreen(name, opts) {
    opts = opts || {};
    if (state.screen === "reminder" && name !== "reminder") {
      stopReminderMedia();
    }
    state.screen = name;
    if (Object.prototype.hasOwnProperty.call(opts, "medicineId")) {
      state.currentId = opts.medicineId;
    }
    state.chatOnly = Boolean(opts.chatOnly);
    state.preview = opts.preview || "";

    Object.keys(els.screens).forEach(function (key) {
      els.screens[key].hidden = key !== name;
    });

    els.phone.classList.toggle("setup-open", name === "setup");
    els.tabBar.querySelectorAll(".nav-btn").forEach(function (btn) {
      const active = (name === "setup" ? "setup" : name) === btn.getAttribute("data-nav");
      // Reminder and Done belong to Today in the tab bar.
      const tab = btn.getAttribute("data-nav");
      btn.classList.toggle(
        "active",
        tab === "today" ? name === "today" || name === "reminder" || name === "done" : tab === name
      );
    });

    if (name === "today") {
      setTop(displayName(), false);
      renderToday();
    } else if (name === "reminder") {
      setTop(t("reminderTitle"), false);
      renderReminder();
    } else if (name === "done") {
      setTop(t("navToday"), false);
      renderDone();
    } else if (name === "history") {
      setTop(displayName(), false);
      renderHistory();
    } else if (name === "setup") {
      setTop(t("cancel"), true, function () { showScreen("today"); });
    }

    const hash = name === "today" ? "#today" : "#" + name;
    if (location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
    requestAnimationFrame(updateFrameScrollbar);
  }

  function renderToday() {
    els.todayDate.textContent = formatLongDate(new Date());
    const list = els.todayList;
    list.replaceChildren();

    const byTime = {};
    const takenRows = [];
    state.medicines
      .slice()
      .sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); })
      .forEach(function (med) {
        if (isTaken(med.id)) takenRows.push(med);
        else {
          const key = med.time;
          if (!byTime[key]) byTime[key] = [];
          byTime[key].push(med);
        }
      });

    const times = Object.keys(byTime).sort();
    const isEmpty = !state.medicines.length;
    els.screens.today.classList.toggle("today-empty", isEmpty);
    if (isEmpty) {
      const empty = document.createElement("div");
      empty.className = "empty empty-today";
      const title = document.createElement("p");
      title.className = "empty-title";
      title.textContent = t("noMedsYet");
      const copy = document.createElement("p");
      copy.className = "empty-copy";
      copy.textContent = t("emptyTodayCopy");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.textContent = t("goToSetup");
      btn.addEventListener("click", function () { showScreen("setup"); });
      empty.appendChild(title);
      empty.appendChild(copy);
      empty.appendChild(btn);
      list.appendChild(empty);
      return;
    }

    times.forEach(function (time) {
      const heading = document.createElement("div");
      heading.className = "section";
      heading.textContent = periodFor(time) + " · " + formatTime(time, true);
      list.appendChild(heading);
      byTime[time].forEach(function (med) {
        list.appendChild(medicineCard(med, { action: "take" }));
      });
    });

    if (takenRows.length) {
      const heading = document.createElement("div");
      heading.className = "section";
      heading.textContent = t("takenToday");
      list.appendChild(heading);
      takenRows.forEach(function (med) {
        list.appendChild(medicineCard(med, { action: "taken" }));
      });
    }
  }

  function medicineCard(med, opts) {
    const card = document.createElement("div");
    card.className = "card";

    const row = document.createElement("div");
    row.className = "pillrow";

    const icon = document.createElement("div");
    icon.className = "pill " + pillClass(med.colour);
    icon.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "med";
    name.textContent = med.name;
    const detail = document.createElement("div");
    detail.className = "detail";
    function asLtr(text) {
      if (!text) return text;
      if (langInfo().dir !== "rtl") return text;
      return "\u2066" + text + "\u2069";
    }
    const bits = [];
    const doseText = asLtr(displayPhrase(med.dose, "dose") || med.dose);
    const colourText = med.colour ? displayPhrase(med.colour, "colour") : "";
    const detailText = displayDetail(med);
    if (opts.action === "taken") {
      bits.push(doseText);
      if (detailText) bits.push(detailText);
    } else {
      if (colourText) bits.push(colourText);
      bits.push(doseText);
      if (detailText) bits.push(detailText);
    }
    detail.textContent = bits.filter(Boolean).join(" · ");
    info.appendChild(name);
    info.appendChild(detail);

    const status = document.createElement("div");
    if (opts.action === "taken") {
      status.className = "status taken";
      status.textContent = "✓ " + t("taken") + " · " + formatTakenAt(state.taken[med.id]);
    } else {
      status.className = "status";
      status.textContent = "○ " + t("notTaken");
    }
    info.appendChild(status);

    row.appendChild(icon);
    row.appendChild(info);

    if (opts.action !== "taken") {
      const time = document.createElement("div");
      time.className = "time";
      time.textContent = formatTime(med.time, false);
      row.appendChild(time);
    }

    card.appendChild(row);

    if (opts.action === "take") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn primary";
      btn.textContent = t("takeNow");
      btn.addEventListener("click", function () {
        showScreen("reminder", { medicineId: med.id });
      });
      card.appendChild(btn);
    }

    return card;
  }

  function setQuestionText(text) {
    els.reminderQuestion.textContent = "";
    const match = String(text).match(/^(Have you taken your )(.+)\?$/i);
    if (match) {
      els.reminderQuestion.appendChild(document.createTextNode(match[1].trim()));
      els.reminderQuestion.appendChild(document.createElement("br"));
      els.reminderQuestion.appendChild(document.createTextNode(match[2] + "?"));
    } else {
      els.reminderQuestion.textContent = text;
    }
  }

  function hideFlowPanels() {
    if (els.directionsBox) els.directionsBox.hidden = true;
    if (els.carerNotice) els.carerNotice.hidden = true;
    if (els.reminderActions) els.reminderActions.hidden = true;
    if (els.reminderTakenNow) els.reminderTakenNow.hidden = true;
    if (els.reminderChatActions) els.reminderChatActions.hidden = true;
    if (els.avatarWrap) els.avatarWrap.classList.remove("compact");
    if (els.reminderStatus) els.reminderStatus.classList.remove("warn");
  }

  function setReminderMode(chatOnly) {
    hideFlowPanels();
    if (chatOnly) {
      if (els.reminderChatActions) els.reminderChatActions.hidden = false;
    } else {
      if (els.reminderActions) els.reminderActions.hidden = false;
    }
  }

  function renderReminder() {
    if (!state.medicines.length) {
      showScreen("today");
      return;
    }
    state.flowStep = "ask";
    state.answerLock = false;
    lastSpokenAnswer = "";
    const chatOnly = state.chatOnly && !state.currentId;
    let med = findMed(state.currentId);
    if (!chatOnly) {
      med = med || nextUntaken();
      if (!med) {
        state.chatOnly = true;
        med = null;
      } else if (isTaken(med.id)) {
        state.currentId = med.id;
        showScreen("done");
        return;
      } else {
        state.currentId = med.id;
        state.chatOnly = false;
      }
    }

    if (state.chatOnly) {
      setReminderMode(true);
      els.reminderPeriod.textContent = "Mia";
      setQuestionText(t("allSetToday", { name: displayName() }));
      els.reminderDetail.textContent = t("miaHereToTalk");
      els.reminderStatus.textContent = t("connectingMia");
      setAvatarState("connecting");
      startReminderVoice(null, "You're all set for today, " + spokenPatientName() + ".");
      return;
    }

    setReminderMode(false);
    const question = questionFor(med);
    els.reminderPeriod.textContent = t("periodMedicine", { period: periodFor(med.time) });
    setQuestionText(t("haveYouTakenYour", { name: displayFriendlyName(med) }));
    const details = [med.name, displayPhrase(med.dose, "dose") || med.dose, t("dueNow")].filter(Boolean);
    els.reminderDetail.textContent = details.join(" · ");
    els.reminderStatus.textContent = t("connectingMia");
    setAvatarState("connecting");
    if (state.preview === "directions") {
      setAvatarState("fallback");
      handleNotYet();
      return;
    }
    startReminderVoice(med, question);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function setAvatarState(mode) {
    if (!els.avatarWrap) return;
    els.avatarWrap.classList.toggle("live", mode === "live");
    els.avatarWrap.classList.toggle("connecting", mode === "connecting");
    if (els.video) els.video.classList.toggle("visible", mode === "live");
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function setTalkStatus(message, warn) {
    if (!els.reminderStatus) return;
    els.reminderStatus.classList.toggle("warn", Boolean(warn));
    els.reminderStatus.textContent = message;
  }

  function ensureVideoPlaying() {
    const video = els.video;
    if (!video) return;
    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    const play = video.play();
    if (play && typeof play.catch === "function") {
      play.catch(function (err) {
        console.warn("Video play() was blocked:", err);
      });
    }
  }

  function waitForSessionReady(client, AnamEvent, gen, timeoutMs) {
    if (!client || typeof client.addListener !== "function") {
      return Promise.resolve("no-listener");
    }
    const readyEvent = AnamEvent && AnamEvent.SESSION_READY;
    if (!readyEvent) {
      console.warn("AnamEvent.SESSION_READY is not in this SDK; will wait briefly and try talk().");
      return delay(800).then(function () { return "no-event"; });
    }
    return new Promise(function (resolve) {
      let settled = false;
      const done = function (reason) {
        if (settled || gen !== sessionGen) return;
        settled = true;
        console.log("Anam session wait finished:", reason);
        resolve(reason);
      };
      client.addListener(readyEvent, function (sessionId) {
        console.log("AnamEvent.SESSION_READY", sessionId || "");
        done("SESSION_READY");
      });
      if (AnamEvent.VIDEO_PLAY_STARTED) {
        client.addListener(AnamEvent.VIDEO_PLAY_STARTED, function () {
          console.log("AnamEvent.VIDEO_PLAY_STARTED");
        });
      }
      if (AnamEvent.CONNECTION_ESTABLISHED) {
        client.addListener(AnamEvent.CONNECTION_ESTABLISHED, function () {
          console.log("AnamEvent.CONNECTION_ESTABLISHED");
        });
      }
      setTimeout(function () { done("timeout"); }, timeoutMs);
    });
  }

  function attachTranscriptListeners(client, AnamEvent, gen) {
    if (!client || !AnamEvent || typeof client.addListener !== "function") return;
    const onUserText = function (text) {
      if (gen !== sessionGen) return;
      handleSpokenAnswer(text);
    };
    if (AnamEvent.MESSAGE_HISTORY_UPDATED) {
      client.addListener(AnamEvent.MESSAGE_HISTORY_UPDATED, function (messages) {
        if (!Array.isArray(messages) || !messages.length) return;
        const last = messages[messages.length - 1];
        const role = last && String(last.role || "").toLowerCase();
        if (role !== "user") return;
        onUserText(last.content || last.text || "");
      });
    }
    if (AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED) {
      client.addListener(AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED, function (event) {
        if (!event) return;
        const role = String(event.role || "").toLowerCase();
        if (role !== "user") return;
        const ended = event.endOfSpeech === true || event.isFinal === true || event.final === true;
        if (ended || event.content) onUserText(event.content || event.text || "");
      });
    }
    if (AnamEvent.CONNECTION_CLOSED) {
      client.addListener(AnamEvent.CONNECTION_CLOSED, function (reason, details) {
        console.warn("AnamEvent.CONNECTION_CLOSED", reason, details || "");
        anamConnected = false;
      });
    }
  }

  async function startReminderVoice(med, question) {
    const gen = ++sessionGen;
    const allowVoice = !med || med.voice !== false;
    const spoken = med ? talkScript(med) : talkScript(null);
    anamConnected = false;
    const result = allowVoice ? await startAnam(spoken, gen) : { connected: false, talked: false };
    if (gen !== sessionGen) return;
    anamConnected = Boolean(result.connected);
    if (result.connected && result.talked) {
      const hint = state.chatOnly ? t("miaCanHear") : t("answerOutLoud");
      els.reminderStatus.classList.remove("warn");
      els.reminderStatus.innerHTML = escapeHtml(t("miaWithYou")) + "<br><span class=\"hint\">" + escapeHtml(hint) + "</span>";
      return;
    }
    if (allowVoice) {
      if (result.connected && !result.talked) {
        els.reminderStatus.classList.add("warn");
        if (!els.reminderStatus.textContent) {
          els.reminderStatus.textContent = t("miaCouldNotSpeak");
        }
      } else {
        els.reminderStatus.classList.remove("warn");
        els.reminderStatus.innerHTML =
          "🔊  " + escapeHtml(t("reminderBeingRead")) + "<br><span class=\"hint\">“" +
          escapeHtml(spoken) +
          "”</span>";
      }
      speakQuestion(spoken);
    } else {
      els.reminderStatus.textContent = t("readOnScreen");
    }
    if (!state.chatOnly && !result.connected) startListeningForAnswers();
  }

  async function startAnam(talkLine, gen) {
    setAvatarState("connecting");
    setTalkStatus(t("connectingMia"), false);
    try {
      const response = await fetch("/api/session-token?lang=" + encodeURIComponent(currentLang || "en"), { method: "POST" });
      const data = await response.json().catch(function () { return {}; });
      if (gen !== sessionGen) return { connected: false, talked: false };
      if (!response.ok || !data.sessionToken) {
        console.warn("Anam session token unavailable:", data);
        setAvatarState("fallback");
        return { connected: false, talked: false };
      }
      const mod = await import("https://esm.sh/@anam-ai/js-sdk@latest");
      if (gen !== sessionGen) return { connected: false, talked: false };
      const createClient = mod.createClient;
      const AnamEvent = mod.AnamEvent || {};
      anamClient = createClient(data.sessionToken);
      // Listeners must be attached before the stream starts, or SESSION_READY can be missed.
      attachTranscriptListeners(anamClient, AnamEvent, gen);
      const readyPromise = waitForSessionReady(anamClient, AnamEvent, gen, 8000);
      await anamClient.streamToVideoElement("persona-video");
      ensureVideoPlaying();
      if (gen !== sessionGen) {
        stopAnam();
        return { connected: false, talked: false };
      }
      const ready = await readyPromise;
      if (gen !== sessionGen) {
        stopAnam();
        return { connected: false, talked: false };
      }
      if (ready === "timeout") {
        console.warn("Timed out waiting for AnamEvent.SESSION_READY; trying talk() anyway.");
      }
      setAvatarState("live");
      ensureVideoPlaying();
      // Short pause so the audio path is up, and so a leftover persona greeting is less likely to talk over us.
      await delay(700);
      if (gen !== sessionGen) return { connected: false, talked: false };
      const talked = await speakWithMia(talkLine, gen);
      return { connected: true, talked: talked };
    } catch (err) {
      console.error("Anam could not start; using the device voice instead.", err);
      if (gen === sessionGen) {
        stopAnam();
        setAvatarState("fallback");
      }
      return { connected: false, talked: false };
    }
  }

  async function speakWithMia(talkLine, gen) {
    if (!talkLine || !anamClient || gen !== sessionGen) return false;
    if (typeof anamClient.talk !== "function") {
      console.error("Anam SDK has no talk() method; falling back to speechSynthesis.");
      setTalkStatus(t("miaCouldNotSpeak"), true);
      return false;
    }
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (!anamClient || gen !== sessionGen) return false;
      try {
        console.log("Calling anamClient.talk(), attempt", attempt, talkLine);
        await anamClient.talk(talkLine);
        console.log("anamClient.talk() resolved, attempt", attempt);
        return true;
      } catch (err) {
        console.error("Mia talk() failed, attempt " + attempt, err);
        if (attempt === 1) {
          await delay(800);
        }
      }
    }
    setTalkStatus(t("miaCouldNotSpeak"), true);
    return false;
  }

  async function speakOrFallback(line) {
    const gen = sessionGen;
    let ok = false;
    if (anamClient && anamConnected) {
      ok = await speakWithMia(line, gen);
    }
    if (!ok && gen === sessionGen) speakQuestion(line);
    return ok;
  }

  function stopAnam() {
    anamConnected = false;
    if (anamClient) {
      try {
        anamClient.stopStreaming();
      } catch (err) {
        console.warn(err);
      }
      anamClient = null;
    }
    if (els.video) {
      els.video.srcObject = null;
      els.video.classList.remove("visible");
    }
    if (els.avatarWrap) {
      els.avatarWrap.classList.remove("live");
      els.avatarWrap.classList.remove("connecting");
    }
  }

  function speakQuestion(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    const locale = langInfo().locale || "en-GB";
    utterance.lang = locale;
    const voices = window.speechSynthesis.getVoices() || [];
    const wanted = locale.toLowerCase();
    const prefix = wanted.split("-")[0];
    const match = voices.find(function (v) { return v.lang && v.lang.toLowerCase() === wanted; }) ||
      voices.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith(prefix); });
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function startListeningForAnswers() {
    stopListening();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    recognition = new SR();
    recognition.lang = langInfo().locale || "en-GB";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = function (event) {
      let said = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        said += " " + event.results[i][0].transcript;
      }
      handleSpokenAnswer(said);
    };
    recognition.onerror = function () {};
    try {
      recognition.start();
    } catch (err) {
      recognition = null;
    }
  }

  function stopListening() {
    if (recognition) {
      try {
        recognition.stop();
      } catch (err) {}
      recognition = null;
    }
  }

  function stopReminderMedia() {
    sessionGen += 1;
    stopAnam();
    stopSpeech();
    stopListening();
  }

  function handleSpokenAnswer(text) {
    const said = String(text || "").trim();
    if (!said || state.chatOnly) return;
    const key = said.toLowerCase();
    if (key === lastSpokenAnswer) return;
    const intent = classifyAnswer(said, state.flowStep);
    if (!intent) return;
    lastSpokenAnswer = key;
    console.log("Heard answer:", intent, said);
    if (intent === "yes") handleYes();
    else if (intent === "not-yet") handleNotYet();
    else if (intent === "unsure") handleUnsure();
    else if (intent === "taken-now") handleTakenNow();
  }

  function markTaken(med) {
    if (!med || isTaken(med.id)) return;
    state.taken[med.id] = new Date().toISOString();
    persist();
  }

  function showDirectionSteps(med) {
    if (!els.directionsBox || !els.directionsSteps) return;
    els.directionsHeading.textContent = t("letsTakeItNow");
    els.directionsSteps.replaceChildren();
    directionStepsUi(med).forEach(function (step) {
      const li = document.createElement("li");
      li.textContent = step;
      els.directionsSteps.appendChild(li);
    });
    els.directionsBox.hidden = false;
    if (els.avatarWrap) els.avatarWrap.classList.add("compact");
  }

  async function handleYes() {
    if (state.chatOnly || state.answerLock) return;
    if (state.flowStep !== "ask") return;
    const med = findMed(state.currentId);
    if (!med) return;
    state.answerLock = true;
    if (isTaken(med.id)) {
      showScreen("done");
      return;
    }
    markTaken(med);
    const line = praiseScript(med);
    state.flowStep = "praise";
    hideFlowPanels();
    if (els.reminderChatActions) els.reminderChatActions.hidden = false;
    setQuestionText(t("wellDone", { name: displayName() }));
    els.reminderDetail.textContent = line;
    els.reminderStatus.classList.remove("warn");
    els.reminderStatus.textContent = line;
    await speakOrFallback(line);
    await delay(4000);
    if (state.screen === "reminder" && state.flowStep === "praise") {
      showScreen("done");
    }
  }

  async function handleNotYet() {
    if (state.chatOnly || state.answerLock) return;
    if (state.flowStep !== "ask") return;
    const med = findMed(state.currentId);
    if (!med) return;
    state.flowStep = "directions";
    hideFlowPanels();
    showDirectionSteps(med);
    if (els.reminderTakenNow) els.reminderTakenNow.hidden = false;
    setQuestionText(t("letsTakeYourNow", { name: displayFriendlyName(med) }));
    els.reminderDetail.textContent = med.name + " · " + (displayPhrase(med.dose, "dose") || med.dose);
    const line = directionsScript(med);
    els.reminderStatus.classList.remove("warn");
    els.reminderStatus.textContent = t("miaGivingSteps");
    await speakOrFallback(line);
  }

  async function handleUnsure() {
    if (state.chatOnly || state.answerLock) return;
    if (state.flowStep !== "ask") return;
    const med = findMed(state.currentId);
    if (!med) return;
    state.flowStep = "unsure";
    hideFlowPanels();
    if (els.carerNotice) els.carerNotice.hidden = false;
    if (els.reminderChatActions) els.reminderChatActions.hidden = false;
    if (els.avatarWrap) els.avatarWrap.classList.add("compact");
    setQuestionText(t("dontTakeAnother"));
    els.reminderDetail.textContent = t("checkCompartment");
    const line = unsureScript(med);
    els.reminderStatus.classList.remove("warn");
    els.reminderStatus.textContent = line;
    await speakOrFallback(line);
  }

  async function handleTakenNow() {
    if (state.chatOnly || state.answerLock) return;
    if (state.flowStep !== "directions") return;
    const med = findMed(state.currentId);
    if (!med) return;
    state.answerLock = true;
    markTaken(med);
    const line = praiseScript(med);
    state.flowStep = "praise";
    hideFlowPanels();
    if (els.reminderChatActions) els.reminderChatActions.hidden = false;
    setQuestionText(t("wellDone", { name: displayName() }));
    els.reminderDetail.textContent = line;
    els.reminderStatus.classList.remove("warn");
    els.reminderStatus.textContent = line;
    await speakOrFallback(line);
    await delay(4000);
    if (state.screen === "reminder" && state.flowStep === "praise") {
      showScreen("done");
    }
  }

  function confirmTaken() {
    handleYes();
  }

  function renderDone() {
    const med = findMed(state.currentId);
    if (!med) {
      showScreen("today");
      return;
    }
    const takenAt = formatTakenAt(state.taken[med.id]);
    els.doneDetail.textContent = med.name + " · " + (displayPhrase(med.dose, "dose") || med.dose) + " · " + takenAt;

    els.doneCallout.innerHTML =
      "<strong>✓ " + escapeHtml(t("doseTakenBanner")) + "</strong><br>" + escapeHtml(t("doseRecorded"));

    els.doneCard.replaceChildren();
    const row = document.createElement("div");
    row.className = "pillrow";
    const icon = document.createElement("div");
    icon.className = "pill " + pillClass(med.colour);
    icon.setAttribute("aria-hidden", "true");
    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "med";
    name.textContent = med.name;
    const detail = document.createElement("div");
    detail.className = "detail";
    detail.textContent = t("takenLabel") + " · " + takenAt;
    info.appendChild(name);
    info.appendChild(detail);
    const flag = document.createElement("div");
    flag.className = "taken-flag";
    flag.textContent = "✓ " + t("taken");
    row.appendChild(icon);
    row.appendChild(info);
    row.appendChild(flag);
    els.doneCard.appendChild(row);
  }

  function renderHistory() {
    const takenMeds = state.medicines.filter(function (m) { return isTaken(m.id); });
    els.historyList.replaceChildren();
    if (!state.medicines.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = t("historyEmptyNoMeds");
      els.historyList.appendChild(empty);
      return;
    }
    if (!takenMeds.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = t("historyEmptyNoneTaken");
      els.historyList.appendChild(empty);
      return;
    }
    takenMeds
      .slice()
      .sort(function (a, b) { return String(state.taken[a.id]).localeCompare(String(state.taken[b.id])); })
      .forEach(function (med) {
        els.historyList.appendChild(medicineCard(med, { action: "taken" }));
      });
  }

  function talkToMia() {
    if (!state.medicines.length) {
      showScreen("setup");
      return;
    }
    const next = nextUntaken();
    if (next) {
      showScreen("reminder", { medicineId: next.id, chatOnly: false });
    } else {
      showScreen("reminder", { medicineId: null, chatOnly: true });
    }
  }

  function resetDemo() {
    const ok = window.confirm(t("resetConfirm"));
    if (!ok) return;
    stopReminderMedia();
    startFresh();
    state.currentId = null;
    showScreen("today");
  }

  function toggleButton(btn) {
    const on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.classList.toggle("on", on);
  }

  function namesMatch(a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  }

  function spokenNameFromPrescription(colour, purpose, name) {
    const c = (colour || "").replace(/\bpills?\b/i, "").trim().toLowerCase();
    const p = (purpose || "").replace(/^for\s+/i, "").trim().toLowerCase();
    if (c && p) return c + " " + p + " pill";
    if (c) return c + " pill";
    return spokenNameFromForm(colour, name);
  }

  function buildDetail(purpose, instructions) {
    const bits = [];
    if ((instructions || "").trim()) bits.push(instructions.trim());
    const p = (purpose || "").trim().replace(/^for\s+/i, "");
    if (p) bits.push("for " + p);
    return bits.join(" · ");
  }

  function prescriptionToMed(draft, photo) {
    const purpose = (draft.purpose || "").trim();
    const instructions = (draft.instructions || "").trim();
    const colour = (draft.colour || "").trim();
    const name = (draft.name || "").trim();
    return {
      id: draft.id || ("med-" + Date.now()),
      name: name,
      dose: (draft.dose || "").trim() || "1 tablet",
      purpose: purpose,
      instructions: instructions,
      colour: colour,
      quantity: String(draft.quantity == null ? "" : draft.quantity).trim(),
      time: draft.time === "20:00" ? "20:00" : "08:00",
      photo: photo || "",
      detail: buildDetail(purpose, instructions),
      spokenName: draft.spokenName || spokenNameFromPrescription(colour, purpose, name),
      spokenDrug: draft.spokenDrug || spokenDrug({ name: name }),
      voice: true,
    };
  }

  function resizeImageToDataUrl(file, maxSize) {
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read that picture."));
      };
      img.src = url;
    });
  }

  function copyDraft(med) {
    return Object.assign({}, med);
  }

  let bannerKey = null;
  let bannerVars = null;

  function showBanner(key, vars) {
    bannerKey = key;
    bannerVars = vars || null;
    const message = t(key, vars);
    [els.setupBanner, els.todayBanner].forEach(function (el) {
      if (!el) return;
      el.textContent = message;
      el.hidden = false;
    });
    if (rxWizard.bannerTimer) clearTimeout(rxWizard.bannerTimer);
    rxWizard.bannerTimer = setTimeout(function () {
      bannerKey = null;
      bannerVars = null;
      [els.setupBanner, els.todayBanner].forEach(function (el) {
        if (!el) return;
        el.hidden = true;
        el.textContent = "";
      });
    }, 8000);
  }

  function refreshBanner() {
    if (!bannerKey) return;
    const message = t(bannerKey, bannerVars);
    [els.setupBanner, els.todayBanner].forEach(function (el) {
      if (!el || el.hidden) return;
      el.textContent = message;
    });
  }

  function setRxTime(hhmm) {
    const isPm = hhmm === "20:00";
    els.rxTimeAm.setAttribute("aria-pressed", isPm ? "false" : "true");
    els.rxTimePm.setAttribute("aria-pressed", isPm ? "true" : "false");
  }

  function getRxTime() {
    return els.rxTimePm.getAttribute("aria-pressed") === "true" ? "20:00" : "08:00";
  }

  function collectRxStep() {
    const draft = rxWizard.medicines[rxWizard.step];
    if (!draft) return false;
    const name = els.rxName.value.trim();
    const dose = els.rxDose.value.trim();
    if (!name || !dose) return false;
    draft.name = name;
    draft.dose = canonicalPhrase(dose, "dose");
    draft.purpose = canonicalPhrase(els.rxPurpose.value.trim(), "purpose");
    draft.time = getRxTime();
    draft.instructions = canonicalPhrase(els.rxInstructions.value.trim(), "instructions");
    draft.colour = canonicalPhrase(els.rxColour.value.trim(), "colour");
    draft.quantity = els.rxQuantity.value.trim();
    draft.spokenName = spokenNameFromPrescription(draft.colour, draft.purpose, draft.name);
    draft.spokenDrug = spokenDrug({ name: draft.name });
    return true;
  }

  function fillRxStep() {
    const total = rxWizard.medicines.length;
    const step = rxWizard.step;
    const draft = rxWizard.medicines[step];
    const n = step + 1;
    els.rxFound.textContent = total === 1 ? t("weFoundOne") : t("weFoundMany", { n: total });
    els.rxPatient.textContent = t("forPatient", { name: patientFullName() });
    els.rxStepTitle.textContent = t("medicineNofM", { n: n, total: total });
    els.rxDots.replaceChildren();
    for (let i = 0; i < total; i += 1) {
      const dot = document.createElement("span");
      dot.className = "rx-dot" + (i === step ? " active" : i < step ? " done" : "");
      els.rxDots.appendChild(dot);
    }
    els.rxName.value = draft.name || "";
    els.rxDose.value = displayPhrase(draft.dose || "", "dose") || draft.dose || "";
    els.rxPurpose.value = displayPhrase(draft.purpose || "", "purpose");
    setRxTime(draft.time || "08:00");
    els.rxInstructions.value = displayPhrase(draft.instructions || "", "instructions");
    els.rxColour.value = displayPhrase(draft.colour || "", "colour");
    els.rxQuantity.value = draft.quantity || "";
    els.rxBack.disabled = step === 0;
    els.rxNext.textContent = step === total - 1 ? t("finish") : t("next");
  }

  function closeRxModal() {
    if (rxWizard.timer) {
      clearTimeout(rxWizard.timer);
      rxWizard.timer = null;
    }
    rxWizard.open = false;
    rxWizard.medicines = [];
    rxWizard.photoDataUrl = "";
    rxWizard.step = 0;
    els.rxModal.hidden = true;
    els.rxReview.hidden = true;
    els.rxReading.hidden = false;
    els.rxThumb.classList.remove("visible");
    els.rxThumb.removeAttribute("src");
    if (els.photoInput) els.photoInput.value = "";
  }

  function savePrescriptionMedicines(drafts, photoDataUrl) {
    drafts.forEach(function (draft) {
      const med = prescriptionToMed(draft, photoDataUrl);
      const idx = state.medicines.findIndex(function (m) {
        return m.id === med.id || namesMatch(m.name, med.name);
      });
      if (idx >= 0) {
        const oldId = state.medicines[idx].id;
        if (state.taken[oldId]) delete state.taken[oldId];
        if (state.taken[med.id]) delete state.taken[med.id];
        state.medicines[idx] = med;
      } else {
        state.medicines.push(med);
      }
    });
    persist();
  }

  function finishRxWizard() {
    if (!collectRxStep()) {
      els.rxForm.reportValidity();
      return;
    }
    const count = rxWizard.medicines.length;
    savePrescriptionMedicines(rxWizard.medicines, rxWizard.photoDataUrl);
    closeRxModal();
    showBanner("allMedsAdded", { n: count });
    showScreen("today");
  }

  function rxNextOrFinish() {
    if (!collectRxStep()) {
      els.rxForm.reportValidity();
      return;
    }
    if (rxWizard.step >= rxWizard.medicines.length - 1) {
      finishRxWizard();
      return;
    }
    rxWizard.step += 1;
    fillRxStep();
    els.rxName.focus();
  }

  function rxBack() {
    if (rxWizard.step === 0) return;
    collectRxStep();
    rxWizard.step -= 1;
    fillRxStep();
    els.rxName.focus();
  }

  function showRxReview() {
    els.rxReading.hidden = true;
    els.rxReview.hidden = false;
    fillRxStep();
    els.rxName.focus();
  }

  function openRxModal(dataUrl) {
    if (rxWizard.timer) clearTimeout(rxWizard.timer);
    rxWizard.open = true;
    rxWizard.step = 0;
    rxWizard.photoDataUrl = dataUrl;
    rxWizard.medicines = DEMO_PRESCRIPTION.medicines.map(copyDraft);
    els.rxThumb.src = dataUrl;
    els.rxThumb.classList.add("visible");
    els.rxReview.hidden = true;
    els.rxReading.hidden = false;
    els.rxModal.hidden = false;
    els.rxClose.focus();
    rxWizard.timer = setTimeout(function () {
      rxWizard.timer = null;
      if (rxWizard.open) showRxReview();
    }, 1500);
  }

  async function handlePrescriptionPhoto(event) {
    const file = event.target.files && event.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 400);
      openRxModal(dataUrl);
    } catch (err) {
      console.warn("Could not use that picture.", err);
      window.alert(t("photoError"));
    }
  }

  function revealMedicineDetails() {
    els.medicineDetails.hidden = false;
    els.manualEntry.hidden = true;
  }

  function resetPhotoPreview() {
    if (!els.photoPreview || !els.photoInput) return;
    if (els.photoPreview.src && els.photoPreview.src.startsWith("blob:")) {
      URL.revokeObjectURL(els.photoPreview.src);
    }
    els.photoPreview.classList.remove("visible");
    els.photoPreview.removeAttribute("src");
    els.photoInput.value = "";
  }

  function clearForm() {
    els.form.reset();
    document.getElementById("med-dose").value = "1 tablet";
    document.getElementById("med-time").value = "08:00";
    els.toggleVoice.classList.add("on");
    els.toggleVoice.setAttribute("aria-pressed", "true");
    els.toggleRepeat.classList.add("on");
    els.toggleRepeat.setAttribute("aria-pressed", "true");
    els.medicineDetails.hidden = true;
    els.manualEntry.hidden = false;
    resetPhotoPreview();
  }

  function showMedicinePhoto(event) {
    const file = event.target.files && event.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    if (els.photoPreview.src && els.photoPreview.src.startsWith("blob:")) {
      URL.revokeObjectURL(els.photoPreview.src);
    }
    els.photoPreview.src = URL.createObjectURL(file);
    els.photoPreview.classList.add("visible");
    revealMedicineDetails();
    document.getElementById("med-name").focus();
  }

  function saveMedicine() {
    if (els.medicineDetails.hidden) return false;
    const name = document.getElementById("med-name").value.trim();
    const dose = document.getElementById("med-dose").value.trim();
    const colour = document.getElementById("med-colour").value.trim();
    const time = document.getElementById("med-time").value || "08:00";
    if (!name || !dose || !colour) return false;
    state.medicines.push({
      id: "med-" + Date.now(),
      name: name,
      colour: colour,
      dose: dose,
      time: time,
      detail: "",
      spokenName: spokenNameFromForm(colour, name),
      spokenDrug: spokenDrug({ name: name }),
      voice: els.toggleVoice.getAttribute("aria-pressed") === "true",
    });
    persist();
    return true;
  }

  function screenFromHash() {
    const hash = (location.hash || "#today").replace("#", "");
    if (hash === "reminder" || hash === "done" || hash === "history" || hash === "setup" || hash === "today" || hash === "directions") {
      return hash;
    }
    return "today";
  }

  document.getElementById("app").addEventListener("click", function (event) {
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-action");
    if (action === "yes") handleYes();
    else if (action === "not-yet") handleNotYet();
    else if (action === "unsure") handleUnsure();
    else if (action === "taken-now") handleTakenNow();
    else if (action === "back-today") showScreen("today");
    else if (action === "talk-to-mia") talkToMia();
    else if (action === "reset") resetDemo();
    else if (action === "add-another") {
      if (els.form.checkValidity()) {
        if (saveMedicine()) {
          clearForm();
          document.getElementById("med-name").focus();
        }
      } else {
        els.form.reportValidity();
      }
    }
  });

  els.tabBar.addEventListener("click", function (event) {
    const btn = event.target.closest("[data-nav]");
    if (!btn) return;
    showScreen(btn.getAttribute("data-nav"));
  });

  els.form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (saveMedicine()) {
      clearForm();
      showScreen("today");
    }
  });

  els.manualEntry.addEventListener("click", function () {
    revealMedicineDetails();
    document.getElementById("med-name").focus();
  });
  if (els.photoInput) {
    els.photoInput.addEventListener("change", handlePrescriptionPhoto);
  }
  els.rxClose.addEventListener("click", closeRxModal);
  els.rxBack.addEventListener("click", rxBack);
  els.rxNext.addEventListener("click", rxNextOrFinish);
  els.rxForm.addEventListener("submit", function (event) {
    event.preventDefault();
    rxNextOrFinish();
  });
  els.rxTimeAm.addEventListener("click", function () { setRxTime("08:00"); });
  els.rxTimePm.addEventListener("click", function () { setRxTime("20:00"); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && rxWizard.open) {
      event.preventDefault();
      closeRxModal();
    }
  });

  els.toggleVoice.addEventListener("click", function () { toggleButton(els.toggleVoice); });
  els.toggleRepeat.addEventListener("click", function () { toggleButton(els.toggleRepeat); });

  window.addEventListener("hashchange", function () {
    const next = screenFromHash();
    if (next !== state.screen) showScreen(next);
  });

  updateClock();
  setInterval(updateClock, 10000);
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", function () {
      window.speechSynthesis.getVoices();
    });
  }


  function setStaticText(el, text) {
    if (el) el.textContent = text;
  }

  function applyStaticUi() {
    const info = langInfo();
    document.title = t("appTitle");
    document.documentElement.lang = info.htmlLang;
    els.phone.setAttribute("lang", info.htmlLang);
    els.phone.setAttribute("dir", info.dir);
    els.phone.style.setProperty("--toggle-on", JSON.stringify(t("toggleOn")));
    els.phone.style.setProperty("--toggle-off", JSON.stringify(t("toggleOff")));

    setStaticText(els.screens.today.querySelector("h1"), t("todayPills"));
    setStaticText(document.querySelector('[data-action="talk-to-mia"]'), t("talkToMia"));
    document.querySelectorAll('[data-action="reset"]').forEach(function (el) {
      setStaticText(el, t("resetDemo"));
    });

    setStaticText(document.querySelector("#avatar-loading p"), t("connectingMia"));
    setStaticText(els.directionsHeading, t("letsTakeItNow"));
    if (els.carerNotice) {
      els.carerNotice.innerHTML = "<b>" + escapeHtml(t("carerNotified")) + "</b><br>" + escapeHtml(t("carerNoticeBody", { name: displayName() }));
    }
    if (els.reminderStatus && els.reminderStatus.textContent === "The reminder is being read aloud.") {
      els.reminderStatus.textContent = t("reminderBeingRead");
    }
    setStaticText(document.querySelector('[data-action="yes"]'), t("yesITookIt"));
    setStaticText(document.querySelector('[data-action="not-yet"]'), t("notYet"));
    setStaticText(document.querySelector('[data-action="unsure"]'), t("imNotSure"));
    setStaticText(document.querySelector("#reminder-actions .hint"), t("sayOutLoud"));
    setStaticText(document.querySelector('[data-action="taken-now"]'), t("iveTakenItNow"));
    document.querySelectorAll('[data-action="back-today"]').forEach(function (el) {
      setStaticText(el, t("backToToday"));
    });

    setStaticText(els.screens.done.querySelector("h1"), t("doseTaken"));
    setStaticText(els.screens.history.querySelector("h1"), t("recentDoses"));
    setStaticText(els.screens.history.querySelector(".sub"), t("historySub"));

    setStaticText(els.screens.setup.querySelector("h1"), t("setup"));
    setStaticText(els.screens.setup.querySelector(":scope > .sub"), t("setupSub", { name: displayName() }));
    setStaticText(document.getElementById("setup-upload-heading"), t("prescription"));
    const photoBox = document.querySelector(".rx-upload-box");
    if (photoBox) {
      setStaticText(photoBox.querySelector("strong"), t("uploadPhotoStrong"));
      setStaticText(photoBox.querySelector("p"), t("uploadPhotoHelp"));
      setStaticText(photoBox.querySelector("label.btn"), t("uploadPhotoBtn"));
    }
    if (els.photoInput) els.photoInput.setAttribute("aria-label", t("uploadPhotoAria"));
    setStaticText(document.getElementById("setup-form-heading"), t("addAMedicine"));
    setStaticText(els.manualEntry, t("enterManually"));
    setStaticText(document.querySelector('label[for="med-name"]'), t("medicineName"));
    setStaticText(document.querySelector('label[for="med-dose"]'), t("dose"));
    setStaticText(document.querySelector('label[for="med-colour"]'), t("colourOrDesc"));
    setStaticText(document.querySelector('label[for="med-time"]'), t("reminderTime"));
    const settings = document.querySelectorAll("#medicine-details .setting");
    if (settings[0]) setStaticText(settings[0].querySelector("span"), t("readAloud"));
    if (settings[1]) setStaticText(settings[1].querySelector("span"), t("repeatEveryDay"));
    if (els.toggleVoice) els.toggleVoice.setAttribute("aria-label", t("readAloud"));
    if (els.toggleRepeat) els.toggleRepeat.setAttribute("aria-label", t("repeatEveryDay"));
    setStaticText(document.querySelector("#medicine-details .notice"), t("enterExactly"));
    setStaticText(document.querySelector('#setup-form button[type="submit"]'), t("saveMedicine"));
    setStaticText(document.querySelector('[data-action="add-another"]'), t("addAnother"));

    function setPh(id, key) {
      const input = document.getElementById(id);
      if (input) input.setAttribute("placeholder", t(key));
    }
    setPh("med-name", "phMedName");
    setPh("med-dose", "phDose1");
    setPh("med-colour", "phColour");
    setPh("rx-name", "phMedName");
    setPh("rx-dose", "phDose2");
    setPh("rx-purpose", "phPurpose");
    setPh("rx-instructions", "phInstructions");
    setPh("rx-colour", "phPillDesc");
    setPh("rx-quantity", "phQuantity");

    setStaticText(document.getElementById("rx-modal-title"), t("prescription"));
    if (els.rxClose) els.rxClose.setAttribute("aria-label", t("close"));
    if (els.rxThumb) els.rxThumb.setAttribute("alt", t("uploadedPhotoAlt"));
    setStaticText(document.querySelector("#rx-reading p"), t("readingRx"));
    setStaticText(document.querySelector('label[for="rx-name"]'), t("medicineName"));
    setStaticText(document.querySelector('label[for="rx-dose"]'), t("dose"));
    setStaticText(document.querySelector('label[for="rx-purpose"]'), t("whatItsFor"));
    setStaticText(document.getElementById("rx-time-label"), t("time"));
    if (els.rxTimeAm) setStaticText(els.rxTimeAm, t("am8"));
    if (els.rxTimePm) setStaticText(els.rxTimePm, t("pm8"));
    setStaticText(document.querySelector('label[for="rx-instructions"]'), t("instructions"));
    setStaticText(document.querySelector('label[for="rx-colour"]'), t("pillDescription"));
    setStaticText(document.querySelector('label[for="rx-quantity"]'), t("quantity"));
    if (els.rxBack) setStaticText(els.rxBack, t("back"));
    if (els.langHeading) setStaticText(els.langHeading, t("language"));
    if (els.langSelect) els.langSelect.setAttribute("aria-label", t("language"));

    setStaticText(document.querySelector('[data-nav="today"] span'), t("navToday"));
    setStaticText(document.querySelector('[data-nav="history"] span'), t("navHistory"));
    setStaticText(document.querySelector('[data-nav="setup"] span'), t("navSetup"));

    ["med-name", "med-dose", "rx-name", "rx-dose", "rx-quantity"].forEach(function (id) {
      const input = document.getElementById(id);
      if (input) input.setAttribute("dir", "ltr");
    });
    refreshBanner();

    if (state.screen === "setup") {
      setTop(t("cancel"), true, function () { showScreen("today"); });
    } else if (state.screen === "reminder") {
      setTop(t("reminderTitle"), false);
    } else if (state.screen === "done") {
      setTop(t("navToday"), false);
    } else {
      setTop(displayName(), false);
    }
  }

  function setLanguage(lang) {
    const next = LANGS.some(function (item) { return item.id === lang; }) ? lang : "en";
    currentLang = next;
    persistLanguage();
    applyStaticUi();
    if (els.langSelect && els.langSelect.value !== currentLang) {
      els.langSelect.value = currentLang;
    }
    if (state.screen === "today") renderToday();
    else if (state.screen === "history") renderHistory();
    else if (state.screen === "done") renderDone();
    if (rxWizard.open && els.rxReview && !els.rxReview.hidden) {
      collectRxStep();
      fillRxStep();
    }
    requestAnimationFrame(updateFrameScrollbar);
  }

  function buildLanguagePicker() {
    const setup = els.screens.setup;
    if (!setup || document.getElementById("lang-card")) return;
    const card = document.createElement("div");
    card.className = "card setup-card lang-card";
    card.id = "lang-card";
    const heading = document.createElement("h2");
    heading.className = "setup-heading";
    heading.id = "lang-heading";
    heading.textContent = t("language");
    const select = document.createElement("select");
    select.className = "input";
    select.id = "lang-select";
    select.setAttribute("aria-label", t("language"));
    LANGS.forEach(function (item) {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.native;
      select.appendChild(option);
    });
    select.value = currentLang;
    select.addEventListener("change", function () {
      setLanguage(select.value);
    });
    card.appendChild(heading);
    card.appendChild(select);
    const sub = setup.querySelector(":scope > .sub");
    if (sub) sub.insertAdjacentElement("afterend", card);
    else setup.insertBefore(card, setup.querySelector(".card"));
    els.langHeading = heading;
    els.langSelect = select;
  }

  function bindFrameScrollbar() {
    const track = document.createElement("div");
    track.className = "phone-scrollbar";
    track.setAttribute("aria-hidden", "true");
    const thumb = document.createElement("div");
    thumb.className = "phone-scrollbar-thumb";
    track.appendChild(thumb);
    els.phone.appendChild(track);

    function currentScroller() {
      if (els.rxModal && !els.rxModal.hidden) {
        if (els.rxForm && els.rxReview && !els.rxReview.hidden) return els.rxForm;
        return null;
      }
      return document.querySelector("#app > .screen:not([hidden])");
    }

    updateFrameScrollbar = function () {
      const el = currentScroller();
      if (!el) {
        track.classList.remove("visible");
        return;
      }
      const overflow = el.scrollHeight - el.clientHeight;
      if (overflow <= 1) {
        track.classList.remove("visible");
        return;
      }
      const phoneRect = els.phone.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const borderTop = parseFloat(getComputedStyle(els.phone).borderTopWidth) || 0;
      track.style.top = (elRect.top - phoneRect.top - borderTop) + "px";
      track.style.height = elRect.height + "px";
      const thumbH = Math.max(28, Math.round((el.clientHeight / el.scrollHeight) * elRect.height));
      const maxTop = Math.max(0, elRect.height - thumbH);
      const thumbTop = Math.round((el.scrollTop / overflow) * maxTop);
      thumb.style.height = thumbH + "px";
      thumb.style.transform = "translateY(" + thumbTop + "px)";
      track.classList.add("visible");
    };

    els.phone.addEventListener("scroll", updateFrameScrollbar, true);
    window.addEventListener("resize", updateFrameScrollbar);
    document.addEventListener("click", function () {
      requestAnimationFrame(updateFrameScrollbar);
    });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function () { updateFrameScrollbar(); });
      ro.observe(els.phone);
      Object.keys(els.screens).forEach(function (key) { ro.observe(els.screens[key]); });
      if (els.rxForm) ro.observe(els.rxForm);
    }
    if (window.MutationObserver) {
      const mo = new MutationObserver(function () {
        requestAnimationFrame(updateFrameScrollbar);
      });
      mo.observe(els.phone, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ["hidden", "class"]
      });
    }
  }

  bindFrameScrollbar();
  load();
  loadLanguage();
  buildLanguagePicker();
  applyStaticUi();
  const opening = screenFromHash();
  if (opening === "directions") {
    const first = nextUntaken() || state.medicines[0];
    if (first) {
      showScreen("reminder", { medicineId: first.id, chatOnly: false, preview: "directions" });
    } else {
      showScreen("today");
    }
  } else if ((opening === "reminder" || opening === "done") && !state.medicines.length) {
    showScreen("today");
  } else {
    showScreen(opening);
  }
})();
