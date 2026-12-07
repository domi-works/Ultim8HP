# Publicering av Ultim8HP

Sajten ligger på **Misshostings webbhotell**, på samma ställe där WordPress för
`ultim8hp.domi-works.com` ligger i dag. **DNS ändras inte.**

Uppladdningen sköts av en Docker-container på Synology, på samma sätt som DOSS:

- Koden ligger i `/volume1/docker/Ultim8HP` på NAS:en och laddas upp dit för hand.
- I Container Manager finns projektet **ultim8hp** med containern **ultim8hp-publicera**.
- Containern är **ingen webbserver**. När den startar gör den tre saker och stänger sedan av sig själv:
  1. Den väljer ut de filer som ska vara på webben.
  2. Den kontrollerar att alla länkar och bilder finns, med exakt skiftläge.
  3. Den laddar upp nya och ändrade filer till Misshosting via FTPS.
- FTP-lösenordet finns i `.env` på NAS:en och aldrig i Git.

**Skillnad mot DOSS:** sajtens filer läses direkt från mappen. Efter ändrade sidor eller
bilder räcker det därför att **starta containern igen**, utan att bygga om något.
Bygg bara om (Stop → ta bort container och avbildning → Build) om något i mappen
`publicering/` har ändrats.

## Vad publiceras?

- Alla `*.html` utom `product.html` och `products.html`.
- `.htaccess`, `robots.txt` och `sitemap.xml`.
- Filer under `assets/` **som används** av sidorna, JS eller CSS. Oanvända utkast,
  som `u8hp-hero-v1..v3.png`, följer inte med.

Allt annat laddas aldrig upp: `publicering/`, `docker-compose.yml`, `.env`,
`tools/`, `README.md` och den här filen. Uppladdningen **tar inte bort** något på
servern. En fil som tagits bort ur sajten finns alltså kvar där tills du raderar
den i cPanels Filhanterare.

> Repot är publikt. Allt som committas syns för alla på GitHub.
> Committa aldrig `.env`, som redan står i `.gitignore`.

## Engångsförberedelser

