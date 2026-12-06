// Куда уходят заявки с сайта (форма «Контакт» и окно «Есть задача?»).
// Вставьте между кавычками адрес веб-приложения Google Apps Script — он заканчивается на /exec.
window.XP_FORM_URL = 'https://script.google.com/macros/s/AKfycbyU7gg54gaDM1w5TDDZ00kH-wWUenPqMnV_5OBTzjNAKEv7VfJFG0GbXycmZcKhp58/exec';

window.xpSend = function (data) {
  if (!window.XP_FORM_URL) return Promise.reject(new Error('XP_FORM_URL is empty'));
  return fetch(window.XP_FORM_URL, { method: 'POST', body: JSON.stringify(data) })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (j) { if (!j || !j.ok) throw new Error('not ok'); return j; });
};
