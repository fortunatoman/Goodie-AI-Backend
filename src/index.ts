import TelegramBot, { Message } from "node-telegram-bot-api";
const BOT_TOKEN = "7714631418:AAFbQf35_xxU0aqXjOOq2o3ePau1kzS5sdw";

const bot = new TelegramBot(BOT_TOKEN, {
  polling: true
});

console.log(`🤖 BOT is started 🤖`);
bot.onText(/\/start/, (msg: Message) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `Welcome!👍`);
});

bot.on('channel_post', (msg: Message) => {
  const channelId = msg.chat.id;
  const text = msg.text;
  const messageId = msg.message_id;

  console.log(`
      ================================================\n
      Received channel post from ${channelId}:
      Message ID: ${messageId}
      Content: ${text}\n
      ================================================\n`);

  if (text) {
    console.log('⬆️Channel message content:', text);
  } else if (msg.photo) {
    console.log('⬇️Photo received in channel');
    if (msg.caption) {
      console.log('↘️Photo caption:', msg.caption);
    }
  } else if (msg.video) {
    console.log('⬇️Video received in channel');
    if (msg.caption) {
      console.log('↙️Video caption:', msg.caption);
    }
  } else if (msg.document) {
    console.log('⬅️Document received in channel', msg);
    if (msg.caption) {
      console.log('❤️Document caption:', msg.caption);
    }
  }
});