require('http').createServer((req,res)=>res.end('Bot is running')).listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['Micah Bot', 'Chrome', '1.0']
  });
  if (!sock.authState.creds.registered) {
  setTimeout(async () => {
    const code = await sock.requestPairingCode("254181283554");
    console.log("PAIRING CODE:", code);
  }, 3000);
}
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Connection closed, reconnecting:', shouldReconnect);
      if (shouldReconnect) startBot();
    } else if (connection === 'open') {
      console.log('Micah Bot is ONLINE!');
    }
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    console.log('Message:', text);
    if (text.toLowerCase() === '.ping') {
      await sock.sendMessage(from, { text: 'Pong! Micah Bot is alive!' });
    }
    if (text.toLowerCase() === '.hi' || text.toLowerCase() === 'hi') {
      await sock.sendMessage(from, { text: 'Hello! I am Micah Bot. Type .ping to test me.' });
    }
  });
}
startBot();
