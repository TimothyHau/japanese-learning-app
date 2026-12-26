# Kotoba Line

A Japanese course for beginners that runs in the browser, laid out like a railway map. Each subject is a line and each lesson is a station.

- **Hiragana and katakana**, with memory hints and example words
- **Words**: 137 everyday words by topic
- **Kanji**: 56 common characters
- **Sentences**: 10 grammar patterns, practised by building sentences
- Spaced-repetition reviews, a kana chart and a searchable word list

## Run it

Open `index.html` in a browser. There is nothing to install or build.

Audio uses the device's own Japanese voice. Microsoft Edge has one built in. Without one, audio and listening questions turn off.

Progress is saved in the browser you use.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `data.js` | All course content: edit this to add words, kanji or sentences |
| `app.js` | Lessons, quizzes, review scheduling, audio and saving |

Saved progress is tied to the Japanese text of each item, so adding entries is safe, but changing the Japanese of an existing one resets progress on it.
