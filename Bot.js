const http = require('http');
const mineflayer = require('mineflayer');

const BOT_CONFIG = {
  host: 'infinityh.minekeep.gg',
  port: 25565,
  username: 'npc',
  version: '1.21.11',
  auth: 'offline'
};

let bot;
let antiAfkInterval;

function createBot() {
  console.log(`Подключаю бота ${BOT_CONFIG.username} (v${BOT_CONFIG.version}) к ${BOT_CONFIG.host}...`);
  bot = mineflayer.createBot(BOT_CONFIG);

  bot.on('login', () => {
    console.log(`Бот ${BOT_CONFIG.username} успешно зашёл на сервер!`);
  });

  bot.on('resourcePack', () => {
    bot.acceptResourcePack();
  });

  bot.on('spawn', () => {
    console.log('Бот заспавнился в мире.');

    if (antiAfkInterval) clearInterval(antiAfkInterval);

    antiAfkInterval = setInterval(() => {
      if (bot.entity) {
        bot.setControlState('jump', true);
        setTimeout(() => bot.setControlState('jump', false), 300);
      }
    }, 30000);
  });

  bot.on('chat', (username, message) => {
    if (username === bot.username) return;
    console.log(`[Чат] <${username}> ${message}`);
  });

  bot.on('kicked', (reason) => {
    console.log('Бота кикнули с сервера:', reason);
  });

  bot.on('error', (err) => {
    console.log('Ошибка подключения:', err.message);
  });

  bot.on('end', () => {
    if (antiAfkInterval) clearInterval(antiAfkInterval);
    console.log('Соединение разорвано. Переподключение через 15 сек...');
    setTimeout(createBot, 15000);
  });
}

createBot();

const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(`Бот ${BOT_CONFIG.username} (Minecraft ${BOT_CONFIG.version}) активен!`);
}).listen(port, () => {
  console.log(`HTTP-сервер для Render запущен на порту ${port}`);
});
