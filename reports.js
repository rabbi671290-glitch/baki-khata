// অ্যাডভান্স, পুরনো বাকি, রিপোর্ট, মেসেজ কপি, প্রিন্ট
const baseStats = getShopStats;
getShopStats = shop => {
  const s = baseStats(shop);
  s.due = +s.due.toFixed(2); s.advance = Math.max(0, -s.due);
  return s;
};

function oldestDue() {
  let best = null;
  shops.forEach(shop => {
    let paid = getShopStats(shop).paid; // পরিশোধ আগে সবচেয়ে পুরনো বাকি থেকে কাটে
    const first = (shop.transactions || []).filter(t => t.type === 'baki').sort((a, b) => String(a.date).localeCompare(String(b.date))).find(t => (paid -= +t.amount) < -0.005);
    if (first && (!best || first.date < best.date)) best = { shop, date: first.date };
  });
  return best;
}

const dash = document.querySelector('main > section');
dash.insertAdjacentHTML('beforeend', '<p id="bk-adv-total" class="bk-advline"></p>');
dash.insertAdjacentHTML('afterend', '<div id="bk-tools" class="bk-row"></div><div id="bk-alert"></div>');
$('detail-tx-list').parentElement.insertAdjacentHTML('beforebegin', '<div id="bk-actions" class="bk-row"></div>');

const baseAll = renderAll;
renderAll = function () {
  baseAll();
  const stats = shops.map(getShopStats), adv = stats.reduce((a, s) => a + s.advance, 0);
  $('dash-net-debt').textContent = fmtMoney(stats.reduce((a, s) => a + Math.max(0, s.due), 0));
  $('bk-adv-total').textContent = adv ? `${L('মোট অ্যাডভান্স জমা', 'Total advance')}: ${fmtMoney(adv)}` : '';
  $('bk-tools').innerHTML = `<button class="bk-btn" onclick="openCatalog()">🏷️ ${L('আইটেম ও দাম', 'Items')}</button><button class="bk-btn" onclick="openReport()">📊 ${L('রিপোর্ট', 'Report')}</button><button class="bk-btn" onclick="openSettings()">⚙️ ${L('সেটিংস', 'Settings')}</button>`;
  const o = oldestDue();
  $('bk-alert').innerHTML = o ? `<button class="bk-alert" onclick="openDetailModal('${o.shop.id}')">⏰ ${L('সবচেয়ে পুরনো বাকি', 'Oldest unpaid')}: <b>${esc(tr(o.shop.name))}</b> (${fmtDateBn(o.date)})</button>` : '';
};

const baseList = renderShopList;
renderShopList = function () {
  baseList();
  const old = oldestDue();
  shops.forEach(s => {
    const head = document.querySelector(`#shop-list [onclick="openDetailModal('${s.id}')"]`);
    if (!head) return;
    const st = getShopStats(s);
    if (st.advance > 0) head.lastElementChild.innerHTML = `<span class="bk-adv">${L('অ্যাডভান্স জমা', 'Advance')} ${fmtMoney(st.advance)}</span>`;
    if (old && old.shop === s) head.parentElement.classList.add('bk-oldest');
    if (security.hidden) { const p = head.querySelector('p'); p.textContent = maskText(p.textContent); }
  });
};

const baseDetail = renderDetailView;
renderDetailView = function (id) {
  baseDetail(id);
  const shop = shops.find(s => s.id === id);
  if (!shop) return;
  const st = getShopStats(shop), net = $('detail-net-due');
  net.previousElementSibling.textContent = st.advance > 0 ? L('অ্যাডভান্স জমা', 'Advance balance') : tr('বর্তমান বাকি (দেনা)');
  if (st.advance > 0) net.textContent = fmtMoney(st.advance);
  (shop.transactions || []).forEach(t => {
    const btn = document.querySelector(`#detail-tx-list [onclick="deleteTx('${t.id}')"]`);
    if (!btn) return;
    const left = btn.parentElement.previousElementSibling;
    if (security.hidden) { const p = left.querySelector('p'); p.textContent = maskText(p.textContent); }
    if (t.method) left.insertAdjacentHTML('beforeend', `<span class="bk-tag">${methodName(t.method)}${t.trxId ? ', TrxID ' + esc(t.trxId) : ''}</span>`);
  });
  $('bk-actions').innerHTML = `<button class="bk-btn" onclick="copySummary()">💬 ${L('WhatsApp/SMS মেসেজ কপি', 'Copy message')}</button><button class="bk-btn" onclick="printLedger()">🖨️ ${L('প্রিন্ট / PDF', 'Print / PDF')}</button>`;
};

