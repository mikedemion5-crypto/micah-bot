const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: 'silent' }),
    browser: ['Micah Bot', 'Chrome', '1.0.0']
  });

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      const code = await sock.requestPairingCode("254181283554");
      console.log("PAIRING CODE:", code);
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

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

    if (m.key.remoteJid === 'status@broadcast') {
      await sock.readMessages([m.key]);
      return;
    }

    const text = (m.message.conversation || m.message.extendedTextMessage?.text || '').toLowerCase().trim();
    const from = m.key.remoteJid;
    console.log('Message:', text);

    const replies = {
      'hii': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'hi': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'hey': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'hello': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'wozaa': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'yoh': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'heyy': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'hiii': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'wassup': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'wats up': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'yooh': 'hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂',
      'good morning': 'morningg ....maradaa ??😂😂',
      'morningg': 'morningg ....maradaa ??😂😂',
      'amkaaa': 'morningg ....maradaa ??😂😂',
      'micahh': 'worry less we will name it ur son after me....wooow wat a sexy namee🤌',
      'micahhh': 'worry less we will name it ur son after me....wooow wat a sexy namee🤌',
      'niaje': 'poa sana',
      'uko ajee': 'niko poa labda wewe ,,,nimesota btw😂',
      'uko wapii': 'class if i may say so radaa tunaenda kutelezaa wapi?',
      '143': '1433🥰😘nigger',
      '143🥰🥰': '1433🥰😘nigger',
      'niambiee': 'kuhusuu🫴🤣',
      '.ping': 'Pong! Micah Bot is alive!',
      '.hi': 'Hello! I am Micah Bot, your personal assistant is online!'
    };

    if (replies[text]) {
      await sock.sendMessage(from, { text: replies[text] });
    }
  });
}

startBot();
