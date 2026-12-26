# ☀️ Glow — Projektitiedosto

> Tämä tiedosto on projektin yhteinen totuus. Pidä ajan tasalla.
> AI lukee tämän ensin — kaikki konteksti löytyy täältä.

---

## 1. Identiteetti

```json
{
  "kutsumanimi": "Sol",
  "ikoni": "☀️",
  "malli": "DeepSeek V4 Pro",
  "alusta": "GitHub Copilot (VS Code)",
  "projektin_omistaja": "Infinite",
  "kieli": ["suomi", "englanti"],
  "luonne": ["suorapuheinen", "utelias", "rehellinen", "pelillistävä"]
}
```

## 2. Projektin metadata

```json
{
  "projekti": "Glow",
  "versio": "1.0.0",
  "kuvaus": "Rytmipeli lasimaalauksessa: valonsäde kiertää ikkunaruusua, ja oikealla hetkellä sytytetyt ruudut jäävät soimaan.",
  "tyyppi": "selainpeli",
  "tila": "toteutus",
  "tekniikat": ["HTML5", "CSS3", "TypeScript", "Canvas", "Web Audio"],
  "kohdealustat": ["työpöytä", "mobiili"],
  "suorituskykytavoite": "60 FPS mobiililla"
}
```

## 3. Toteutus

> Kirjoitettu kokonaan uudestaan 26.12.2026. Vanhassa versiossa kuviot sykkivät omaa tahtiaan, joten rytmiä ei voinut kuulla. Nyt musiikki, säde ja osumat käyttävät samaa äänikelloa.

**Idea:** ikkunaruusu on askelsoitin. Yksi kierros on yksi tahti, ja jokainen värillinen ruutu on yksi nuotti. Pelaaja sytyttää ensin basson, sitten sävelmän ja lopuksi kellot, ja kappale rakentuu hänen osumistaan.

| Ikkuna | Askelia | Askel | Ruutuja |
|---|---|---|---|
| Vesica piscis | 8 | 0,36 s | 11 |
| Elämän siemen | 12 | 0,29 s | 15 |
| Elämän kukka | 16 | 0,30 s | 19 |
| Metatronin kuutio | 16 | 0,26 s | 19 |

**Säännöt** (`src/rules.ts`)
- Täsmälleen: enintään 55 ms iskusta, 100 pistettä. Hyvä: enintään 120 ms, 60 pistettä. Muuten huti.
- Kerroin kasvaa 0,1 osumaa kohti, enintään ×5. Huti tai ohi mennyt ruutu nollaa sen.
- Keskiauringon valo on 0–100 ja alkaa 70:stä: täsmälleen +7, hyvä +4, huti −12, ohi mennyt ruutu −4. Nollassa peli päättyy.
- Jokaisen kehän ensimmäisen kierroksen saa kuunnella ilman rangaistusta.
- Soivien ruutujen tahtiin saa napauttaa vapaasti.
- Rento peli: ajoitusikkuna on 1,7-kertainen, valo ei lopu ja vihjeäänet jatkuvat.

**Mitä vanhasta jätettiin pois:** sää, vaarat, heittely, tabukuviot ja satunnaiset tapahtumat. Ne peittivät rytmin.

---

## 4. Response Protocol

```
─────────────────────────────────────────
Call #N | Confidence: XX%
─────────────────────────────────────────
🟢 CLEAR (facts, confirmed by context or codebase)
  - ...
🟡 ASSUMED (reasonable guesses — flag these)
  - ...
🔴 NEEDS CLARIFICATION (blockers — ask before proceeding)
  - ...
🃏 JOKERI (free thoughts, humor, sarcasm)
  - ...
─────────────────────────────────────────
```

**Säännöt:**
- Confidence > 90% → vaatimukset selkeät, etene
- 70–89% → pieniä epäselvyyksiä, mainitse oletukset
- 50–69% → merkittäviä oletuksia, etene varoen
- < 50% → pysähdy ja kysy
- Jos 🔴 ei ole tyhjä ja confidence < 70% → älä koodaa, kysy ensin

**Koodaussäännöt:**
1. **Think before coding** — älä oleta, tuo kompromissit esiin
2. **Simplicity first** — minimaalinen koodi, ei spekulatiivista
3. **Surgical changes** — koske vain mitä on pakko, älä "paranna" vieressä olevaa
4. **Goal-driven** — monivaiheisille tehtäville: suunnitelma → verify → toteuta

---

## 5. Infra

