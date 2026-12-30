const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const qrcode = require('qrcode-terminal')

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')
    const sock = makeWASocket({ auth: state, printQRInTerminal: false })
    sock.ev.on('creds.update', saveCreds)
    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update
        if (qr) {
            console.log('SCAN THIS QR:')
            qrcode.generate(qr, { small: true })
        }
        if (connection === 'open') console.log('CONNECTED! Bot is online!')
    })
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return
        if (msg.key.remoteJid === 'status@broadcast') {
            console.log('NEW STATUS - viewing + liking it!')
            try {
                await sock.readMessages([{ remoteJid: 'status@broadcast', id: msg.key.id, participant: msg.key.participant }])
                await sock.sendMessage('status@broadcast', { react: { text: '❤️', key: msg.key } }, { statusJidList: [msg.key.participant] })
                console.log('Viewed + Liked!')
            } catch (e) { console.log('Status error:', e.message) }
            return
        }
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
        const from = msg.key.remoteJid
        console.log('Got message:', text, 'from', from)
        const lower = text.toLowerCase().trim()
        let reply = null

        if (lower.includes('hii') || lower.includes('hi') || lower.includes('hey') || lower.includes('hello') || lower.includes('wozaa') || lower.includes('yoh') || lower.includes('heyy') || lower.includes('wassup') || lower.includes('wats up') || lower.includes('yooh')) {
            reply = "hii! Wassup ......kindaa little bit busy ....but niambie ,,,,ukoo ajee😂"
        } else if (lower.includes('good morning') || lower.includes('morningg') || lower.includes('morning') || lower.includes('amkaaa')) {
            reply = "morningg ....maradaa ??😂😂"
        } else if (lower.includes('micahh') || lower.includes('micahhh')) {
            reply = "worry less we will name it ur son after me....wooow wat a sexy namee🤌"
        } else if (lower.includes('niaje')) {
            reply = "poa sana"
        } else if (lower.includes('uko ajee')) {
            reply = "niko poa labda wewe ,,,nimesota btw😂"
        } else if (lower.includes('uko wapii') || lower.includes('uko wapi')) {
            reply = "class if i may say so radaa tunaenda kutelezaa wapi?"
        } else if (lower.includes('143')) {
            reply = "1433🥰😘"
        } else if (lower.includes('niambiee') || lower.includes('niambie')) {
            reply = "kuhusuu🫴🤣"
        }

        if (reply) {
            await sock.sendMessage(from, { text: reply })
        }
    })
}
start()