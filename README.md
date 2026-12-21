# Retailmerken Nederland – website

Statische site (HTML/CSS/JS) met inhoud uit Sanity, gehost op Vercel.

```
/                 de website (Vercel-project: retailmerken-nederland, root directory: leeg)
/studio           Sanity Studio  (Vercel-project: retailmerken-studio, root directory: studio)
```

## Wat komt uit Sanity (project 7qeyzarh, dataset production)
- **Persberichten** (Media + artikelpagina's op `/artikel/<webadres>`).
- **Homepage**: kop + intro, thema's, bestuur, contactkanalen en adressen.
  Een leeg veld laat de tekst/foto uit `index.html` staan.

Alles wat niet in de Studio staat (Over ons, Organisatie, Lid worden, …) wijzig je in `index.html`.

## Bestanden die bij deze koppeling horen
- `assets/js/config.js` – projectId, dataset, Studio-adres + kleine Sanity-client
- `assets/js/media.js` – homepage-teksten + persberichtenlijst
- `assets/js/artikel.js` – artikelpagina
- `assets/js/login.js` – "Inloggen" opent de Studio
- `vercel.json` – `/artikel/<slug>` → `artikel/index.html`

`nieuws.js` blijft als demo-inhoud: die wordt alleen gebruikt als `projectId` in config.js leeg is.

## Redacteuren toevoegen
sanity.io/manage → Retailmerken Nederland → Members → Invite.

## Lokaal
Website: `npx serve .` (http://localhost:3000)  ·  Studio: `cd studio && npm install && npm run dev`

## Assets
Alle foto's, video's, fonts (Kestila, Instrument Sans) en de voorbeeld-pdf staan in `assets/`.
