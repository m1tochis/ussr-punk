# ZARYA-7 // Night City Dossier

A fan-made website built in the visual language of **Cyberpunk 2077** — yellow/black hazard
stripes, hard angular frames, scanlines, glitch type, HUD readouts and rain-soaked neon.

The subject is a **fictional megacity**: `ZARYA-7`, a Soviet-punk sprawl of eighteen million
people, three corporations and zero exits. Everything on the page is invented.

> Not affiliated with CD Projekt Red. A design concept, not a product.

---

## What's in here

| File | Purpose |
| --- | --- |
| `index.html` | Entire page: boot screen, hero, districts, chrome builder, factions, dossier, terminal, footer |
| `css/style.css` | Design system + all components (single stylesheet, no framework) |
| `js/main.js` | All behaviour, vanilla JS, no dependencies |
| `assets/img/` | AI-generated key art (hero skyline, districts, ripperdoc, subject portrait) |
| `assets/fonts/` | Self-hosted **Rajdhani** (400–700) and **Share Tech Mono** as woff2 |

No build step. No npm required to run it.

## Run it

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Any static file server works (`npx serve`, `php -S`, nginx, GitHub Pages…).

## Interactive bits

- **Boot sequence** — fake OS cold start, click anywhere to skip.
- **HUD cursor** — crosshair reticle that opens up over interactive elements.
- **Live clock, net status, scroll progress bar, glitch flashes.**
- **District files** — click any sector card for a dossier modal (image, threat level, stats).
- **Cyberware builder** — toggle implants; the load meter turns amber at 70% and red at 85%,
  the status line degrading from `BASELINE HUMAN` to `CYBERPSYCHOSIS RISK`.
- **City feed** — "Watch feed" renders a procedurally animated, rain-soaked skyline on canvas
  with parallax buildings, holo-billboards, spinner light trails and signal tears.
- **Dead drop terminal** — the contact form types responses like a secure shell; `Esc` wipes
  the buffer, `Ctrl/Cmd+Enter` sends.
- **Ambient audio** — the speaker icon in the header synthesises a WebAudio drone, rain hiss
  and slow pad. Off by default, never autoplays.
- **Easter egg** — type `zarya` anywhere to invert the palette.

## Design notes

- **Palette:** `#fcee0a` hazard yellow, `#00f0ff` signal cyan, `#ff2a6d` corpo magenta, on near-black `#05060a`.
- **Type:** Rajdhani for display (tight, condensed, slightly militarised), Share Tech Mono for all
  data readouts and labels — small caps, wide tracking.
- **Frames:** `clip-path` corner cuts instead of border-radius; nothing is rounded.
- **Texture:** fixed scanline overlay, animated film grain, radial vignette, occasional
  horizontal glitch bars.
- **Motion:** IntersectionObserver reveals, counters, parallax-ish hero drift; respects
  `prefers-reduced-motion` throughout.

## Browser support

Modern evergreen browsers. Uses `clip-path`, `backdrop-filter`, `IntersectionObserver`,
CSS custom properties and WebAudio — all well supported.
