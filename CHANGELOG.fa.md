# Avak Changelog

## [1.0.9] - 2026-12-07

### ✨ New Features
- **Pause & Resume Support:** Pause and resume both live dictation and audio file transcription (in both the floating bar and modal) without losing context.
- **Live Insertion During Audio File Transcription:** Background file transcription now streams committed sentences directly into the pinned target note in real time.
- **Cross-Vault Session Detection & Remote Stop:** Detects if a recording or transcription is already running in another open Obsidian vault and prompts to stop it remotely before starting a new session.
- **Redesigned Notices & Confirmation Modal:** Polished, theme-aware corner notices with status icons and accent borders, plus a redesigned confirmation dialog.

### ⚡ Performance & Optimization
- **True `Balanced` Processing Mode:** Applied real adaptive pacing between audio chunks to noticeably reduce sustained CPU load and heat compared to `Performance` mode.

### 🛠 Fixes
- **Fixed 3-Minute Segment Stop Bug:** Automatically verifies and reloads the WebAssembly engine before each 3-minute segment so 50+ minute files transcribe smoothly without interruption.

---

## [1.0.8] - 2026-12-07

### ✨ New Features
- **What's New & Updates Modal:** Automatically opens after installation or updates, rendering clean release notes directly from the repository changelog.
- **Quick Settings Corner Actions:** Added minimalist **Updates** and **Guide** pill buttons in the top corner of Avak Settings.
- **Direct Auto-Insert Without Confirmation:** Transcribed text from both live dictation and audio files inserts directly at the cursor in the target note while file transcription runs smoothly in the background.
- **Crash Recovery & Resume:** Automatically saves progress checkpoints and partial transcripts so you can restore text and resume from the exact stop timestamp if interrupted.

### ⚡ Performance & Optimization
- **Long Audio File Stability (50+ min):** Automatically splits audio files longer than 3 minutes into 3-minute segments, resetting the WebAssembly session between parts to prevent memory crashes.
- **Off-Main-Thread Resampling:** Uses native `OfflineAudioContext` for 16 kHz resampling and mono mixing without freezing the Obsidian UI.
- **Mobile Speed & Responsiveness:** Added Ring Buffer audio capture, live queue backpressure with instant stop flush, and idle memory caching between recordings.
- **Processing Modes & Built-in Benchmark:** Added **Performance** and **Balanced** modes plus RTF, decode time, and JS heap metrics in Settings.

### 🛠 Fixes
- **First-Time Download Progress Bar:** Displays active model name, downloaded MB, and percentage progress on initial setup.
- **Interactive Time-Range Selector:** Upgraded dual-handle slider with draggable time window and range-only audio preview playback.

---

## [1.0.4] - 2026-12-01

### ✨ New Features
- **Persian Calendar & Frontmatter Integration:** Native support for the Persian Calendar plugin API and customizable YAML frontmatter templates.
- **Work Everywhere in Obsidian:** Voice dictation inside Frontmatter Properties, note titles, search bars, and modals.
