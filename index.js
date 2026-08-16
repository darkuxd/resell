/**
 * Discord Ticket Bot – Pagrindinis paleidimo failas
 *
 * Inicializuoja Discord klientą, dinamiškai užkrauna komandas ir eventus,
 * ir prisijungia prie Discord API.
 */

require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');

// ─── Klientas su reikiamais intents ───
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,           // Serverio informacija
    GatewayIntentBits.GuildMessages,     // Žinučių sekimas (transkriptams)
    GatewayIntentBits.MessageContent,    // Žinučių turinys (transkriptams)
    GatewayIntentBits.GuildMembers,      // Narių informacija
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
  ],
});

// ─── Komandų kolekcija ───
client.commands = new Collection();

// ─── Dinaminis komandų užkrovimas ───
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      console.log(`[KOMANDA] Užkrauta: /${command.data.name}`);
    } else {
      console.warn(`[ĮSPĖJIMAS] Komandoje ${file} trūksta "data" arba "execute" savybės.`);
    }
  }
}

// ─── Dinaminis eventų užkrovimas ───
const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }
    console.log(`[EVENTAS] Užkrautas: ${event.name} (${event.once ? 'once' : 'on'})`);
  }
}

// ─── Sukuriame transcripts aplanką jei neegzistuoja ───
const transcriptsDir = path.join(__dirname, 'transcripts');
if (!fs.existsSync(transcriptsDir)) {
  fs.mkdirSync(transcriptsDir, { recursive: true });
  console.log('[SISTEMA] Sukurtas transcripts/ aplankas');
}

// ─── Globalus klaidų apdorojimas ───
process.on('unhandledRejection', (error) => {
  console.error('[KLAIDA] Neapdorota klaida:', error);
});

process.on('uncaughtException', (error) => {
  console.error('[KLAIDA] Nenumatyta klaida:', error);
});

// ─── Prisijungimas ───
client.login(process.env.DISCORD_TOKEN)
  .then(() => console.log('[SISTEMA] Jungiamasi prie Discord...'))
  .catch((error) => {
    console.error('[KLAIDA] Nepavyko prisijungti:', error.message);
    console.error('Patikrinkite, ar DISCORD_TOKEN .env faile yra teisingas.');
    process.exit(1);
  });

// ─── Render Web Service palaikymas (kad nestrigtų Deploy) ───
const http = require('http');
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Discord botas veikia!');
}).listen(port);
console.log(`[SISTEMA] Netikras web serveris paleistas ant port'o ${port} (Render palaikymui)`);
