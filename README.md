# When The King Learns

A Japanese self-study website with a playful royal-court theme. Study kanji, listen to Japanese, and follow your progress in a Vietnamese/English interface.

**Live site:** [huyhuhu.github.io/WhenTheKingLearns](https://huyhuhu.github.io/WhenTheKingLearns/)

## Features

- **Kanji:** learning and review flows (N5 content available; N4 and N3 are planned).
- **Vocabulary:** 735 N5 words in 16 themed lessons, each tied to a region of a Japan map. Spaced-repetition reviews, typing-by-romaji mode, Sino-Vietnamese memory hints, and example sentences with audio.
- **Grammar:** 78 N5 patterns in 16 lessons that unlock with vocabulary progress, built as complexes on the map, with spaced repairs, four exercise types and two mini games.
- **Mock exams:** N5 practice papers modelled on the JLPT structure (vocabulary, grammar and reading, listening) with timing, estimated scores and a pass/fail result.
- **Podcast:** player with karaoke-style lyrics, furigana, romaji, Vietnamese translations, chapters, playback-speed controls, background media controls, and episode downloads for offline listening.
- **Shared furigana toggle** across vocabulary examples, grammar patterns, games and the podcast; keyboard shortcuts in quizzes.
- **Progression:** achievements and royal-court ranks, with progress backup and restore.
- **Interface:** Vietnamese and English, light and dark themes, an optional imperial court theme, background music, and an installable web-app experience.

## Run locally

The site is static and has no frontend build step. From the repository root, start the included server:

```bash
python tools/serve.py 8765
```

Open <http://localhost:8765>. The server supports HTTP byte-range requests so podcast audio can seek during local testing.

After changing the romaji input in `js/vocab.js`, check that every N5 reading can still be typed in common romaji styles:

```bash
node tools/test_romaji.js
```

## Deployment

GitHub Actions deploys the site to GitHub Pages when changes are pushed to `main`. No separate frontend build is required.

## Project layout

```text
.
├── index.html             # App entry point
├── manifest.webmanifest   # Web-app manifest
├── css/                   # Styles
├── js/                    # App core and one module per section (kanji, vocab, grammar, exam, podcast, king)
├── data/                  # Learning data (kanji, vocab, grammar, exams), map assets, podcast indexes
├── audio/                 # App audio assets
├── icons/                 # App icons
├── podcast/               # Podcast scripts and shared cast/configuration
├── tools/                 # Local server, content sources and build scripts for data/audio
└── docs/                  # Contributor and content-production notes
```

Design notes (in Vietnamese):

- [`docs/podcast.md`](docs/podcast.md): podcast production and episode format
- [`docs/achievements-design.md`](docs/achievements-design.md): achievement system
- [`docs/vocab-design.md`](docs/vocab-design.md): vocabulary section
- [`docs/grammar-design.md`](docs/grammar-design.md): grammar section
- [`docs/exam-design.md`](docs/exam-design.md): mock exams
