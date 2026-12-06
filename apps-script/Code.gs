/**
 * Заявки с сайта XP → Google Таблица + Telegram.
 *
 * Куда вставить: Google Таблица → Расширения → Apps Script → заменить всё в файле Code.gs этим текстом.
 * Настройки (Apps Script → Настройки проекта ⚙ → Свойства скрипта):
 *   TG_TOKEN — токен бота от @BotFather
 *   TG_CHAT  — id чата, куда слать заявки (узнать: функция findChatId ниже)
 * Публикация: Начать развертывание → Новое развертывание → Тип «Веб-приложение»,
 *   «Запуск от имени» — я, «У кого есть доступ» — все. Адрес …/exec вставить в config.js сайта.
 */

var SHEET_NAME = 'Заявки';
var HEAD = ['Время', 'Откуда', 'Язык', 'Имя', 'Контакт', 'Компания', 'Задачи', 'Сообщение', 'Страница'];

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false }); }
  if (d.website) return out_({ ok: true }); // скрытое поле-ловушка для ботов

  var clip = function (x, n) { return String(x == null ? '' : x).slice(0, n); };
  var safe = function (x) { return /^[=+\-@]/.test(x) ? "'" + x : x; }; // чтобы текст не стал формулой
  var intents = Array.isArray(d.intents) ? d.intents.join(', ') : '';
  var src = d.source === 'bubble' ? 'Окно «Есть задача?»' : 'Форма «Контакт»';
  var row = [new Date(), src, clip(d.lang, 5), clip(d.name, 200), clip(d.contact, 200), clip(d.company, 200),
             clip(intents, 300), clip(d.message, 4000), clip(d.page, 300)].map(function (x, i) { return i ? safe(x) : x; });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
    sh.appendRow(row);
  } finally { lock.releaseLock(); }

  var text = '✦ Новая заявка XP — ' + src + '\n\n' +
    (row[3] ? 'Имя: ' + row[3] + '\n' : '') +
    'Контакт: ' + row[4] + '\n' +
    (row[5] ? 'Компания: ' + row[5] + '\n' : '') +
    (row[6] ? 'Задачи: ' + row[6] + '\n' : '') +
    (row[7] ? '\n' + row[7] + '\n' : '') +
    '\n' + row[2].toUpperCase() + ' · ' + row[8];
  sendTelegram_(text);
  return out_({ ok: true });
}

function sendTelegram_(text) {
  var p = PropertiesService.getScriptProperties();
  var token = p.getProperty('TG_TOKEN'), chat = p.getProperty('TG_CHAT');
  if (!token || !chat) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post', muteHttpExceptions: true,
    payload: { chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: 'true' }
  });
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Узнать id чата: напишите боту любое сообщение (или добавьте его в группу и напишите там), затем запустите эту функцию и откройте «Журнал выполнения». */
function findChatId() {
  var token = PropertiesService.getScriptProperties().getProperty('TG_TOKEN');
  var r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates').getContentText());
  (r.result || []).forEach(function (u) {
    var m = u.message || u.channel_post || u.my_chat_member;
    if (m && m.chat) Logger.log(m.chat.id + '  ←  ' + (m.chat.title || m.chat.username || m.chat.first_name));
  });
}

/** Пробная заявка: запустите, чтобы проверить таблицу и Telegram до подключения сайта. */
function testSubmit() {
  doPost({ postData: { contents: JSON.stringify({ source: 'form', lang: 'ru', name: 'Тест', contact: '@test', message: 'Проверка связи', intents: ['Найти возможности'], page: 'test' }) } });
}
