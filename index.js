const http = require('http');
http.createServer((req,res)=>res.end('Micah Bot is running')).listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['Micah Bot', 'Chrome', '1.0'],
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    const phoneNumber = '254181283554'; // <-- YOUR BOT NUMBER, no +
   try {
     await new Promise(r => setTimeout(r, 5000));
     const code = await sock.requestPairingCode(phoneNumber);
      console.log('PAIRING CODE:', code);
    } catch (e) {
    console.log('Pairing failed',e.message);

      return;
    }
  }

  sock.ev.on('connection.update', (update) => {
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
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;

    // AUTO VIEW + AUTO LIKE ALL STATUSES ❤️
    if (m.key.remoteJid === 'status@broadcast') {
      await sock.readMessages([m.key]);
      await sock.sendMessage('status@broadcast', { react: { text: '❤️', key: m.key } });
      return;
    }

    const text = (m.message.conversation || m.message.extendedTextMessage?.text || '').toLowerCase().trim();

    // STICKER - send image with caption .sticker
    const caption = (m.message.imageMessage?.caption || m.message.extendedTextMessage?.text || '').toLowerCase().trim();
    if ((m.message.imageMessage || m.message.videoMessage) && caption === '.sticker') {
      const stream = await downloadContentFromMessage(m.message.imageMessage || m.message.videoMessage, 'image');
      let buffer = Buffer.from([]);
      for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
      await sock.sendMessage(from, { sticker: buffer });
      return;
    }

    const replies = {
      'hii': 'hii! Wassup ......kindaa little bit busy ....',
      'niaje': 'poa sana',
      'micahh': 'chilll 🫳 utazaa wakoo utamwitaa hivoo ....jamaniii??',
      'micah': 'chilll 🫳 utazaa wakoo utamwitaa hivoo ....jamaniii??',
      '143': '1433🥰😘',
      'niambiee': 'kuhusuu🫴🤣',
      'na kupenda': 'nakupendaa pia🥰',
      'nakupenda': 'nakupendaa pia🥰',
      'boiz': 'maradaa unaniambiajee??',
      'boizz': 'maradaa unaniambiajee??',
      'boizzzz': 'maradaa unaniambiajee??',
      'boys': 'maradaa unaniambiajee??',
      'boyz': 'maradaa unaniambiajee??',
      'nimekumiss': 'nimekumiss piaa 🙂',
      'nimekumiss tuh': 'nimekumiss piaa 🙂',
      'thanks': 'ur welcomee ....',
      'thank you': 'ur welcomee ....',
      'umekulaa?': 'ziii nakaa mwenye nimekula hadii🤌😂',
      'umekula': 'ziii nakaa mwenye nimekula hadii🤌😂',
      'umekulaa': 'ziii nakaa mwenye nimekula hadii🤌😂',
      'goodnyt': 'goodnyt🫂dozz poaa',
      'goodnight': 'goodnyt🫂dozz poaa',
      'good nyt': 'goodnyt🫂dozz poaa',
    };

    if (replies[text]) {
      await sock.sendMessage(from, { text: replies[text] });
    }
  });
}

startBot();
