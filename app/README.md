# Steady — medicine reminder demo

A simple web app to help an older person take their medicines on time. It uses the four Steady screens from the wireframes, and can show Mia (your Anam AI persona) on the Reminder screen.

You need **Chrome** and **Python 3** (Anaconda Python 3.12 is fine). You do not need Node.

## 1. Get your Anam API key

1. Open [Anam Lab](https://lab.anam.ai) and sign in.
2. Go to the **API keys** page.
3. Click **New Key** (on a phone, this may be a **+** button).
4. Give it a label if you like, leave access as **Full access** (or at least allow creating session tokens), and click **Create key**.
5. Copy the key now and keep it private. Anam will not show it again.

If you are not sure which menu to open, look for **API keys** in the Lab sidebar. Anam's own guide is here: [Get your API key](https://anam.ai/docs/javascript-sdk/api-key).

## 2. Get Mia's persona ID

The app uses the Mia persona you already set up in Anam Lab (including her system prompt). It does not put that prompt in the code.

1. In Anam Lab, open your **Mia** persona.
2. Open her **Settings** (Anam's docs say the persona ID is on the persona's settings page).
3. Copy the **Persona ID**. It usually looks like a long code with hyphens, for example `11111111-2222-3333-4444-555555555555`.

If you cannot see a Persona ID, check the persona page for an ID, a copy button, or a settings/details panel. We are following Anam's documentation for this; the Lab layout may differ slightly from what is described here.

Then open **System prompt** for Mia, delete the old text, and paste the prompt from `MIA_PROMPT.md` in this folder. That prompt tells Mia not to give her own greeting, and to follow the Yes / Not yet / I'm not sure directions. Click **Preview** or save in the Lab so the app uses the new prompt.

## 3. Save the key and ID (keep them off the web page)

In a Terminal window:

```bash
cd ~/Desktop/Hackathon/nudge_app_design/nudge_app_design/app
cp .env.example .env
```

Open the new `.env` file in a text editor and fill in both values, with no spaces around the `=`:

```
ANAM_API_KEY=paste-your-key-here
ANAM_PERSONA_ID=paste-mia-persona-id-here
```

Save the file. Do not paste the key into the chat, the web page, or GitHub. The `.env` file is already listed in `.gitignore` so Git should not upload it.

## 4. Start the app

```bash
cd ~/Desktop/Hackathon/nudge_app_design/nudge_app_design/app
python3 server.py
```

If `python3` is not found, try `python` instead.

You should see a message that Steady is running.

## 5. Open it in Chrome

1. Open [http://localhost:8000](http://localhost:8000) in Chrome.
2. On the Today screen, tap **Talk to Mia**, or **Take now** on a medicine. Chrome may ask to use your **microphone**. Click **Allow** so Mia can hear you.
3. Mia should appear in the large video and ask “Have you taken your … pill?”. Answer with **Yes, I took it**, **Not yet**, or **I'm not sure** (or say it out loud). If you choose **Not yet**, she will give simple step-by-step directions, then you can press **I've taken it now**.
4. Use **Reset demo** (a small link on the Today and Settings screens) to start the sample medicines again.

If the Anam key or persona ID is missing, or Mia cannot connect, the app still works. The Reminder screen will read the question aloud with the computer's own voice instead.

## 6. Stop the app

In the Terminal window, press **Ctrl + C**.

## Demo tips

- Sample medicines (already loaded):
  - **Amlodipine 5 mg** — white and blue blood pressure pill, 8:00 am
  - **Metformin 500 mg** — white diabetes pill, 8:00 am with breakfast
  - **Donepezil 5 mg** — white memory pill, 8:00 pm
  - **Atorvastatin 20 mg** — white cholesterol pill, 8:00 pm
- In **Setup**, tap **Upload prescription photo** to demo adding Margaret's four medicines. After a short “Reading your prescription…” pause, check each medicine with **Next**, then **Finish**. (This uses sample data, not real OCR.)
- You can also add one medicine at a time with **Enter details manually**.
- Chrome works best. Safari or another browser may not support the avatar as well.
