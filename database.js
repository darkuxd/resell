/**
 * Discord Ticket Bot – Duomenų bazės modulis
 *
 * Naudoja paprastą JSON failą bilietų duomenims saugoti (kad nereikėtų papildomų programų diegimo).
 */

const fs = require('node:fs');
const path = require('node:path');

const dbPath = path.join(__dirname, 'tickets.json');

// Inicializuojame JSON failą, jei jo nėra
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({ 
    ticketCounter: 0, 
    tickets: [],
    shipmentCounter: 0,
    shipments: []
  }, null, 2));
}

function readDB() {
  const data = fs.readFileSync(dbPath, 'utf8');
  const db = JSON.parse(data);
  // Užtikriname, kad nauji laukai egzistuoja senose DB versijose
  if (!db.shipmentCounter) db.shipmentCounter = 0;
  if (!db.shipments) db.shipments = [];
  return db;
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// ═══════════════════════════════════════════
//  Bilietų skaitliukas
// ═══════════════════════════════════════════

function getNextTicketNumber() {
  const db = readDB();
  db.ticketCounter += 1;
  writeDB(db);
  return db.ticketCounter;
}

// ═══════════════════════════════════════════
//  Bilietų CRUD operacijos
// ═══════════════════════════════════════════

function createTicket(ticketData) {
  const db = readDB();
  db.tickets.push({
    ...ticketData,
    status: 'open',
    claimedBy: null,
    claimedByUsername: null,
    createdAt: new Date().toISOString(),
    closedAt: null
  });
  writeDB(db);
  return true;
}

function getTicketByChannelId(channelId) {
  const db = readDB();
  return db.tickets.find(t => t.channelId === channelId);
}

function getTicketByNumber(ticketNumber) {
  const db = readDB();
  return db.tickets.find(t => t.ticketNumber === ticketNumber);
}

function getOpenTicketsByUserId(userId) {
  const db = readDB();
  return db.tickets.filter(t => t.userId === userId && t.status === 'open');
}

function closeTicket(channelId) {
  const db = readDB();
  const index = db.tickets.findIndex(t => t.channelId === channelId);
  if (index !== -1) {
    db.tickets[index].status = 'closed';
    db.tickets[index].closedAt = new Date().toISOString();
    writeDB(db);
  }
}

function claimTicket(channelId, staffId, staffUsername) {
  const db = readDB();
  const index = db.tickets.findIndex(t => t.channelId === channelId);
  if (index !== -1) {
    db.tickets[index].claimedBy = staffId;
    db.tickets[index].claimedByUsername = staffUsername;
    writeDB(db);
  }
}

function getTicketStats() {
  const db = readDB();
  const total = db.tickets.length;
  const open = db.tickets.filter(t => t.status === 'open').length;
  const closed = db.tickets.filter(t => t.status === 'closed').length;
  return { totalTickets: total, openTickets: open, closedTickets: closed };
}

// ═══════════════════════════════════════════
//  Siuntų (Shipments) operacijos
// ═══════════════════════════════════════════

function createShipment(userId, username, details) {
  const db = readDB();
  db.shipmentCounter += 1;
  const shipmentId = `S-${String(db.shipmentCounter).padStart(3, '0')}`;
  
  db.shipments.push({
    id: shipmentId,
    userId,
    username,
    ...details,
    status: 'pending', // pending, packed, shipped
    trackingCode: null,
    createdAt: new Date().toISOString()
  });
  
  writeDB(db);
  return shipmentId;
}

function getShipmentById(shipmentId) {
  const db = readDB();
  return db.shipments.find(s => s.id === shipmentId);
}

function updateShipmentStatus(shipmentId, status, trackingCode = null) {
  const db = readDB();
  const index = db.shipments.findIndex(s => s.id === shipmentId);
  if (index !== -1) {
    db.shipments[index].status = status;
    if (trackingCode) {
      db.shipments[index].trackingCode = trackingCode;
    }
    writeDB(db);
    return db.shipments[index];
  }
  return null;
}

module.exports = {
  getNextTicketNumber,
  createTicket,
  getTicketByChannelId,
  getTicketByNumber,
  getOpenTicketsByUserId,
  closeTicket,
  claimTicket,
  getTicketStats,
  createShipment,
  getShipmentById,
  updateShipmentStatus
};
