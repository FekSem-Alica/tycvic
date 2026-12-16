# TyCvič — Tvoj pestrý pohyb

Bezplatná osobná offline-first webová aplikácia (PWA) na pestrý pohyb doma aj vo fitku (sesterský projekt k **TyČítaj** z rodiny *TyVymysli*). Žiadne externé npm závislosti — čistý Node.js + vanilla HTML/CSS/JS.

## Nasadenie na `https://tycvic.tyvymysli.eu`

### Variant A: Docker vedľa TyČítaj (odporúčané — vrátane Google prihlásenia a Drive zálohy)
Nastavené presne v rovnakom štýle ako `TyČítaj` (len na porte **`3456`**, aby nekolidovalo s portom `3000`):

```bash
git clone https://github.com/FekSem-Alica/tycvic.git
cd tycvic
cp .env.example .env
# V .env doplň APP_BASE_URL=https://tycvic.tyvymysli.eu a voliteľne GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
docker compose up -d --build
```

- Healthcheck endpoint: `GET /health` → `{"ok":true,"app":"tycvic"}`
- Reverse proxy / Cloudflare Tunnel nasmeruj z **`tycvic.tyvymysli.eu`** na `http://localhost:3456` (alebo `http://tycvic:3456`).
- V Google Cloud Console pridaj Authorized Redirect URI:
  `https://tycvic.tyvymysli.eu/auth/google/callback`

### Variant B: Len statický web (Cloudflare CNAME → GitHub Pages, bez Google OAuth servera)
- V Cloudflare pre doménu `tyvymysli.eu` pridaj DNS záznam:
  - **Typ:** `CNAME`
  - **Name:** `tycvic`
  - **Target:** `feksem-alica.github.io`
- V nastaveniach GitHub Pages repozitára nastav Custom domain na `tycvic.tyvymysli.eu`.

## Lokálny vývoj a build
```bash
npm start      # Spustí server na http://localhost:3456
npm run build  # Overí syntax JS súborov a vygeneruje statický PWA build do docs/
```
