# Kotoba Line

A Japanese course for beginners that runs in the browser, laid out like a railway map. Each subject is a line and each lesson is a station.

- **Hiragana and katakana**, with memory hints and example words
- **Words**: 327 everyday words by topic, in 33 stations
- **Kanji**: 56 common characters
- **Sentences**: 10 grammar patterns, practised by building sentences
- **Speaking practice**: say a word or sentence and see which sounds came through
- **A recorded voice** for every sound, word and sentence
- Spaced-repetition reviews, a kana chart and a searchable word list

## Run it

Use it at https://timothyhau.github.io/japanese-learning-app/ or open `index.html` in a browser. There is nothing to build.

From the website you can also install it as an app: choose **Install as an app** under Options, or **Add to Home Screen** in Safari on iPhone. Once installed it downloads the recordings (about 3 MB) and works offline, apart from speaking practice.

The voice is AI-generated (Google Gemini text to speech, voice Sulafat), recorded once and stored in `voice/`, so playing it needs no account and sends nothing anywhere. Voice speed and animations can be changed under Options. Animations also stay off if your device is set to reduce motion.

Speaking practice needs a microphone, an internet connection and Chrome, Edge or Safari. The browser sends your speech to its own speech service (Google, Microsoft or Apple) to turn it into text. The app compares that text with the target one beat at a time and does not save the audio. It shows whether you were understood; it does not grade accent or pitch. Speaking never changes when an item comes up for review.

Progress is saved in the browser you use.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `data.js` | All course content: edit this to add words, kanji or sentences |
| `voice/` | One MP3 per sound, word and sentence, named after a hash of its text; `list.json` lists them for offline use |
| `app.js` | Lessons, quizzes, review scheduling, audio, speaking practice and saving |
| `sw.js`, `manifest.webmanifest`, icons | Installing and offline use |

Saved progress is tied to the Japanese text of each item, so adding entries is safe, but changing the Japanese of an existing one resets progress on it.

New entries work without a recording: the device's own Japanese voice reads them, if it has one. To add a recording, run `kotoba.clip(kotoba.ITEMS['w:水'].say)` in the browser console (with your word in place of 水) to get its file name, save the MP3 there and add the name to `voice/list.json`.
