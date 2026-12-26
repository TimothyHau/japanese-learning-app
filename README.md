# Kotoba Line

A Japanese course for beginners that runs in the browser, laid out like a railway map. Each subject is a line and each lesson is a station.

- **Hiragana and katakana**, with memory hints and example words
- **Words**: 137 everyday words by topic
- **Kanji**: 56 common characters
- **Sentences**: 10 grammar patterns, practised by building sentences
- **Speaking practice**: say a word or sentence and see which sounds came through
- Spaced-repetition reviews, a kana chart and a searchable word list

## Run it

Use it at https://timothyhau.github.io/japanese-learning-app/ or open `index.html` in a browser. There is nothing to build.

From the website you can also install it as an app: choose **Install as an app** under Options, or **Add to Home Screen** in Safari on iPhone. Once installed it opens offline.

Audio uses the device's own Japanese voice. Microsoft Edge has one built in. Without one, audio and listening questions turn off.

Speaking practice needs a microphone, an internet connection and Chrome, Edge or Safari. The browser sends your speech to its own speech service (Google, Microsoft or Apple) to turn it into text. The app compares that text with the target one beat at a time and does not save the audio. It shows whether you were understood; it does not grade accent or pitch. Speaking never changes when an item comes up for review.

Progress is saved in the browser you use.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `data.js` | All course content: edit this to add words, kanji or sentences |
| `app.js` | Lessons, quizzes, review scheduling, audio, speaking practice and saving |
| `sw.js`, `manifest.webmanifest`, icons | Installing and offline use |

Saved progress is tied to the Japanese text of each item, so adding entries is safe, but changing the Japanese of an existing one resets progress on it.