function copySummary() {
  const s = shops.find(x => x.id === activeShopId), st = getShopStats(s), m = plainMoney, was = lang;
  const last = [...(s.transactions || [])].reverse().find(t => t.type === 'paid');
  lang = 'bn';
  const msg = `প্রিয় ${s.name},\n${fmtDateBn(todayISO())} পর্যন্ত আমার হিসাব:\nমোট বাকি নিয়েছি: ${m(st.taken)}\nমোট পরিশোধ: ${m(st.paid)}\n${st.advance > 0 ? 'অ্যাডভান্স জমা আছে: ' + m(st.advance) : 'বর্তমান বাকি: ' + m(st.due)}${last ? `\nসর্বশেষ পরিশোধ: ${m(last.amount)} (${fmtDateBn(last.date)}${last.trxId ? ', TrxID ' + last.trxId : ''})` : ''}\nঅনুগ্রহ করে আপনার খাতার সাথে মিলিয়ে দেখবেন। ধন্যবাদ।`;
  lang = was;
  const done = () => toast(L('মেসেজ কপি হয়েছে', 'Message copied'));
  const fallback = () => { const a = document.createElement('textarea'); a.value = msg; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done(); };
  navigator.clipboard ? navigator.clipboard.writeText(msg).then(done, fallback) : fallback();
}

function printLedger() {
  const s = shops.find(x => x.id === activeShopId);
  let bal = 0;
  const rows = [...(s.transactions || [])].sort((a, b) => a.date.localeCompare(b.date)).map(t => {
    const d = t.type === 'baki';
    bal += d ? +t.amount : -t.amount;
    return `<tr><td>${fmtDateBn(t.date)}</td><td>${esc(tr(t.note))}${t.method ? ` (${methodName(t.method)}${t.trxId ? ', ' + esc(t.trxId) : ''})` : ''}</td><td>${d ? plainMoney(t.amount) : ''}</td><td>${d ? '' : plainMoney(t.amount)}</td><td>${plainMoney(Math.abs(bal))}${bal < 0 ? L(' (জমা)', ' (adv)') : ''}</td></tr>`;
  }).join('');
  $('bk-print').innerHTML = `<h1>${esc(tr(s.name))}</h1><p>${esc(s.phone || '')} ${L('বিবরণী', 'Statement')}: ${fmtDateBn(todayISO())}</p><table><thead><tr><th>${L('তারিখ', 'Date')}</th><th>${L('বিবরণ', 'Details')}</th><th>${L('বাকি', 'Due')}</th><th>${L('পরিশোধ', 'Paid')}</th><th>${L('ব্যালেন্স', 'Balance')}</th></tr></thead><tbody>${rows}</tbody></table>`;
  document.body.classList.add('bk-printing');
  window.print();
}
window.addEventListener('afterprint', () => document.body.classList.remove('bk-printing'));

function openReport() {
  const sum = {}, add = (k, v) => sum[k] = (sum[k] || 0) + v;
  shops.forEach(s => (s.transactions || []).filter(t => t.type === 'baki').forEach(t => {
    const items = t.items || [], used = items.reduce((a, i) => a + i.price * i.qty, 0), ok = used <= t.amount + 0.05;
    if (ok) items.forEach(i => add(catName(i.cat), i.price * i.qty));
    const rest = t.amount - (ok ? used : 0);
    if (rest > 0.05) add(L('ম্যানুয়াল বাকি', 'Manual dues'), rest);
  }));
  expenses.forEach(x => add(x.name, +x.amount));
  const rows = Object.entries(sum).sort((a, b) => b[1] - a[1]), max = rows[0]?.[1] || 1;
  const live = splitRecords.filter(r => shops.some(s => (s.transactions || []).some(t => t.id === r.txId)));
  sheet('bk-report', L('রিপোর্ট', 'Report'), `<b>${L('ক্যাটাগরি অনুযায়ী খরচ', 'Spending by category')}</b>
    ${rows.map(([k, v]) => `<div><div class="bk-row"><span>${esc(k)}</span><b>${fmtMoney(v)}</b></div><div class="bk-bar"><i style="width:${v / max * 100}%"></i></div></div>`).join('') || `<small>${L('এখনো ডেটা নেই', 'No data yet')}</small>`}
    <b>${L('বন্ধুদের কাছে পাবো', 'Friends owe me')}</b>
    ${live.flatMap(r => r.friends.map((f, i) => `<label class="bk-row bk-line"><span><input type="checkbox" ${f.paid ? 'checked' : ''} onchange="markFriend('${r.id}',${i},this.checked)"> ${esc(f.name)} <small>${fmtDateBn(r.date)}</small></span><b>${f.paid ? L('পেয়েছি ✓', 'Received ✓') : fmtMoney(f.share)}</b></label>`)).join('') || `<small>${L('কোনো ভাগ নেই', 'No splits')}</small>`}`);
}
function markFriend(id, i, paid) {
  splitRecords.find(r => r.id === id).friends[i].paid = paid;
  writeJSON(SPLIT_KEY, splitRecords); openReport();
}
