# 🎫 Discord Ticket Bot

Pilnai veikianti bilietų (ticket) sistema su transkriptų generavimu, pastatyta ant `discord.js v14`.

## ✨ Funkcijos

- 📩 **Bilietų panel** – embed su dropdown meniu (kategorijos: Pagalba, Mokėjimai, Skundas)
- 🔒 **Privatūs kanalai** – bilietai kuriami kaip privatūs tekstiniai kanalai su teisingomis teisėmis
- 🙋 **Claim sistema** – personalas gali priskirti bilietą sau
- ✅ **Uždarymo patvirtinimas** – patvirtinti/atšaukti mygtukai prieš uždarant
- 📄 **HTML transkriptai** – gražiai suformatuoti, panašūs į Discord dizainą
- 📬 **DM pranešimai** – transkriptas siunčiamas bilieto atidarytojui
- 🗃️ **SQLite duomenų bazė** – bilietų sekimas ir skaitliukas

## 📋 Reikalavimai

- Node.js **18.0+**
- Discord bot token ([Developer Portal](https://discord.com/developers/applications))
- Bot turi turėti šiuos **intents**: `Server Members Intent`, `Message Content Intent`

## 🚀 Diegimas

### 1. Klonuokite projektą

```bash
cd discord-ticket-bot
```

### 2. Įdiekite priklausomybes

```bash
npm install
```

### 3. Sukonfigūruokite

1. Nukopijuokite `.env.example` į `.env` ir užpildykite:

```bash
cp .env.example .env
```

```env
DISCORD_TOKEN=jūsų_bot_token
CLIENT_ID=jūsų_bot_application_id
GUILD_ID=jūsų_serverio_id
```

2. Redaguokite `config.json`:
   - `staffRoleId` – personalo/staff rolės ID
   - `ticketCategoryId` – kategorijos ID, po kuria bus kuriami bilietų kanalai
   - `logChannelId` – kanalo ID, kur bus siunčiami transkriptai

> **Kaip gauti ID?** Discord nustatymuose įjunkite "Developer Mode", tada dešiniu pelės klavišu → "Copy ID".

### 4. Užregistruokite slash komandas

```bash
npm run deploy
```

### 5. Paleiskite botą

```bash
npm start
```

## 📖 Naudojimas

1. Kanale, kur norite bilieto panelę, parašykite: `/ticket-panel`
2. Vartotojai pasirenka kategoriją iš dropdown meniu
3. Sukuriamas privatus kanalas, matomas tik vartotojui ir personalui
4. Personalas gali paspausti **Claim** mygtuką, kad prisiskirtų bilietą
5. Bilieto savininkas arba personalas gali paspausti **Uždaryti** mygtuką
6. Po patvirtinimo sugeneruojamas HTML transkriptas:
   - Siunčiamas į log kanalą
   - Siunčiamas DM bilieto atidarytojui
   - Išsaugomas `transcripts/` aplanke

## 📁 Projekto struktūra

```
discord-ticket-bot/
├── index.js              # Pagrindinis boto failas
├── database.js           # SQLite operacijos
├── deploy-commands.js    # Slash komandų registravimas
├── config.json           # Konfigūracija
├── commands/
│   └── ticket-panel.js   # /ticket-panel komanda
├── events/
│   ├── ready.js          # Bot ready
│   └── interactionCreate.js  # Interakcijų router
├── handlers/
│   ├── buttonHandler.js  # Mygtukų logika
│   └── menuHandler.js    # Dropdown meniu logika
├── utils/
│   ├── ticketManager.js  # Bilietų kūrimas/uždarymas
│   └── transcriptGenerator.js  # Transkriptų generavimas
└── transcripts/          # Lokalūs transkriptai
```

## 🔧 Konfigūravimas

Redaguokite `config.json` norėdami keisti:
- **Kategorijas** – pridėkite/pašalinkite bilietų kategorijas `ticketCategories` masyve
- **Spalvas** – `embedColor` nustato visų embed'ų spalvą
- **Tekstus** – `panelTitle`, `panelDescription` ir kiti tekstų šablonai

## ⚠️ Bot teisės (Permissions)

Bot turi turėti šias teises serveryje:
- `Manage Channels` – kanalų kūrimui/trynimui
- `Send Messages` – žinučių siuntimui
- `Embed Links` – embed'ų siuntimui
- `Attach Files` – transkriptų siuntimui
- `Read Message History` – transkriptų generavimui
- `Manage Roles` – kanalo teisių valdymui

**OAuth2 URL Generator** nustatymuose pasirinkite `bot` ir `applications.commands` scopes.
