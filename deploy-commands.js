/**
 * Discord Ticket Bot – Slash komandų registravimo skriptas
 *
 * Paleidžiamas atskirai: npm run deploy
 * Registruoja visas slash komandas iš commands/ aplanko į nurodytą serveri (guild).
 */

require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');

// ─── Tikriname ar visi reikiami kintamieji nustatyti ───
const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error('[KLAIDA] Trūksta aplinkos kintamųjų .env faile!');
  console.error('Reikalingi: DISCORD_TOKEN, CLIENT_ID, GUILD_ID');
  process.exit(1);
}

// ─── Surenkame visas komandas ───
const commands = [];
const commandsPath = path.join(__dirname, 'commands');

if (!fs.existsSync(commandsPath)) {
  console.error('[KLAIDA] Nerastas commands/ aplankas!');
  process.exit(1);
}

const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if ('data' in command) {
    commands.push(command.data.toJSON());
    console.log(`[DEPLOY] Rasta komanda: /${command.data.name}`);
  } else {
    console.warn(`[ĮSPĖJIMAS] ${file} neturi "data" savybės, praleidžiama.`);
  }
}

// ─── Registruojame komandas per REST API ───
const rest = new REST().setToken(DISCORD_TOKEN);

(async () => {
  try {
    console.log(`\n[DEPLOY] Registruojama ${commands.length} slash komanda(-os)...`);

    const data = await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands },
    );

    console.log(`[DEPLOY] ✅ Sėkmingai užregistruota ${data.length} komanda(-os)!\n`);
  } catch (error) {
    console.error('[KLAIDA] Nepavyko užregistruoti komandų:', error);
    process.exit(1);
  }
})();