### 1. Ta backup av WordPress
I cPanel hos Misshosting:
1. Öppna `wp-config.php` i **Filhanteraren** och anteckna värdet för `DB_NAME`.
2. Markera WordPress-filerna, välj **Compress → Zip**, ladda ner zip-filen och radera den sedan från servern.
3. I **phpMyAdmin**: välj databasen och sedan **Export → Quick → SQL**.
4. Spara båda filerna **utanför** `Repo`, till exempel i `C:\DomiWorks\Ultim8HP\WordPress-backup\`.

### 2. Ta reda på sajtens mapp och skapa ett FTP-konto
1. cPanel → **Domains** → `ultim8hp.domi-works.com`: notera **Document Root**.
2. cPanel → **FTP Accounts** → skapa ett konto med **Directory** satt till Document Root.
   Använd ett långt, slumpat lösenord.
3. Notera FTP-serverns namn under *Configure FTP Client*.

### 3. Lägg upp mappen på NAS:en
Kopiera **hela** `Repo`-mappen till `/volume1/docker/Ultim8HP`.
- Ta inte med `.git` eller `.claude`.
- Ta bort `.github/` om den finns kvar. Den hör till en tidigare GitHub-lösning som inte används.

### 4. Skapa `.env` på NAS:en
I `/volume1/docker/Ultim8HP`: kopiera `.env.example` till `.env` och fyll i
`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` och `FTP_SERVER_DIR`.
`FTP_SERVER_DIR` är `.` om FTP-kontot redan startar i sajtens mapp.
Låt `DRY_RUN=1` stå kvar tills vidare.

### 5. Skapa projektet i Container Manager
**Container Manager → Projekt → Skapa**:
- Projektnamn: `ultim8hp`
- Sökväg: `/volume1/docker/Ultim8HP`
- Källa: *Använd befintlig docker-compose.yml*
- Webbportal: ingen

Klicka **Klart**. Avbildningen byggs och containern körs en första gång.

### 6. Provkör
Öppna **Container → ultim8hp-publicera → Logg**. Med `DRY_RUN=1` ser du:
- vilka filer som valts ut
- att länkkontrollen är OK
- vilka filer som *skulle* laddas upp

Inget skickas ännu. Om inloggningen misslyckas, kontrollera `.env`. Om loggen klagar
på certifikatet, sätt `FTP_VERIFY_CERT=no`. Ändringar i `.env` gäller först när du gör
**Stop → Build** på projektet.

## Gå live

1. Sätt `DRY_RUN=0` i `.env` och gör **Build** på projektet igen, så att den nya `.env` läses in.
   Första uppladdningen tar några minuter, eftersom filmen är 27 MB.
2. Kontrollera loggen. Den ska sluta med `== Klart`.
3. Öppna https://ultim8hp.domi-works.com och ladda om med Ctrl+F5. Den nya sajten syns
   direkt: `index.html` går före WordPress `index.php`, och den nya `.htaccess` har ersatt WordPress-versionen.
4. Gå igenom kontrollistan nedan.
5. Ta bort WordPress-filerna i Filhanteraren, i sajtens mapp: `wp-admin/`, `wp-content/`,
   `wp-includes/`, `index.php`, `wp-*.php`, `xmlrpc.php`, `license.txt`, `readme.html` och `wp-config.php`.
   **Rör inte** `.well-known/`, som behövs för SSL-certifikatet. När allt fungerar kan
   WordPress-databasen tas bort under *MySQL Databases*.

## Publicera ändringar framåt

1. Ladda upp de ändrade filerna till `/volume1/docker/Ultim8HP`, precis som med DOSS.
2. Gå till **Container Manager → Container → ultim8hp-publicera → Starta**.
3. Titta i **Logg**. `== Klart` betyder att allt gick bra. `!! Publiceringen stoppades`
   betyder att en fil saknas, och loggen visar vilken.

Bara filer som är **nyare** än på servern laddas upp. Om du har ersatt en fil med en
som har äldre datum, till exempel en bild som exporterades tidigare, sätter du
`FORCE_ALL=1` i `.env`, gör Build och sätter sedan tillbaka värdet till `0`.

**Ny sida:** lägg till den i `sitemap.xml`. Den publiceras automatiskt.
**Sida som inte ska publiceras:** lägg till filnamnet i `SKIP_PAGES` i `publicering/publicera.sh` och bygg om.
**Ändrad CSS/JS:** besökare kan se den gamla versionen i upp till en timme, eftersom den cachas så länge.

## Kontroll efter publicering

- [ ] https://ultim8hp.domi-works.com visar nya startsidan med hänglås, utan varning.
- [ ] http://ultim8hp.domi-works.com skickas vidare till https.
- [ ] Alla menyval och undermenyn *Tech info* fungerar. Inga trasiga bilder.
- [ ] Reveal-filmen startar av sig själv på startsidan, även på mobil.
- [ ] Nedräkningen och texten efter lansering stämmer (`launchDate` i `assets/js/config.js`).
- [ ] **Klaviyo-formuläret** visas längst ner. Gör en testanmälan och kontrollera att den
      syns i Klaviyo. Domänen är densamma som förut, så det bör fungera direkt.
      Visas inget: Klaviyo → Sign-up forms → formulär `XW9uyE` → kontrollera att det är *Live*.
- [ ] *Shop Ultim8HP* leder till domi-works.com/collections/ultim8hp.
- [ ] En påhittad adress, t.ex. `/finns-inte`, visar 404-sidan med meny.
- [ ] Gamla adresser skickas till startsidan: `/dealer-login/`, `/sample-page/`,
      `/wp-admin/` och `/2026/09/11/hello-world/`.
- [ ] `/sitemap.xml` och `/robots.txt` öppnas.
- [ ] `/.env`, `/docker-compose.yml` och `/README.md` ger 404 eller *Forbidden*.
- [ ] Valfritt: lägg in sitemap.xml i Google Search Console.

## Testa urvalet på datorn

Kör i Git Bash i `Repo`. Skriptet laddar inte upp något utan `FTP_SERVER`:

```
SITE_DIR=. OUT_DIR=_site bash publicering/publicera.sh
```

Resultatet hamnar i `_site/`, som ignoreras av Git.
