
    const SHOPS_KEY = 'amar_bakir_khata_shops_v1';
    const REMINDER_KEY = 'amar_bakir_khata_rem_v1';
    const THEME_KEY = 'amar_bakir_khata_theme_v1';

    let shops = [];
    let currentFilter = 'all';
    let activeShopId = null;
    let pendingConfirmFn = null;
    let reminderCfg = { enabled: true, time: '21:00', lastTriggeredDate: '' };

    const LANG_KEY = 'amar_bakir_khata_lang_v1';
    let lang = 'bn';

    // English translations. The Bangla text is the key, so saved data keeps working.
    const EN = Object.assign(Object.create(null), {"আমার বাকির খাতা — ব্যক্তিগত দেনার হিসাব": "My Due Ledger — Personal Debt Tracker",
      "আমার বাকির খাতা": "My Due Ledger",
      "কার দোকানে কত বাকি তার হিসাব": "Track what you owe each shop",
      "সেভ হয়েছে": "Saved",
      "আজকে কারো দোকানে বাকি নিয়েছেন বা পরিশোধ করেছেন? এখনই হিসাব এন্ট্রি করুন!": "Bought on credit or paid anyone today? Log it now!",
      "ঠিক আছে": "OK",
      "দৈনিক রিমাইন্ডার": "Daily reminder",
      "থিম পরিবর্তন": "Change theme",
      "ভাষা পরিবর্তন": "Change language",
      "মোট বাকি আছে (দেনা)": "Total due (debt)",
      "মোট বাকি নিয়েছি": "Total taken on credit",
      "মোট পরিশোধ করেছি": "Total paid",
      "দোকান বা ব্যক্তির নাম খুঁজুন...": "Search shop or person...",
      "সব": "All",
      "বাকি আছে": "Due",
      "পরিশোধিত": "Cleared",
      "নতুন দোকান / ব্যক্তি": "New shop / person",
      "নতুন দোকান বা ব্যক্তি যোগ করুন": "Add new shop or person",
      "দোকান বা ব্যক্তির নাম *": "Shop or person name *",
      "যেমন: করিম মুদি দোকান / রহিম ভাই": "e.g. Karim Grocery / Rahim Bhai",
      "মোবাইল নম্বর (ঐচ্ছিক)": "Mobile number (optional)",
      "আগের বাকি থাকলে (৳)": "Previous due, if any (৳)",
      "০": "0",
      "নোট / ঠিকানা (ঐচ্ছিক)": "Note / address (optional)",
      "যেমন: বাসার নিচের মুদি দোকান": "e.g. Grocery shop downstairs",
      "সেভ করুন": "Save",
      "+ বাকি নিলাম": "+ Took on credit",
      "- পরিশোধ করলাম": "- Paid",
      "দোকানের নাম": "Shop name",
      "টাকার পরিমাণ (৳) *": "Amount (৳) *",
      "কী নিলেন বা বিবরণ (ঐচ্ছিক)": "What you took / details (optional)",
      "যেমন: চাল-ডাল, চা-নাস্তা, বা নগদ পরিশোধ": "e.g. Rice & lentils, tea & snacks, or cash payment",
      "তারিখ": "Date",
      "হিসাব সেভ করুন": "Save entry",
      "নোট ও ফোন": "Note & phone",
      "কল করুন": "Call",
      "দোকান মুছুন": "Delete shop",
      "বর্তমান বাকি (দেনা)": "Current due (debt)",
      "মোট নিয়েছি:": "Total taken:",
      "মোট দিয়েছি:": "Total paid:",
      "লেনদেনের তালিকা": "Transactions",
      "বাকি নিলাম": "Took on credit",
      "পরিশোধ করলাম": "Paid",
      "প্রতিদিনের হিসাব রিমাইন্ডার": "Daily entry reminder",
      "প্রতিদিন সারাদিনে কার দোকানে কত বাকি নিলেন বা পরিশোধ করলেন তা মনে করে এন্ট্রি করার জন্য সময় ঠিক করুন।": "Pick a time each day to remember to log what you took on credit or paid.",
      "দৈনিক রিমাইন্ডার চালু রাখুন": "Keep daily reminder on",
      "রিমাইন্ডারের সময়:": "Reminder time:",
      "নোটিফিকেশন স্ট্যাটাস যাচাই হচ্ছে...": "Checking notification status...",
      "টেস্ট অ্যালার্ম বাজান": "Test alarm",
      "রিমাইন্ডার সেভ করুন": "Save reminder",
      "ফোনের ক্যালেন্ডারে প্রতিদিন অ্যালার্ম সেট করুন (.ics)": "Set a daily alarm in phone calendar (.ics)",
      "ব্রাউজার বন্ধ থাকলেও ফোনের ক্যালেন্ডার প্রতিদিন নির্ধারিত সময়ে মনে করিয়ে দেবে": "Your phone calendar will remind you daily, even when the browser is closed",
      "আপনি কি নিশ্চিত?": "Are you sure?",
      "এই তথ্যটি মুছে যাবে।": "This will be deleted.",
      "না, থাক": "No, cancel",
      "হ্যাঁ, মুছুন": "Yes, delete",
      "কোনো হিসাব পাওয়া যায়নি": "No records found",
      "নিচের \"+ নতুন দোকান / ব্যক্তি\" বাটনে চাপ দিয়ে যোগ করুন": "Tap \"+ New shop / person\" below to add one",
      "কোনো বিবরণ নেই": "No details",
      "বাকি:": "Due:",
      "পরিশোধিত ✓": "Cleared ✓",
      "আগের বাকি": "Previous due",
      "নতুন দোকান/ব্যক্তি সেভ হয়েছে": "New shop/person saved",
      "বাকি নেওয়া হয়েছে": "Taken on credit",
      "পরিশোধ করা হয়েছে": "Paid",
      "বাকির হিসাব যোগ হয়েছে": "Credit entry added",
      "পরিশোধের হিসাব যোগ হয়েছে": "Payment entry added",
      "নম্বর নেই": "No number",
      "কোনো লেনদেন নেই": "No transactions",
      "পরিশোধ": "Payment",
      "মুছুন": "Delete",
      "এই এন্ট্রিটি মুছবেন?": "Delete this entry?",
      "হিসাব থেকে এই লেনদেনটি বাদ যাবে।": "This transaction will be removed from the ledger.",
      "লেনদেন মুছে ফেলা হয়েছে": "Transaction deleted",
      "এই দোকান/ব্যক্তি মুছবেন?": "Delete this shop/person?",
      "এর সকল বাকির হিসাব স্থায়ীভাবে মুছে যাবে।": "All its records will be permanently deleted.",
      "মুছে ফেলা হয়েছে": "Deleted",
      "ব্রাউজার নোটিফিকেশন সাপোর্ট করে না": "This browser does not support notifications",
      "ব্রাউজার নোটিফিকেশন চালু আছে ✓": "Browser notifications are on ✓",
      "নোটিফিকেশন ব্লক করা আছে (ক্যালেন্ডার ব্যবহার করুন)": "Notifications are blocked (use the calendar)",
      "নোটিফিকেশন অনুমতি প্রয়োজন": "Notification permission needed",
      "বন্ধ": "Off",
      "প্রতিদিন {t} এ রিমাইন্ডার সেট হয়েছে": "Daily reminder set for {t}",
      "রিমাইন্ডার বন্ধ করা হয়েছে": "Reminder turned off",
      "আমার বাকির খাতা — দৈনিক রিমাইন্ডার": "My Due Ledger — Daily reminder",
      "আজকে কার দোকানে কত বাকি নিলেন বা পরিশোধ করলেন তা এন্ট্রি করুন।": "Log what you took on credit or paid today.",
      "SUMMARY:আমার বাকির খাতা — আজকের হিসাব এন্ট্রি করুন": "SUMMARY:My Due Ledger — log your entries for today",
      "DESCRIPTION:সারাদিনে কার দোকানে কত বাকি নিলেন বা পরিশোধ করলেন তা এখনই লিখে রাখুন।": "DESCRIPTION:Write down what you took on credit or paid today.",
      "DESCRIPTION:বাকির হিসাব এন্ট্রি রিমাইন্ডার": "DESCRIPTION:Due ledger entry reminder",
      "ক্যালেন্ডার রিমাইন্ডার ফাইল ডাউনলোড হয়েছে": "Calendar reminder file downloaded",
      "সেভ করা যায়নি! ব্রাউজারের স্টোরেজ বন্ধ আছে": "Could not save! Browser storage is blocked",
      "করিম ভাইয়ের মুদি দোকান": "Karim Bhai’s Grocery",
      "বাসার সামনের দোকান": "Shop in front of home",
      "চাল, ডাল ও তেল": "Rice, lentils & oil",
      "নগদ পরিশোধ": "Cash payment"});

    function tr(s) {
      if (lang !== 'en' || typeof s !== 'string') return s;
      const k = s.normalize('NFC');
      return k in EN ? EN[k] : s;
    }

    // Digits follow the chosen language (Bangla digits only in Bangla mode)
    function toBn(val) {
      if (val === null || val === undefined) return lang === 'en' ? '0' : '০';
      if (lang === 'en') return String(val);
      const d = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      return String(val).replace(/\d/g, x => d[x]);
    }

    function fmtMoney(n) {
      return '৳ ' + toBn(Math.round(Number(n) || 0).toLocaleString('en-US'));
    }

    function fmtDateBn(dateStr) {
      if (!dateStr) return '';
      const mBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
      const mEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dt = new Date(dateStr + 'T00:00:00');
      if (isNaN(dt.getTime())) return toBn(dateStr);
      return lang === 'en'
        ? `${mEn[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`
        : `${toBn(dt.getDate())} ${mBn[dt.getMonth()]} ${toBn(dt.getFullYear())}`;
    }

    function fmtTime12Bn(hhmm) {
      const [h, m] = (hhmm || '21:00').split(':').map(Number);
      const mm = String(m).padStart(2, '0');
      if (lang === 'en') return `${h % 12 || 12}:${mm} ${h >= 12 ? 'PM' : 'AM'}`;
      let period = 'সকাল';
      if (h >= 12 && h < 16) period = 'দুপুর';
      else if (h >= 16 && h < 19) period = 'বিকাল';
      else if (h >= 19 || h < 4) period = 'রাত';
      return `${period} ${toBn(h % 12 || 12)}:${toBn(mm)}`;
    }

    function todayISO() {
      const n = new Date();
      return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    }

    function shopCountText(n) {
      return lang === 'en' ? `${n} ${n === 1 ? 'shop' : 'shops'}` : `${toBn(n)} টি দোকান`;
    }

    // Translate all static text + placeholder/title/aria-label attributes in place
    function applyLang() {
      const en = lang === 'en';
      document.documentElement.lang = lang;
      document.title = tr('আমার বাকির খাতা — ব্যক্তিগত দেনার হিসাব');
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentNode.closest('script,style')) continue;
        const raw = n.__bn !== undefined ? n.__bn : n.nodeValue;
        const k = raw.trim();
        if (!(k in EN)) continue;
        n.__bn = raw;
        n.nodeValue = en ? raw.replace(k, () => EN[k]) : raw;
      }
      document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
        el.__bn = el.__bn || {};
        ['placeholder', 'title', 'aria-label'].forEach(a => {
          if (!(a in el.__bn)) {
            if (!el.hasAttribute(a)) return;
            el.__bn[a] = el.getAttribute(a);
          }
          const k = el.__bn[a];
          if (k in EN) el.setAttribute(a, en ? EN[k] : k);
        });
      });
      document.getElementById('lang-btn').textContent = en ? 'বাং' : 'EN';
    }

    function initLang() {
      try { lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'bn'; } catch (e) {}
      applyLang();
    }

    function toggleLang() {
      lang = lang === 'en' ? 'bn' : 'en';
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      applyLang();
      updateReminderBadge();
      updateNotifStatusText();
      const ty = document.getElementById('tx-type').value;
      if (ty) document.getElementById('tx-modal-title').textContent = tr(ty === 'baki' ? '+ বাকি নিলাম' : '- পরিশোধ করলাম');
      const sh = shops.find(s => s.id === document.getElementById('tx-shop-id').value);
      if (sh) document.getElementById('tx-modal-shop-name').textContent = tr(sh.name);
      renderAll();
    }

    window.addEventListener('DOMContentLoaded', () => {
      initLang();
      initTheme();
      loadShops();
      loadReminderCfg();
      renderAll();
      setInterval(checkReminderTick, 15000);
    });

    // =========================================================================
    // THEME
    // =========================================================================
    function initTheme() {
      const saved = localStorage.getItem(THEME_KEY) || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const isDark = saved === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      document.getElementById('icon-moon').classList.toggle('hidden', isDark);
      document.getElementById('icon-sun').classList.toggle('hidden', !isDark);
    }

    function toggleTheme() {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      document.getElementById('icon-moon').classList.toggle('hidden', isDark);
      document.getElementById('icon-sun').classList.toggle('hidden', !isDark);
    }

    // =========================================================================
    // STORAGE & DATA
    // =========================================================================
    function loadShops() {
      try {
        const raw = localStorage.getItem(SHOPS_KEY);
        if (raw) {
          shops = JSON.parse(raw);
        } else {
          // Starter example so user immediately understands how it works
          shops = [
            {
              id: 's_1',
              name: 'করিম ভাইয়ের মুদি দোকান',
              phone: '01711000000',
              note: 'বাসার সামনের দোকান',
              transactions: [
                { id: 't_1', type: 'baki', amount: 650, note: 'চাল, ডাল ও তেল', date: todayISO() },
                { id: 't_2', type: 'paid', amount: 200, note: 'নগদ পরিশোধ', date: todayISO() }
              ]
            }
          ];
          saveShops();
        }
      } catch (e) {
        shops = [];
      }
    }

    function saveShops() {
      try { localStorage.setItem(SHOPS_KEY, JSON.stringify(shops)); }
      catch (e) { toast(tr('সেভ করা যায়নি! ব্রাউজারের স্টোরেজ বন্ধ আছে')); }
    }

    function getShopStats(shop) {
      let taken = 0;
      let paid = 0;
      (shop.transactions || []).forEach(t => {
        if (t.type === 'baki') taken += Number(t.amount) || 0;
        else paid += Number(t.amount) || 0;
      });
      return { taken, paid, due: taken - paid };
    }

    // =========================================================================
    // RENDER UI
    // =========================================================================
    function renderAll() {
      let totalTaken = 0;
      let totalPaid = 0;

      shops.forEach(s => {
        const st = getShopStats(s);
        totalTaken += st.taken;
        totalPaid += st.paid;
      });

      const netDebt = totalTaken - totalPaid;

      document.getElementById('dash-net-debt').textContent = fmtMoney(Math.max(0, netDebt));
      document.getElementById('dash-total-taken').textContent = fmtMoney(totalTaken);
      document.getElementById('dash-total-paid').textContent = fmtMoney(totalPaid);
      document.getElementById('dash-shop-count').textContent = shopCountText(shops.length);

      renderShopList();
      if (activeShopId) renderDetailView(activeShopId);
    }

    function setFilter(f) {
      currentFilter = f;
      ['all', 'due', 'clear'].forEach(id => {
        const btn = document.getElementById('filter-' + id);
        btn.className = id === f
          ? 'px-4 py-1.5 rounded-full text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 whitespace-nowrap transition cursor-pointer'
          : 'px-4 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 whitespace-nowrap transition cursor-pointer';
      });
      renderShopList();
    }

    function renderShopList() {
      const q = (document.getElementById('search-input').value || '').trim().toLowerCase();
      const container = document.getElementById('shop-list');

      const filtered = shops.filter(s => {
        const st = getShopStats(s);
        const match = (s.name + ' ' + tr(s.name)).toLowerCase().includes(q) || (s.note && s.note.toLowerCase().includes(q));
        if (!match) return false;
        if (currentFilter === 'due') return st.due > 0;
        if (currentFilter === 'clear') return st.due <= 0;
        return true;
      });

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800">
            <p class="text-sm font-semibold text-slate-500">${tr('কোনো হিসাব পাওয়া যায়নি')}</p>
            <p class="text-xs text-slate-400 mt-1">${tr('নিচের "+ নতুন দোকান / ব্যক্তি" বাটনে চাপ দিয়ে যোগ করুন')}</p>
          </div>
        `;
        return;
      }

      container.innerHTML = filtered.map(s => {
        const st = getShopStats(s);
        const hasDue = st.due > 0;
        const lastTx = s.transactions && s.transactions.length > 0 ? s.transactions[s.transactions.length - 1] : null;
        const subText = lastTx && lastTx.note ? lastTx.note : (s.note || tr('কোনো বিবরণ নেই'));

        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <!-- Top Row: Clickable to open full shop history -->
            <div onclick="openDetailModal('${s.id}')" class="flex items-center justify-between gap-3 cursor-pointer">
              <div class="min-w-0">
                <h3 class="text-sm font-bold truncate">${esc(tr(s.name))}</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">${esc(tr(subText))}</p>
              </div>
              <div class="shrink-0 text-right">
                ${hasDue
                  ? `<span class="inline-block px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-xs font-bold">${tr('বাকি:')} ${fmtMoney(st.due)}</span>`
                  : `<span class="inline-block px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-bold">${tr('পরিশোধিত ✓')}</span>`
                }
              </div>
            </div>

            <!-- Fast 1-Tap Action Buttons right on the card -->
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button onclick="openTxModal('${s.id}', 'baki')" class="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer">
                <span>${tr('+ বাকি নিলাম')}</span>
              </button>
              <button onclick="openTxModal('${s.id}', 'paid')" class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer">
                <span>${tr('- পরিশোধ করলাম')}</span>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // ADD SHOP / PERSON
    // =========================================================================
    function openAddShopModal() {
      document.getElementById('shop-name').value = '';
      document.getElementById('shop-phone').value = '';
      document.getElementById('shop-initial-due').value = '';
      document.getElementById('shop-note').value = '';
      document.getElementById('modal-add-shop').classList.remove('hidden');
      setTimeout(() => document.getElementById('shop-name').focus(), 100);
    }

    function closeAddShopModal() {
      document.getElementById('modal-add-shop').classList.add('hidden');
    }

    function handleAddShop(e) {
      e.preventDefault();
      const name = document.getElementById('shop-name').value.trim();
      const phone = document.getElementById('shop-phone').value.trim();
      const note = document.getElementById('shop-note').value.trim();
      const initDue = parseFloat(document.getElementById('shop-initial-due').value) || 0;

      if (!name) return;

      const txs = [];
      if (initDue > 0) {
        txs.push({
          id: 't_' + Date.now(),
          type: 'baki',
          amount: initDue,
          note: 'আগের বাকি',
          date: todayISO()
        });
      }

      shops.unshift({
        id: 's_' + Date.now(),
        name,
        phone,
        note,
        transactions: txs
      });

      saveShops();
      closeAddShopModal();
      renderAll();
      toast(tr('নতুন দোকান/ব্যক্তি সেভ হয়েছে'));
    }

    // =========================================================================
    // QUICK TRANSACTION (+ বাকি নিলাম / - পরিশোধ করলাম)
    // =========================================================================
    function openTxModal(shopId, type) {
      const shop = shops.find(s => s.id === shopId);
      if (!shop) return;

      document.getElementById('tx-shop-id').value = shopId;
      document.getElementById('tx-type').value = type;
      document.getElementById('tx-modal-shop-name').textContent = tr(shop.name);

      const isBaki = type === 'baki';
      const titleEl = document.getElementById('tx-modal-title');
      const btnEl = document.getElementById('tx-submit-btn');

      titleEl.textContent = isBaki ? tr('+ বাকি নিলাম') : tr('- পরিশোধ করলাম');
      titleEl.className = isBaki ? 'text-base font-bold text-rose-600' : 'text-base font-bold text-emerald-600';
      btnEl.className = isBaki
        ? 'w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-md transition cursor-pointer mt-1'
        : 'w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition cursor-pointer mt-1';

      document.getElementById('tx-amount').value = '';
      document.getElementById('tx-note').value = '';
      document.getElementById('tx-date').value = todayISO();

      document.getElementById('modal-tx').classList.remove('hidden');
      setTimeout(() => document.getElementById('tx-amount').focus(), 100);
    }

    function closeTxModal() {
      document.getElementById('modal-tx').classList.add('hidden');
    }

    function handleSaveTx(e) {
      e.preventDefault();
      const shopId = document.getElementById('tx-shop-id').value;
      const type = document.getElementById('tx-type').value;
      const amount = parseFloat(document.getElementById('tx-amount').value);
      const note = document.getElementById('tx-note').value.trim();
      const date = document.getElementById('tx-date').value || todayISO();

      const shop = shops.find(s => s.id === shopId);
      if (!shop || isNaN(amount) || amount <= 0) return;

      shop.transactions.push({
        id: 't_' + Date.now(),
        type,
        amount,
        note: note || (type === 'baki' ? 'বাকি নেওয়া হয়েছে' : 'পরিশোধ করা হয়েছে'),
        date
      });

      saveShops();
      closeTxModal();
      renderAll();
      toast(type === 'baki' ? tr('বাকির হিসাব যোগ হয়েছে') : tr('পরিশোধের হিসাব যোগ হয়েছে'));
    }

    // =========================================================================
    // SHOP DETAIL VIEW
    // =========================================================================
    function openDetailModal(shopId) {
      activeShopId = shopId;
      renderDetailView(shopId);
      document.getElementById('modal-detail').classList.remove('hidden');
    }

    function closeDetailModal() {
      activeShopId = null;
      document.getElementById('modal-detail').classList.add('hidden');
      renderAll();
    }

    function renderDetailView(shopId) {
      const shop = shops.find(s => s.id === shopId);
      if (!shop) return;

      const st = getShopStats(shop);
      document.getElementById('detail-shop-name').textContent = tr(shop.name);
      document.getElementById('detail-shop-meta').textContent = `${shop.phone || tr('নম্বর নেই')}${shop.note ? ' • ' + tr(shop.note) : ''}`;

      const callBtn = document.getElementById('detail-call-btn');
      if (shop.phone) {
        callBtn.href = `tel:${shop.phone}`;
        callBtn.classList.remove('opacity-40', 'pointer-events-none');
      } else {
        callBtn.href = '#';
        callBtn.classList.add('opacity-40', 'pointer-events-none');
      }

      const netEl = document.getElementById('detail-net-due');
      netEl.textContent = fmtMoney(Math.max(0, st.due));
      netEl.className = st.due > 0 ? 'text-2xl font-bold text-rose-600' : 'text-2xl font-bold text-emerald-600';

      document.getElementById('detail-taken').textContent = fmtMoney(st.taken);
      document.getElementById('detail-paid').textContent = fmtMoney(st.paid);

      const listEl = document.getElementById('detail-tx-list');
      const items = [...(shop.transactions || [])].reverse();

      if (items.length === 0) {
        listEl.innerHTML = `<div class="bg-white dark:bg-slate-900 rounded-2xl p-6 text-center text-xs text-slate-400">${tr('কোনো লেনদেন নেই')}</div>`;
        return;
      }

      listEl.innerHTML = items.map(t => {
        const isBaki = t.type === 'baki';
        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isBaki ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'}">
                  ${isBaki ? tr('বাকি নিলাম') : tr('পরিশোধ')}
                </span>
                <p class="text-sm font-semibold truncate">${esc(tr(t.note))}</p>
              </div>
              <p class="text-[11px] text-slate-400 mt-1">${fmtDateBn(t.date)}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-sm font-bold ${isBaki ? 'text-rose-600' : 'text-emerald-600'}">
                ${isBaki ? '+' : '-'}${fmtMoney(t.amount)}
              </span>
              <button onclick="deleteTx('${t.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer" title="${tr('মুছুন')}">
                <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function deleteTx(txId) {
      openConfirm(tr('এই এন্ট্রিটি মুছবেন?'), tr('হিসাব থেকে এই লেনদেনটি বাদ যাবে।'), () => {
        const shop = shops.find(s => s.id === activeShopId);
        if (!shop) return;
        shop.transactions = shop.transactions.filter(t => t.id !== txId);
        saveShops();
        renderAll();
        toast(tr('লেনদেন মুছে ফেলা হয়েছে'));
      });
    }

    function deleteCurrentShop() {
      openConfirm(tr('এই দোকান/ব্যক্তি মুছবেন?'), tr('এর সকল বাকির হিসাব স্থায়ীভাবে মুছে যাবে।'), () => {
        shops = shops.filter(s => s.id !== activeShopId);
        saveShops();
        closeDetailModal();
        toast(tr('মুছে ফেলা হয়েছে'));
      });
    }

    // =========================================================================
    // DAILY ENTRY REMINDER SYSTEM (Notification + Sound + .ics Phone Alarm)
    // =========================================================================
    function loadReminderCfg() {
      try {
        const raw = localStorage.getItem(REMINDER_KEY);
        if (raw) reminderCfg = { ...reminderCfg, ...JSON.parse(raw) };
      } catch (e) {}
      updateReminderBadge();
    }

    function updateReminderBadge() {
      const badge = document.getElementById('header-reminder-badge');
      badge.textContent = reminderCfg.enabled ? fmtTime12Bn(reminderCfg.time) : tr('বন্ধ');
    }

    function openReminderModal() {
      document.getElementById('rem-enabled').checked = reminderCfg.enabled;
      document.getElementById('rem-time').value = reminderCfg.time || '21:00';
      updateNotifStatusText();
      document.getElementById('modal-reminder').classList.remove('hidden');
    }

    function closeReminderModal() {
      document.getElementById('modal-reminder').classList.add('hidden');
    }

    function updateNotifStatusText() {
      const el = document.getElementById('notif-status-text');
      if (!('Notification' in window)) {
        el.textContent = tr('ব্রাউজার নোটিফিকেশন সাপোর্ট করে না');
      } else if (Notification.permission === 'granted') {
        el.textContent = tr('ব্রাউজার নোটিফিকেশন চালু আছে ✓');
      } else if (Notification.permission === 'denied') {
        el.textContent = tr('নোটিফিকেশন ব্লক করা আছে (ক্যালেন্ডার ব্যবহার করুন)');
      } else {
        el.textContent = tr('নোটিফিকেশন অনুমতি প্রয়োজন');
      }
    }

    function saveReminderSettings() {
      reminderCfg.enabled = document.getElementById('rem-enabled').checked;
      reminderCfg.time = document.getElementById('rem-time').value || '21:00';
      localStorage.setItem(REMINDER_KEY, JSON.stringify(reminderCfg));
      updateReminderBadge();

      if (reminderCfg.enabled && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(() => updateNotifStatusText());
      }

      closeReminderModal();
      toast(reminderCfg.enabled ? tr('প্রতিদিন {t} এ রিমাইন্ডার সেট হয়েছে').replace('{t}', fmtTime12Bn(reminderCfg.time)) : tr('রিমাইন্ডার বন্ধ করা হয়েছে'));
    }

    function playChime() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } catch (e) {}
    }

    function triggerReminderAlert() {
      playChime();
      document.getElementById('reminder-banner').classList.remove('hidden');
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(tr('আমার বাকির খাতা — দৈনিক রিমাইন্ডার'), {
          body: tr('আজকে কার দোকানে কত বাকি নিলেন বা পরিশোধ করলেন তা এন্ট্রি করুন।')
        });
      }
    }

    function dismissReminderBanner() {
      document.getElementById('reminder-banner').classList.add('hidden');
    }

    function requestNotifAndTest() {
      if ('Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission().then(() => {
          updateNotifStatusText();
          triggerReminderAlert();
        });
      } else {
        triggerReminderAlert();
      }
    }

    function checkReminderTick() {
      if (!reminderCfg.enabled || !reminderCfg.time) return;
      const now = new Date();
      const curHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = todayISO();

      if (curHHMM === reminderCfg.time && reminderCfg.lastTriggeredDate !== today) {
        reminderCfg.lastTriggeredDate = today;
        localStorage.setItem(REMINDER_KEY, JSON.stringify(reminderCfg));
        triggerReminderAlert();
      }
    }

    // Generates a recurring daily .ics calendar alarm file for iPhone & Android
    function downloadCalendarAlarm() {
      const timeVal = document.getElementById('rem-time').value || '21:00';
      const [hh, mm] = timeVal.split(':');
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      const dtStart = `${y}${m}${d}T${hh}${mm}00`;

      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Amar Bakir Khata//Reminder//BN',
        'BEGIN:VEVENT',
        `UID:baki-reminder-${Date.now()}@amarbakirkhata`,
        `DTSTAMP:${y}${m}${d}T000000Z`,
        `DTSTART:${dtStart}`,
        'RRULE:FREQ=DAILY',
        tr('SUMMARY:আমার বাকির খাতা — আজকের হিসাব এন্ট্রি করুন'),
        tr('DESCRIPTION:সারাদিনে কার দোকানে কত বাকি নিলেন বা পরিশোধ করলেন তা এখনই লিখে রাখুন।'),
        'BEGIN:VALARM',
        'TRIGGER:-PT0M',
        'ACTION:DISPLAY',
        tr('DESCRIPTION:বাকির হিসাব এন্ট্রি রিমাইন্ডার'),
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Daily_Baki_Reminder.ics';
      a.click();
      URL.revokeObjectURL(url);
      toast(tr('ক্যালেন্ডার রিমাইন্ডার ফাইল ডাউনলোড হয়েছে'));
    }

    // =========================================================================
    // HELPERS
    // =========================================================================
    function openConfirm(title, desc, fn) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-desc').textContent = desc;
      pendingConfirmFn = fn;
      document.getElementById('modal-confirm').classList.remove('hidden');
    }

    function closeConfirmModal() {
      pendingConfirmFn = null;
      document.getElementById('modal-confirm').classList.add('hidden');
    }

    document.getElementById('confirm-yes-btn').addEventListener('click', () => {
      if (typeof pendingConfirmFn === 'function') pendingConfirmFn();
      closeConfirmModal();
    });

    function toast(msg) {
      const el = document.getElementById('toast');
      document.getElementById('toast-msg').textContent = msg;
      el.classList.remove('opacity-0');
      setTimeout(() => el.classList.add('opacity-0'), 2200);
    }

    function esc(str) {
      const div = document.createElement('div');
      div.textContent = str || '';
      return div.innerHTML;
    }
