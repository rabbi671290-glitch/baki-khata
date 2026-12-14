// নতুন ফিচারের ডেটা ও সহায়ক ফাংশন (পুরনো localStorage key অপরিবর্তিত)
const PRESET_KEY = 'baki_khata_preset_items_v1', SPLIT_KEY = 'baki_khata_split_records_v1', SEC_KEY = 'baki_khata_security_v1';
function readJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast(tr('সেভ করা যায়নি! ব্রাউজারের স্টোরেজ বন্ধ আছে')); } }
let presetItems = readJSON(PRESET_KEY, []), splitRecords = readJSON(SPLIT_KEY, []), security = readJSON(SEC_KEY, {});

const $ = id => document.getElementById(id);
const L = (bn, en) => lang === 'en' ? en : bn;
const toEn = s => String(s).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const attr = s => esc(s || '').replace(/"/g, '&quot;');

const plainMoney = fmtMoney;
fmtMoney = n => security.hidden ? '৳ ****' : plainMoney(n);
const maskText = s => security.hidden ? String(s).replace(/[\d০-৯.,]+\s*৳|৳\s*[\d০-৯.,]+/g, '৳ ****') : s;

function sheet(id, title, body) {
  let m = $(id);
  if (!m) { m = document.createElement('div'); m.id = id; document.body.appendChild(m); }
  m.className = 'bk-overlay';
  m.innerHTML = `<div class="bk-sheet bg-white dark:bg-slate-900"><div class="bk-row"><b>${title}</b><button type="button" class="bk-btn" onclick="closeSheet('${id}')">✕</button></div>${body}</div>`;
}
function closeSheet(id) {
  $(id).classList.add('hidden');
  if (id === 'bk-catalog' && !$('modal-tx').classList.contains('hidden') && $('tx-type').value === 'baki') renderCart();
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
