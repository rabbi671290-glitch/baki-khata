// আইটেম ও দাম, বিল কার্ট, বিল ভাগ, পেমেন্ট ট্যাগ
const CATS = [['grocery', 'মুদি', 'Grocery'], ['tea', 'চা-নাস্তা', 'Tea & snacks'], ['tobacco', 'সিগারেট-পান', 'Tobacco'], ['food', 'খাবার', 'Food'], ['other', 'অন্যান্য', 'Other']];
const catName = id => { const c = CATS.find(x => x[0] === id) || CATS[4]; return L(c[1], c[2]); };
const METHODS = { cash: ['নগদ টাকা', 'Cash'], bkash: ['বিকাশ', 'bKash'], nagad: ['নগদ অ্যাপ', 'Nagad'] };
const methodName = m => METHODS[m] ? L(...METHODS[m]) : '';

function openCatalog(editId) {
  const e = presetItems.find(i => i.id === editId) || {};
  sheet('bk-catalog', L('আইটেম ও দাম', 'Item catalog'), `
    <form class="bk-col" onsubmit="saveItem(event,'${e.id || ''}')">
      <input id="ci-name" class="bk-in" required placeholder="${L('নাম', 'Name')}" value="${attr(e.name)}">
      <div class="bk-row"><input id="ci-price" class="bk-in" type="number" min="0.5" step="any" required placeholder="${L('দাম (৳)', 'Price (৳)')}" value="${e.price || ''}">
      <select id="ci-cat" class="bk-in">${CATS.map(c => `<option value="${c[0]}" ${e.cat === c[0] ? 'selected' : ''}>${catName(c[0])}</option>`).join('')}</select></div>
      <button class="bk-btn bk-red">${e.id ? L('আপডেট করুন', 'Update') : L('যোগ করুন', 'Add')}</button>
    </form>
    ${presetItems.map(i => `<div class="bk-row bk-line"><span>${esc(i.name)} <small>(${catName(i.cat)})</small></span><span class="bk-row">${fmtMoney(i.price)}
      <button class="bk-btn" aria-label="${L('এডিট', 'Edit')}" onclick="openCatalog('${i.id}')">✎</button><button class="bk-btn" aria-label="${L('মুছুন', 'Delete')}" onclick="deleteItem('${i.id}')">🗑</button></span></div>`).join('') || `<small>${L('এখনো কোনো আইটেম নেই। উপরে নাম ও দাম দিয়ে যোগ করুন।', 'No items yet. Add one above.')}</small>`}`);
}
function saveItem(ev, id) {
  ev.preventDefault();
  const name = $('ci-name').value.trim(), price = +$('ci-price').value, cat = $('ci-cat').value;
  if (!name || price <= 0) return;
  const it = presetItems.find(i => i.id === id);
  if (it) Object.assign(it, { name, price, cat }); else presetItems.push({ id: 'p_' + Date.now(), name, price, cat });
  writeJSON(PRESET_KEY, presetItems); openCatalog();
}
function deleteItem(id) {
  if (!confirm(L('আইটেমটি মুছবেন?', 'Delete this item?'))) return;
  presetItems = presetItems.filter(i => i.id !== id);
  writeJSON(PRESET_KEY, presetItems); openCatalog();
}

let cart = {}, lastTotal = 0, lastText = '';
$('tx-amount').parentElement.insertAdjacentHTML('beforebegin', '<div id="bk-cart" class="bk-col"></div>');
$('tx-submit-btn').insertAdjacentHTML('beforebegin', '<div id="bk-extra" class="bk-col"></div>');

function renderCart() {
  $('bk-cart').innerHTML = `<div class="bk-chips">${presetItems.map(i => `<button type="button" class="bk-chip" onclick="cartQty('${i.id}',1)">${esc(i.name)} <b>${fmtMoney(i.price)}</b></button>`).join('')}<button type="button" class="bk-chip" onclick="openCatalog()">＋ ${L('আইটেম ও দাম', 'Items')}</button></div>`
    + Object.values(cart).map(x => `<div class="bk-row bk-line"><span>${esc(x.name)}</span><span class="bk-row"><button type="button" class="bk-btn" onclick="cartQty('${x.id}',-1)">−</button>${toBn(x.qty)}<button type="button" class="bk-btn" onclick="cartQty('${x.id}',1)">+</button><b>${fmtMoney(x.price * x.qty)}</b></span></div>`).join('');
}
function cartQty(id, step) {
  const it = cart[id] || presetItems.find(i => i.id === id);
  if (!it) return;
  const qty = (cart[id] ? cart[id].qty : 0) + step;
  if (qty <= 0) delete cart[id]; else cart[id] = { id, name: it.name, price: it.price, cat: it.cat, qty };
  // হাতে লেখা টাকা ও নোট আলাদা রেখে কার্ট যোগ হয়
  const manual = Math.max(0, (+$('tx-amount').value || 0) - lastTotal);
  const own = $('tx-note').value.replace(lastText, '').replace(/^[, ]+|[, ]+$/g, '');
  const lines = Object.values(cart);
  lastTotal = +lines.reduce((a, x) => a + x.price * x.qty, 0).toFixed(2);
  lastText = lines.map(x => `${toBn(x.qty)}x ${x.name} (${toBn(+(x.price * x.qty).toFixed(2))}৳)`).join(', ');
  $('tx-amount').value = +(manual + lastTotal).toFixed(2) || '';
  $('tx-note').value = [own, lastText].filter(Boolean).join(', ');
  renderCart(); calcSplit();
}

