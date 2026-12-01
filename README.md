# Drift

Free sleep sounds that run in your phone's browser. No account, no ads, no sign-up.

**Live app:** https://madnessgate44-debug.github.io/drift-sleep-sounds/

Open the link on your phone and use "Add to Home Screen" to install it like an app.

## What it does

- **18 sounds** you can layer: rain, thunder, ocean, brown noise, pink noise, white noise, fan, airplane, campfire, night, wind, river, waterfall, cat purr, heartbeat, train, hair dryer, washing machine.
- **Per-sound volume** and a master volume.
- **Presets**: Deep Sleep, Rainy Night, Ocean Calm, Focus, Power Nap.
- **Sleep timer** (15, 30, 45, 60 minutes or 8 hours) that fades out gently.
- **Sleep stories**: slow Arabic narration of classical history books, with rain or any other sound layered underneath. Chapters play one after another.
  - البداية والنهاية (Ibn Kathir), 3 chapters
  - تاريخ الرسل والملوك (al-Tabari), 2 chapters
  - الكامل في التاريخ (Ibn al-Athir), 2 chapters
  - About 112 minutes in total. Only the opening chapters of each book are included.

## Offline

A service worker caches the app and each sound or story the first time it plays, so it works without a connection afterwards. Caching is implemented but I have not run a full airplane-mode test on a real phone. Play a sound once while online before relying on it offline.

## Sources and licenses

- Sounds are generated for this project, so there are no third-party licensing issues.
- Story texts come from the open OpenITI corpus. The books are classical works (authors died 310, 630 and 774 AH) and are in the public domain.
- Narration is generated offline with the free Piper text-to-speech engine (voice ar_JO-kareem-medium).

## Tech

Plain HTML, CSS and JavaScript. No build step, no dependencies, hosted on GitHub Pages.
