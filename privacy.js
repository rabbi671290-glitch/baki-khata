// টাকা লুকানো, PIN লক, ব্যাকআপ/রিস্টোর
$('lang-btn').insertAdjacentHTML('beforebegin', '<button id="bk-eye" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer" aria-label="টাকা লুকান বা দেখান"></button>');
function paintEye() {
  $('bk-eye').innerHTML = `<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>${security.hidden ? '<path d="M3 3l18 18"/>' : ''}</svg>`;
  $('budget-input').type = security.hidden ? 'password' : 'number';
}
$('bk-eye').onclick = () => { security.hidden = !security.hidden; writeJSON(SEC_KEY, security); paintEye(); renderAll(); renderExpenses(); };
paintEye();

// সাধারণ স্ক্রিন লক; এটি ডেটা এনক্রিপ্ট করে না
const hashPin = p => {
  let h = 2166136261;
  for (const c of 'baki' + security.salt + p) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
};
if (security.pin) {
  document.body.insertAdjacentHTML('beforeend', `<div id="bk-lock"><b>🔒 ${L('PIN দিন', 'Enter PIN')}</b><input id="bk-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="PIN"><small id="bk-lock-msg"></small></div>`);
  $('bk-pin').oninput = e => {
    const v = toEn(e.target.value);
    if (v.length < 4) return;
    if (hashPin(v) === security.pin) { $('bk-lock').remove(); document.documentElement.classList.remove('bk-locked'); }
    else { e.target.value = ''; $('bk-lock-msg').textContent = L('ভুল PIN', 'Wrong PIN'); }
  };
  $('bk-pin').focus();
} else document.documentElement.classList.remove('bk-locked');

function openSettings() {
  const on = !!security.pin, box = (id, ph) => `<input id="${id}" class="bk-in" type="password" inputmode="numeric" maxlength="4" placeholder="${ph}">`;
  sheet('bk-set', L('সেটিংস', 'Settings'), `<b>${L('৪ ডিজিটের PIN লক', '4-digit PIN lock')}: ${on ? L('চালু', 'On') : L('বন্ধ', 'Off')}</b>
    ${on ? box('pin-a', L('বর্তমান PIN', 'Current PIN')) : box('pin-a', L('নতুন PIN', 'New PIN')) + box('pin-b', L('আবার লিখুন', 'Repeat PIN'))}
    <button class="bk-btn bk-red" onclick="togglePin()">${on ? L('PIN সরান', 'Remove PIN') : L('PIN চালু করুন', 'Set PIN')}</button>
    <b>${L('ডেটা ব্যাকআপ', 'Backup')}</b>
    <button class="bk-btn" onclick="backupData()">⬇ ${L('ব্যাকআপ ডাউনলোড', 'Download backup')}</button>
    <label class="bk-btn">⬆ ${L('ব্যাকআপ রিস্টোর', 'Restore backup')}<input type="file" accept=".json,application/json" hidden onchange="restoreData(this.files[0])"></label>`);
}
function togglePin() {
  const a = toEn($('pin-a').value);
  if (security.pin) {
    if (hashPin(a) !== security.pin) return toast(L('ভুল PIN', 'Wrong PIN'));
    delete security.pin;
  } else {
    if (!/^\d{4}$/.test(a) || a !== toEn($('pin-b').value)) return toast(L('দুই ঘরে একই ৪ সংখ্যা দিন', 'Enter the same 4 digits twice'));
    security.salt = String(Date.now()); security.pin = hashPin(a);
  }
  writeJSON(SEC_KEY, security); openSettings();
}
const isOurs = k => /^(amar_bakir_khata_|baki_khata_)/.test(k) && k !== SEC_KEY;
function backupData() {
  const data = {};
  Object.keys(localStorage).filter(isOurs).forEach(k => data[k] = localStorage.getItem(k));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = `baki-khata-backup-${todayISO()}.json`; a.click();
}
async function restoreData(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text()), keys = Object.keys(data).filter(isOurs);
    if (!keys.includes(SHOPS_KEY)) throw 0;
    if (!confirm(L('এখনকার ডেটা বদলে ব্যাকআপের ডেটা বসবে। চালিয়ে যাবেন?', 'Replace current data with the backup?'))) return;
    keys.forEach(k => localStorage.setItem(k, data[k]));
    location.reload();
  } catch (e) { toast(L('ফাইলটি সঠিক ব্যাকআপ নয়', 'Not a valid backup file')); }
}
