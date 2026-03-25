import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { config } from './config';
import { handleCommand } from './commands';
import { startScheduler } from './scheduler';
import * as db from './db';

// Initialize DB
db.getDb();

// Set initial language from config if not in DB
if (!db.getSetting('language')) {
  db.setSetting('language', config.language);
}

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => {
  console.log('Scan the QR code below with WhatsApp:');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('✅ WhatsApp bot is ready!');

  const send = async (msg: string) => {
    if (!config.phoneNumber) {
      console.warn('PHONE_NUMBER not set in env. Cannot send message.');
      return;
    }
    const chatId = config.phoneNumber.includes('@c.us')
      ? config.phoneNumber
      : `${config.phoneNumber}@c.us`;
    await client.sendMessage(chatId, msg);
  };

  startScheduler(send);
});

client.on('message', async (message) => {
  const send = async (msg: string) => {
    await message.reply(msg);
  };

  await handleCommand(message.body, send);
});

client.on('auth_failure', (msg) => {
  console.error('Authentication failure:', msg);
});

client.on('disconnected', (reason) => {
  console.log('Client disconnected:', reason);
});

client.initialize();
