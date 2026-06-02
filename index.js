const {
Client,
GatewayIntentBits,
ChannelType,
PermissionsBitField
} = require("discord.js");

const fs = require("fs");

// ===============================
// CLIENT
// ===============================

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.MessageContent
]
});

// ===============================
// ROLE IDS
// ===============================

const OWNER_ROLE ="1458116518167445549";
const FINANCE_ROLE = "1464972055459008689";
const BANK_ROLE = "1464972413363032165";

// ===============================
// DATABASE
// ===============================

let db = { users: {} };

if (fs.existsSync("./database.json")) {
db = JSON.parse(fs.readFileSync("./database.json"));
}

function saveDB() {
fs.writeFileSync("./database.json", JSON.stringify(db, null, 2));
}

// ===============================
// ACCESS CHECK
// ===============================

function hasAccess(member) {
return (
member.roles.cache.has(OWNER_ROLE) ||
member.roles.cache.has(FINANCE_ROLE) ||
member.roles.cache.has(BANK_ROLE)
);
}

// ===============================
// READY EVENT
// ===============================

client.once("clientReady", () => {
console.log("🔥 Bot Ready: ${client.user.tag}");
});

// ===============================
// AUTO TRANSFER
// ===============================

setInterval(() => {
const now = Date.now();

for (let id in db.users) {
let user = db.users[id];

if (user.holdingData) {
  user.holdingData = user.holdingData.filter(item => {
    if (now >= item.time) {
      user.bank += item.amount;
      user.holding -= item.amount;
      return false;
    }
    return true;
  });
}

}

saveDB();
}, 60000);

// ===============================
// MESSAGE COMMANDS
// ===============================

client.on("messageCreate", async (message) => {

if (message.author.bot) return;

// PING
if (message.content === "!ping") {
return message.reply("🏓 Pong!");
}

// BALANCE
if (message.content === "!balance") {

const user = message.author;

if (!db.users[user.id]) {
  db.users[user.id] = {
    bank: 0,
    holding: 0,
    holdingData: []
  };
}

return message.reply(
  `🏦 Bank: ${db.users[user.id].bank} BIGPAY\n⏳ Holding: ${db.users[user.id].holding} BIGPAY`
);

}
});

// ===============================
// ERROR HANDLER
// ===============================

process.on("uncaughtException", err => {
console.log("ERROR:", err);
});

// ===============================
// LOGIN
// ===============================

client.login(process.env.TOKEN);
