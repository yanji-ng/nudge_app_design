/* NUDGE demo app. All medicine data stays in this browser (localStorage). */
(function () {
  "use strict";

  const STORAGE_KEY = "nudge-demo-v4";
  const OLD_STORAGE_KEYS = ["steady-demo-v1", "steady-demo-v2", "steady-demo-v3", "nudge-demo-v3"];
  const PATIENT_NAME = "Margaret";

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
    return date.toLocaleDateString("en-GB", {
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
    const ampm = h >= 12 ? "pm" : "am";
    const hour = h % 12 || 12;
    const mins = String(m).padStart(2, "0");
    const short = m === 0 ? hour + ":00" : hour + ":" + mins;
    return withAmPm ? short + " " + ampm : short;
  }

  function formatTakenAt(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
  }

  function periodFor(hhmm) {
    const h = parseInt(String(hhmm || "0").split(":")[0], 10);
    if (h < 12) return "Morning";
    if (h < 17) return "Afternoon";
    return "Evening";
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
    return "Have you taken your " + friendlyName(med) + "?";
  }

  function talkScript(med) {
    if (!med) {
      if (!state.medicines.length) {
        return "Hello " + PATIENT_NAME + ". There are no medicines on your list yet. You can add your prescription in Setup.";
      }
      return "Hello " + PATIENT_NAME + ". You have already taken today's medicines. You're all set. I'm here if you'd like to talk.";
    }
    let line = "Hello " + PATIENT_NAME + ". Have you taken your " + friendlyName(med) + "? That's " + spokenDrug(med) + ", " + tabletPhrase(med) + ".";
    line += " You can say yes, not yet, or I'm not sure.";
    return line;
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
    if (!next) return "You're all set for the rest of today.";
    return "Your next pill is your " + friendlyName(next) + " at " + formatTime(next.time, true) + ".";
  }

  function praiseScript(med) {
    return "Well done, " + PATIENT_NAME + ". I've marked your " + friendlyName(med) + " as taken. Please don't take another one of those. " + nextDuePhrase(med);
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

  function directionsScript(med) {
    return "That's okay, " + PATIENT_NAME + ". Let's do it together. " + directionSteps(med).join(" ");
  }

  function unsureScript(med) {
    return "That's okay, " + PATIENT_NAME + ". Please don't take another " + friendlyName(med) + " just now. Have a look in today's compartment in your pill box on the kitchen counter. I'll let your family know, so they can help you check.";
  }

  function classifyAnswer(text, step) {
    const said = String(text || "").toLowerCase().replace(/[’]/g, "'").trim();
    if (!said) return null;
    if (/\b(not sure|don't know|dont know|do not know|unsure|can't remember|cannot remember|cant remember|i forget|i forgot)\b/.test(said)) {
      return "unsure";
    }
    if (/\b(not yet|not taken|haven't|have not|hasn't|has not|not now)\b/.test(said) || /^(no|nope|nah)\.?$/.test(said)) {
      return "not-yet";
    }
    if (step === "directions" && /\b(i'?ve taken|i took it|taken it now|all done|i have now|i did it)\b/.test(said)) {
      return "taken-now";
    }
    if (/\b(yes|yeah|yep|yup|i took it|i'?ve taken it|already (took|taken)|i did)\b/.test(said)) {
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
      els.topRight.textContent = text === PATIENT_NAME ? text + " ▾" : text;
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
      setTop(PATIENT_NAME, false);
      renderToday();
    } else if (name === "reminder") {
      setTop("Reminder", false);
      renderReminder();
    } else if (name === "done") {
      setTop("Today", false);
      renderDone();
    } else if (name === "history") {
      setTop(PATIENT_NAME, false);
      renderHistory();
    } else if (name === "setup") {
      setTop("Cancel", true, function () { showScreen("today"); });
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
      title.textContent = "No medicines yet";
      const copy = document.createElement("p");
      copy.className = "empty-copy";
      copy.textContent = "Add your prescription in Setup to see today's medicines.";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.textContent = "Go to Setup";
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
      heading.textContent = "Taken today";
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
    const bits = [];
    if (opts.action === "taken") {
      bits.push(med.dose);
      if (med.detail) bits.push(med.detail);
    } else {
      if (med.colour) bits.push(med.colour);
      bits.push(med.dose);
      if (med.detail) bits.push(med.detail);
    }
    detail.textContent = bits.filter(Boolean).join(" · ");
    info.appendChild(name);
    info.appendChild(detail);

    const status = document.createElement("div");
    if (opts.action === "taken") {
      status.className = "status taken";
      status.textContent = "✓ TAKEN · " + formatTakenAt(state.taken[med.id]);
    } else {
      status.className = "status";
      status.textContent = "○ NOT TAKEN";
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
      btn.textContent = "Take now";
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
      setQuestionText("You're all set for today, " + PATIENT_NAME + ".");
      els.reminderDetail.textContent = "Mia is here if you'd like to talk.";
      els.reminderStatus.textContent = "Connecting to Mia…";
      setAvatarState("connecting");
      startReminderVoice(null, "You're all set for today, " + PATIENT_NAME + ".");
      return;
    }

    setReminderMode(false);
    const question = questionFor(med);
    els.reminderPeriod.textContent = periodFor(med.time) + " medicine";
    setQuestionText(question);
    const details = [med.name, med.dose, "due now"].filter(Boolean);
    els.reminderDetail.textContent = details.join(" · ");
    els.reminderStatus.textContent = "Connecting to Mia…";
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
      const hint = state.chatOnly
        ? "Mia can hear you. Talk naturally, or go back when you are finished."
        : "You can answer Mia out loud, or use the buttons below.";
      els.reminderStatus.classList.remove("warn");
      els.reminderStatus.innerHTML = "Mia is with you now.<br><span class=\"hint\">" + hint + "</span>";
      return;
    }
    if (allowVoice) {
      if (result.connected && !result.talked) {
        els.reminderStatus.classList.add("warn");
        if (!els.reminderStatus.textContent) {
          els.reminderStatus.textContent = "Mia could not speak the question. Reading it aloud instead.";
        }
      } else {
        els.reminderStatus.classList.remove("warn");
        els.reminderStatus.innerHTML =
          "🔊  The reminder is being read aloud.<br><span class=\"hint\">“" +
          escapeHtml(spoken) +
          "”</span>";
      }
      speakQuestion(spoken);
    } else {
      els.reminderStatus.textContent = "Read the question on the screen, then use a button below.";
    }
    if (!state.chatOnly && !result.connected) startListeningForAnswers();
  }

  async function startAnam(talkLine, gen) {
    setAvatarState("connecting");
    setTalkStatus("Connecting to Mia…", false);
    try {
      const response = await fetch("/api/session-token", { method: "POST" });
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
      setTalkStatus("Mia is on screen, but the app could not make her ask the question. Reading it aloud instead.", true);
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
    setTalkStatus("Mia could not speak the question. Reading it aloud instead.", true);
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
    utterance.lang = "en-GB";
    const voices = window.speechSynthesis.getVoices() || [];
    const british = voices.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith("en-gb"); });
    if (british) utterance.voice = british;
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
    recognition.lang = "en-GB";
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
    els.directionsHeading.textContent = "Let's take it now";
    els.directionsSteps.replaceChildren();
    directionSteps(med).forEach(function (step) {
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
    setQuestionText("Well done, " + PATIENT_NAME + ".");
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
    setQuestionText("Let's take your " + friendlyName(med) + " now.");
    els.reminderDetail.textContent = med.name + " · " + med.dose;
    const line = directionsScript(med);
    els.reminderStatus.classList.remove("warn");
    els.reminderStatus.textContent = "Mia is giving you the steps. Follow them, then press I've taken it now.";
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
    setQuestionText("Don't take another one just now.");
    els.reminderDetail.textContent = "Check today's compartment in your pill box on the kitchen counter.";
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
    setQuestionText("Well done, " + PATIENT_NAME + ".");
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
    els.doneDetail.textContent = med.name + " · " + med.dose + " · " + takenAt;

    els.doneCallout.innerHTML =
      "<strong>✓ DOSE TAKEN</strong><br>This dose is recorded. Do not take another.";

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
    detail.textContent = "Taken · " + takenAt;
    info.appendChild(name);
    info.appendChild(detail);
    const flag = document.createElement("div");
    flag.className = "taken-flag";
    flag.textContent = "✓ TAKEN";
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
      empty.textContent = "No medicines added yet. Add a prescription in Setup first.";
      els.historyList.appendChild(empty);
      return;
    }
    if (!takenMeds.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "Nothing taken yet today.";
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
    const ok = window.confirm("Reset the demo? This clears today's medicines and ticks.");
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

  function showBanner(message) {
    [els.setupBanner, els.todayBanner].forEach(function (el) {
      if (!el) return;
      el.textContent = message;
      el.hidden = false;
    });
    if (rxWizard.bannerTimer) clearTimeout(rxWizard.bannerTimer);
    rxWizard.bannerTimer = setTimeout(function () {
      [els.setupBanner, els.todayBanner].forEach(function (el) {
        if (!el) return;
        el.hidden = true;
        el.textContent = "";
      });
    }, 8000);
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
    draft.dose = dose;
    draft.purpose = els.rxPurpose.value.trim();
    draft.time = getRxTime();
    draft.instructions = els.rxInstructions.value.trim();
    draft.colour = els.rxColour.value.trim();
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
    els.rxFound.textContent = "We found " + total + " medicine" + (total === 1 ? "" : "s");
    els.rxPatient.textContent = "For " + DEMO_PRESCRIPTION.patient;
    els.rxStepTitle.textContent = "Medicine " + n + " of " + total;
    els.rxDots.replaceChildren();
    for (let i = 0; i < total; i += 1) {
      const dot = document.createElement("span");
      dot.className = "rx-dot" + (i === step ? " active" : i < step ? " done" : "");
      els.rxDots.appendChild(dot);
    }
    els.rxName.value = draft.name || "";
    els.rxDose.value = draft.dose || "";
    els.rxPurpose.value = draft.purpose || "";
    setRxTime(draft.time || "08:00");
    els.rxInstructions.value = draft.instructions || "";
    els.rxColour.value = draft.colour || "";
    els.rxQuantity.value = draft.quantity || "";
    els.rxBack.disabled = step === 0;
    els.rxNext.textContent = step === total - 1 ? "Finish" : "Next";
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
    showBanner("All " + count + " medicines added");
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
      window.alert("Sorry, I couldn't use that picture. Please try another photo.");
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