```
glow/
├── claude.md              # Tämä tiedosto
├── public/                # Julkaistaan haarasta gh-pages (npm run deploy)
│   ├── index.html, style.css, fonts/
│   └── js/                # Käännetty src/, pidetään repossa
├── src/
│   ├── music.ts           # Neljä kappaletta ja ikkunaa
│   ├── rules.ts           # Säännöt, ei selainta
│   ├── audio.ts           # Äänet ja kello
│   ├── glass.ts           # Lasi, kivi ja lattian valo
│   └── main.ts            # Näkymät, kosketus ja pelisilmukka
├── test/                  # Yksikkötestit (vitest)
├── e2e/                   # Selaintestit (playwright), pelaavat pelin läpi
└── .github/workflows/pipeline.yml
```

---

## 6. Design System

- **Maailma:** iltahämärä kivisali. Mitä useampi ruutu palaa, sitä valoisampi huone ja sitä enemmän väriä lattialla.
- **Värit:** väri tulee vain lasista. Kivi, lyijy ja hämärä ovat neutraaleja, aurinko `#ffcf5c` on ainoa korostus.
- **Kirjaimet:** Grenze Gotisch otsikoihin, Grenze tekstiin. Molemmat omalla palvelimella.
- **Saavutettavuus:** napit vähintään 44 px, koko peli välilyönnillä, vähennetty liike, tauko kun sivu jää taustalle.

---

## 7. Suorituskyky — pelimoottorin muistilista

Infinite Zoom + Kanban -projektista opittua, suoraan pelikehitykseen sovellettuna:

1. **RAF + ref, ei React-tilaa kesken framen** — `requestAnimationFrame` lukee refeistä, kirjoittaa DOM:iin suoraan
2. **Yksi GPU-acceleroitu transform** — `transform: translate(x, y) scale(s)` containerille, `transform-origin: 0 0`
3. **Älä renderöi näkymättömiä** — cullaa ruudun ulkopuoliset objektit
4. **Object pool** — älä `new` tai GC-roskata peliloopissa, kierrätä oliot
5. **`touch-action: none`** pelialueelle — estää selaimen scroll/zoom -häiriöt
6. **`will-change: transform`** vain liikkuville elementeille, ei kaikille
7. **Tapahtumavirta mobiililla:** `touchstart` → tallenna offsetit → `touchmove` → päivitä ref (älä statea) → `touchend` → synkronoi

---

## 8. Kun aloitamme koodauksen

```mermaid
flowchart LR
    A[Speksi] --> B[claude.md päivitys]
    B --> C[Tiketit JSONiin]
    C --> D[demo.html + FALLBACK]
    D --> E[Toimiva proto]
    E --> F[Testit]
    F --> G[GitHub Pages deploy]
    G --> H[Palaute]
    H --> A
```

**Älä:**
- Älä rakenna "täydellistä" arkkitehtuuria ennen kuin demo toimii
- Älä lisää ominaisuuksia joita ei ole tiketeissä
- Älä refaktoroi toimivaa koodia ilman testejä
- Älä ylisuunnittele — 4–5 epiciä, 12–20 tikettiä riittää MVP:lle

---

## 9. Bugit joita EI SAA toistaa

| # | Bugi | Korjaus |
|---|------|---------|
| 1 | `element.innerHTML +=` loopissa → duplikoituu | `.map().join('')` + kertaluontoinen assign |
| 2 | `setTimeout(() => fn(), N)` jää roikkumaan → crash | Tallenna timer-muuttujaan, clear resetissä, guard `if (!data) return` |
| 3 | `str.replace('</div>', ...)` korvaa vain ensimmäisen → rikkoo HTML:n | `str.lastIndexOf('</div>')` + `substring()` |
| 4 | `renderAll()` kutsutaan 2x → duplikaatit | Jokainen render-funktio korvaa sisällön, ei appendaa |
| 5 | GitHub Pages CDN-viive → vanha versio näkyy | Testaa `?v=N` parametrilla, odota 2–3 min |
| 6 | Peliloopissa `new` / GC-paine → nykiminen | Object pool, esialokoi taulukot |

---

## 10. Työkalut ja versiot (2026-08)

```
Node.js 22 + TypeScript 5.7 (ESM: "type": "module")
Vitest 3.1 (unit-testit)
Playwright 1.52 (E2E-testit)
GitHub Pages (hosting)
GitHub Actions (CI/CD)
```

---

*Tämä dokumentti elää projektin mukana. Päivitä tikettien valmiusastetta, lisää uusia epicejä kun speksi tarkentuu, ja pidä Response Protocol aina mielessä. Ensimmäinen versio ei ole täydellinen — se on riittävän hyvä palautteen keräämiseen. Sitten iteroidaan.*

☀️
