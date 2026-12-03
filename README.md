# Ultim8HP

Fristående webbplats för Ultim8HP i ren HTML, CSS och JavaScript. Den ersätter WordPress-sajten och har inget byggsteg och ingen databas.

## Sidor

| Fil | Innehåll |
|---|---|
| `index.html` | Startsida: hero-bild, nedräkning, tre nyckeltal, länkar vidare |
| `products.html` | Produkttabell med filter. Varje rad leder till produktsidan |
| `product.html?id=…` | En mall för alla produktsidor, fylls från `products.js` |
| `working-principle.html` | Hur tvådelsdesignen fungerar, med en jämförelse mot endelad |
| `variants.html` | Växellådor, bellhousing-interfaces och momentomvandlare |

## Var ändrar jag vad?

- **Produkter och omvandlare:** `assets/js/products.js`. Lägg till ett objekt så dyker produkten upp i tabellen, på variantsidan och får en egen sida.
- **Lanseringstid, Klaviyo, sociala länkar:** `assets/js/config.js`.
- **Meny, sidhuvud, sidfot:** `assets/js/site.js` (finns på ett ställe och gäller alla sidor).
- **Utseende:** `assets/css/style.css`. Färger och typsnitt ligger överst under `:root`.
- **Nyhetsbrevsformuläret** kommer från Klaviyo (konto `UAYrMW`, formulär `XW9uyE`). Text och utseende ändras i Klaviyo.

## Kvar att göra före publicering

- [ ] Byt platshållarbilderna `assets/img/u8core.svg` och `interface.svg` mot riktiga produktfoton (PNG/WebP med transparent bakgrund fungerar bäst) och uppdatera `image` i `products.js`.
- [ ] Fyll i alla `TODO` i `products.js`: riktiga interfaces, specifikationer och de 12 verifierade omvandlarna.
- [ ] Bekräfta lanseringstiden i `config.js` (uppskattad från den gamla sajten).
- [ ] Lägg in DomiWorks-loggan i sidhuvudet om ni vill ha den (i `renderHeader` i `site.js`).
- [ ] Lägg till domänen i Klaviyo om formuläret inte visas på den nya adressen.

## Förhandsgranska lokalt

```powershell
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
```

Öppna sedan http://localhost:8080.

## Publicera

Ladda upp hela mappen (utom `tools/` och `.claude/`) till valfritt webbhotell eller till en statisk tjänst som Netlify, Cloudflare Pages eller GitHub Pages.
