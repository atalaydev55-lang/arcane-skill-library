# Antigravity Arcane Library ✦

A cozy, **100% offline-capable Three.js 3D Wizard Library** that automatically scans your locally installed AI agent skills (**Antigravity, Claude Code, Cursor, Codex, and `~/.agents/skills`**) and places them as interactive books on Hogwarts-inspired shelves.

## Screenshots

### Grand Hall & Sunlit Hogwarts Windows
![Grand Hall](docs/screenshots/library-hall.png)

### Bookshelves & Skill Tomes
![Shelf Books](docs/screenshots/shelf-books.png)

### 2-Page Open Book & Interactive Search Tags (`ponytail`)
![Open Book Ponytail](docs/screenshots/open-book-ponytail.png)

## Features
- **Live Disk Scanner (Zero Dependencies):** Pure Node.js backend (`server.js`) scans your skill directories on every load/refresh.
- **Auto-Expanding Room & Shelves:** Starts as a cozy 4-bay sunlit study (up to 180 skills), adds a shelf opposite the windows for 181–225 skills, and automatically extends the room depth for larger collections.
- **Activation Color Coding:**
  - **Gold:** Auto-activated by context
  - **Cyan:** Hybrid (`/command` + contextual)
  - **Violet:** Command-only (`/slash` trigger required)
- **Usage-Sorted Wings:** Frequently opened skills stay on the **Left Wing**, less-used/archive skills on the **Right Wing**.
- **Smart Bilingual Search (`Enter`):** Press `Enter` to search (supports Turkish & English concepts), dimming non-matching books into shadow while matching books glow on the shelves. Press `Enter` again to close the search bar while keeping the shelf filter active.
- **Multilingual Descriptions (`TR / EN / ORJ`):** Switch descriptions between Turkish, English, and Original without translating skill names.
- **Accessibility Text Scale (`Aa`):** Bottom slider adjusts UI text size (`85%–145%`).

## Quick Start

Requires **Node.js 18+**. No `npm install` needed!

```bash
git clone https://github.com/atalaydev55-lang/arcane-skill-library.git
cd arcane-skill-library
node server.js
```

Then open **http://127.0.0.1:3456** (or double-click `start-library.bat` on Windows).

### Controls
- `WASD` / `Arrows`: Walk (`Shift` to move faster)
- `Mouse`: Look around (`Alt` toggles cursor, `Click` opens a book)
- `Enter`: Toggle Quick Search (keeps shelf highlight active)
- `Tab`: Toggle Side Skill List Drawer

## Supported Skill Directories
- `~/.gemini/config/skills` & `~/.gemini/antigravity/builtin/skills` & `~/.gemini/config/plugins/*/skills` (Antigravity)
- `~/.claude/skills` & `~/.claude/plugins/*/skills` (Claude Code)
- `~/.cursor/skills` (Cursor)
- `~/.codex/skills` (Codex)
- `~/.agents/skills` (`npx skills`)
