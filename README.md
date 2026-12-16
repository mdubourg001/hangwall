# Hangwall

Preview and plan your Instagram profile before you post. Everything runs in your browser: your photos and videos are never uploaded.

![Hangwall: a phone preview of an Instagram profile next to the editing panel](docs/screenshot.png)

## Features

- **Grid**: drop photos and videos, drag to reorder, pin up to 3 posts, adjust each 3:4 thumbnail
- **Posts**: open any post as it looks in the app, including reels and carousels (portrait, landscape or mixed)
- **Profile**: picture, name, username, bio, link, verified badge and follower counts
- **Planning**: reserved slots for upcoming posts, captions, video covers, undo/redo
- **Sharing**: light and dark themes, PNG export of the whole profile, project files to switch computers

Your work is saved automatically in the browser. Use **Save project** to keep a `.hangwall` backup: clearing your browser data erases the rest.

## Getting started

Requires a recent version of Node.js (developed with Node 22).

```sh
npm install
npm run dev
```

`npm run build` creates a static site in `dist/`, ready for any static host, sub-folders included.

## Install

Hangwall can be installed as an app and then works offline: on iPhone, Share then "Add to Home Screen" in Safari; in Chrome, the install icon in the address bar.

## Good to know

- Chrome cannot read HEIC photos (the iPhone default). Convert them to JPEG, or use Safari.
- Photos are resized to 1080 px wide, so keep your originals.

## Code

React, TypeScript and Vite.

- `src/lib/model.ts`: Instagram rules (ratios, pin and carousel limits)
- `src/phone/`: replica of the Instagram app
- `src/panel/`: editing panel

---

Not affiliated with Instagram or Meta.