function splitShares() {
  const total = +$('tx-amount').value || 0;
  const raw = ($('sp-names')?.value || '').split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const [n, a] = s.split('=');
    return { name: n.trim(), fixed: a === undefined ? null : +toEn(a) || 0 };
  });
  const fixed = raw.reduce((a, f) => a + (f.fixed || 0), 0);
  const heads = raw.filter(f => f.fixed === null).length + ($('sp-me')?.checked ? 1 : 0);
  const each = heads ? Math.max(0, total - fixed) / heads : 0;
  return raw.map(f => ({ name: f.name, share: +(f.fixed ?? each).toFixed(2), paid: false }));
}
function calcSplit() {
  if ($('sp-out')) $('sp-out').innerHTML = splitShares().map(f => `<div class="bk-row"><span>${esc(f.name)}</span><b>${fmtMoney(f.share)}</b></div>`).join('');
}
$('tx-amount').addEventListener('input', calcSplit);

const baseOpenTx = openTxModal;
openTxModal = function (shopId, type) {
  baseOpenTx(shopId, type);
  cart = {}; lastTotal = 0; lastText = '';
  if (type === 'baki') {
    renderCart();
    $('bk-extra').innerHTML = `<details class="bk-box"><summary>${L('বন্ধুদের সাথে বিল ভাগ', 'Split with friends')}</summary>
      <input id="sp-names" class="bk-in" oninput="calcSplit()" placeholder="${L('নাম: রহিম, করিম=৫০', 'Names: Rahim, Karim=50')}">
      <label><input type="checkbox" id="sp-me" checked onchange="calcSplit()"> ${L('আমিও ভাগে আছি', 'Include me')}</label><div id="sp-out"></div></details>`;
  } else {
    $('bk-cart').innerHTML = '';
    $('bk-extra').innerHTML = `<div class="bk-row">${Object.keys(METHODS).map((m, i) => `<label class="bk-chip"><input type="radio" name="bk-method" value="${m}" ${i ? '' : 'checked'}> ${methodName(m)}</label>`).join('')}</div><input id="bk-trx" class="bk-in" placeholder="${L('TrxID (ঐচ্ছিক)', 'TrxID (optional)')}">`;
  }
};

const baseSaveTx = handleSaveTx;
handleSaveTx = function (e) {
  e.preventDefault();
  const shop = shops.find(s => s.id === $('tx-shop-id').value), type = $('tx-type').value, amount = parseFloat($('tx-amount').value);
  if (!shop || !(amount > 0)) return;
  const friends = type === 'baki' ? splitShares() : [];
  if (friends.reduce((a, f) => a + f.share, 0) > amount + 0.05) return toast(L('ভাগের টাকা বিলের চেয়ে বেশি', 'Shares exceed the bill'));
  shop.transactions = shop.transactions || [];
  const before = getShopStats(shop).advance, items = Object.values(cart);
  const method = document.querySelector('[name=bk-method]:checked')?.value, trx = $('bk-trx')?.value.trim();
  baseSaveTx(e);
  const tx = shop.transactions[shop.transactions.length - 1];
  if (type === 'paid') { tx.method = method || 'cash'; if (trx) tx.trxId = trx; }
  else if (items.length) tx.items = items;
  if (friends.length) { splitRecords.push({ id: 'sp_' + Date.now(), txId: tx.id, shopId: shop.id, date: tx.date, friends }); writeJSON(SPLIT_KEY, splitRecords); }
  saveShops(); renderAll();
  const after = getShopStats(shop).advance;
  if (after > before) toast(L('অ্যাডভান্স জমা: ', 'Advance balance: ') + fmtMoney(after));
  else if (before > after) toast(L('অ্যাডভান্স থেকে কাটা হলো: ', 'Used from advance: ') + fmtMoney(before - after));
};
