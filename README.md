# Glow

Rytmipeli lasimaalauksessa. Valonsäde kiertää ikkunaruusua. Napauta, kun se osuu värilliseen ruutuun: ruutu syttyy ja jää soimaan. Kun koko ikkuna hehkuu, olet rakentanut kappaleen.

**Pelaa:** https://samppafin.github.io/glow/

## Näin pelaat

1. Kuuntele yksi kierros. Hiljaiset vihjeäänet kertovat, milloin ruudut tulevat.
2. Napauta mihin tahansa tai paina välilyöntiä, kun säde on ruudun kohdalla.
3. Ikkunassa on kolme kehää: basso, sävelmä ja kellot. Seuraava aukeaa, kun edellinen palaa kokonaan.

| Osuma | Ajoitus | Pisteet | Valo |
|---|---|---|---|
| Täsmälleen | enintään 55 ms | 100 | +7 |
| Hyvä | enintään 120 ms | 60 | +4 |
| Huti | muuten | 0 | −12 |
| Ohi mennyt ruutu | ei napautusta | 0 | −4 |

Jokainen peräkkäinen osuma kasvattaa kerrointa 0,1:llä, enintään viiteen. Keskellä oleva aurinko näyttää valon määrän. Jos se sammuu, ikkuna alkaa alusta.

**Rento peli** antaa enemmän aikaa, eikä valo lopu.

Ikkunoita on neljä: Vesica piscis, Elämän siemen, Elämän kukka ja Metatronin kuutio. Seuraava avautuu, kun edellinen hehkuu. Ennätykset jäävät omaan selaimeesi.

## Kehitys

```
npm ci
npm run build      # src/ → public/js
npm start          # http://localhost:4444
npm test           # säännöt ja kappaleet
npm run test:e2e   # selain pelaa pelin läpi
npm run deploy     # public/ → gh-pages
```

Musiikki syntyy selaimessa Web Audiolla, äänitiedostoja ei ole. Sama kello ajoittaa äänet, liikuttaa sädettä ja ratkaisee osumat, ja se ottaa huomioon kaiuttimen viiveen, jos selain kertoo sen.

---

*In English: a rhythm game in a stained-glass window. Tap when the beam of light meets a coloured pane, and the pane joins the music. The game itself has an English version.*
