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

Drift needs no internet once it has loaded one time. On the first visit it saves the app and all 18 sounds (about 3 MB), then downloads the 7 story chapters in the background (about 27 MB) with a progress line under the stories. When the line says "Everything is saved on this device", you can turn off Wi-Fi and data and everything plays.

Tested: service worker active, server stopped, page reloaded, a sound and a story chapter played together with no connection. Chrome (headless) only; not yet tried on a real phone in airplane mode. On iPhone, add it to the Home Screen so the system keeps the saved files.

## Sources and licenses

- Sounds are generated for this project, so there are no third-party licensing issues.
- Story texts come from the open OpenITI corpus. The books are classical works (authors died 310, 630 and 774 AH) and are in the public domain.
- Narration is generated offline with the free Piper text-to-speech engine (voice ar_JO-kareem-medium).

## Tech

Plain HTML, CSS and JavaScript. No build step, no dependencies, hosted on GitHub Pages.
