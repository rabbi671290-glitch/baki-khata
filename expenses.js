// PERSONAL EXPENSES: independent from shop-credit ledger
    const EXP_KEY='baki_khata_expenses_v1', TEMPLATE_KEY='baki_khata_templates_v1', BUDGET_KEY='baki_khata_budget_v1', APPEAR_KEY='baki_khata_appearance_v1';
    let expenses=[], expenseTemplates=[
      {name:'সিগারেট',price:10,icon:'🚬'},{name:'চা',price:10,icon:'☕'},{name:'নাস্তা',price:30,icon:'🥪'},
      {name:'যাতায়াত',price:20,icon:'🚌'},{name:'খাবার',price:50,icon:'🍛'},{name:'অন্যান্য',price:10,icon:'🛍️'}
    ];
    let monthlyBudget=0;
    function expenseToday(){return todayISO();}
    function loadExpenseData(){
      try{expenses=JSON.parse(localStorage.getItem(EXP_KEY)||'[]');expenseTemplates=JSON.parse(localStorage.getItem(TEMPLATE_KEY)||'null')||expenseTemplates;monthlyBudget=Number(localStorage.getItem(BUDGET_KEY)||0);}catch(e){expenses=[];}
      document.getElementById('budget-input').value=monthlyBudget||'';
      renderExpenses();loadAppearance();
    }
    function saveExpenseData(){localStorage.setItem(EXP_KEY,JSON.stringify(expenses));localStorage.setItem(TEMPLATE_KEY,JSON.stringify(expenseTemplates));}
    function renderExpenses(){
      const grid=document.getElementById('quick-expense-grid');
      grid.innerHTML=expenseTemplates.map((x,i)=>`<button onclick="quickExpense(${i})" class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-center active:scale-95"><span class="block text-xl">${esc(x.icon||'💸')}</span><b class="block text-xs mt-1">${esc(x.name)}</b><span class="block text-[11px] text-rose-600 font-bold">${fmtMoney(x.price)}</span></button>`).join('');
      const today=expenses.filter(x=>x.date===expenseToday()).reduce((a,x)=>a+Number(x.amount),0);
      document.getElementById('expense-today-total').textContent='আজ: '+fmtMoney(today);
      const monthKey=expenseToday().slice(0,7), monthTotal=expenses.filter(x=>x.date&&x.date.slice(0,7)===monthKey).reduce((a,x)=>a+Number(x.amount),0);
      document.getElementById('budget-label').textContent=monthlyBudget?`${fmtMoney(monthTotal)} / ${fmtMoney(monthlyBudget)}`:'সীমা সেট করা নেই';
      document.getElementById('budget-progress').style.width=monthlyBudget?Math.min(100,monthTotal/monthlyBudget*100)+'%':'0%';
      document.getElementById('budget-progress').className='h-full '+(monthlyBudget&&monthTotal>monthlyBudget?'bg-rose-500':'bg-emerald-500');
      const from=document.getElementById('history-from').value,to=document.getElementById('history-to').value;
      const filtered=expenses.filter(x=>(!from||x.date>=from)&&(!to||x.date<=to)).sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
      document.getElementById('expense-count').textContent=filtered.length+' এন্ট্রি';
      document.getElementById('expense-history').innerHTML=filtered.length?filtered.slice(0,60).map(x=>`<div class="flex justify-between items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3"><div class="min-w-0"><b class="text-sm">${esc(x.name)}</b><p class="text-[11px] text-slate-500">${x.date}</p></div><b class="text-sm text-rose-600 shrink-0">− ${fmtMoney(x.amount)}</b></div>`).join(''):'<p class="text-xs text-slate-400 text-center py-3">এখনো কোনো খরচ যোগ হয়নি</p>';
    }
    function quickExpense(i){const x=expenseTemplates[i];if(!x)return;expenses.push({id:String(Date.now()),name:x.name,amount:Number(x.price),date:expenseToday()});saveExpenseData();renderExpenses();toast(x.name+' '+fmtMoney(x.price)+' খরচ যোগ হয়েছে');}
    function openExpenseModal(){document.getElementById('expense-name').value='';document.getElementById('expense-amount').value='';document.getElementById('expense-date').value=expenseToday();document.getElementById('expense-modal').classList.remove('hidden');}
    function closeExpenseModal(){document.getElementById('expense-modal').classList.add('hidden');}
    function saveExpense(e){e.preventDefault();const name=document.getElementById('expense-name').value.trim(),amount=Number(document.getElementById('expense-amount').value),date=document.getElementById('expense-date').value;if(!name||amount<=0||!date)return;expenses.push({id:String(Date.now()),name,amount,date});saveExpenseData();closeExpenseModal();renderExpenses();toast('খরচ সেভ হয়েছে');}
    function openTemplateModal(){document.getElementById('template-modal').classList.remove('hidden');}
    function closeTemplateModal(){document.getElementById('template-modal').classList.add('hidden');}
    function addExpenseTemplate(e){e.preventDefault();const name=document.getElementById('template-name').value.trim(),price=Number(document.getElementById('template-price').value);if(!name||price<=0)return;expenseTemplates.push({name,price,icon:'💸'});saveExpenseData();closeTemplateModal();renderExpenses();toast('নতুন কুইক আইটেম যোগ হয়েছে');}
    function saveBudget(){monthlyBudget=Math.max(0,Number(document.getElementById('budget-input').value)||0);localStorage.setItem(BUDGET_KEY,String(monthlyBudget));renderExpenses();toast('বাজেট সেভ হয়েছে');}
    function exportExpensesCSV(){
      const rows=[['Date','Type','Account / Item','Amount (BDT)'],
        ...expenses.map(x=>[x.date,'Expense',x.name,-Number(x.amount)]),
        ...shops.flatMap(sh=>(sh.transactions||[]).map(t=>[t.date,t.type==='baki'?'Shop credit':'Shop payment',sh.name+' — '+(t.note||''),t.type==='baki'?Number(t.amount):-Number(t.amount)]))
      ].slice(0,1).concat([
        ...expenses.map(x=>[x.date,'Expense',x.name,-Number(x.amount)]),
        ...shops.flatMap(sh=>(sh.transactions||[]).map(t=>[t.date,t.type==='baki'?'Shop credit':'Shop payment',sh.name+' — '+(t.note||''),t.type==='baki'?Number(t.amount):-Number(t.amount)]))
      ].sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
      const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='expense-statement.csv';a.click();URL.revokeObjectURL(url);
    }
    function printExpenseStatement(){
      const allRows=[
        ...expenses.map(x=>({date:x.date,type:'খরচ',name:x.name,amount:-Number(x.amount)})),
        ...shops.flatMap(sh=>(sh.transactions||[]).map(t=>({date:t.date,type:t.type==='baki'?'দোকানের বাকি':'দোকানে পরিশোধ',name:sh.name+' — '+(t.note||''),amount:t.type==='baki'?Number(t.amount):-Number(t.amount)})))
      ].sort((a,b)=>a.date.localeCompare(b.date));
      const rows=allRows.map(x=>`<tr><td>${x.date}</td><td>${esc(x.type)}</td><td>${esc(x.name)}</td><td style="text-align:right">৳ ${x.amount.toFixed(2)}</td></tr>`).join('');
      const w=window.open('','_blank');if(!w){toast('পপআপ অনুমতি দিন');return;}
      w.document.write(`<!doctype html><html lang="bn"><meta charset="utf-8"><title>Expense Statement</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:8px;text-align:left}h2{margin-bottom:4px}</style><h2>খরচের বিবরণী</h2><p>তারিখ অনুযায়ী সব লেনদেন</p><table><thead><tr><th>তারিখ</th><th>ধরন</th><th>বিবরণ</th><th>টাকা (+ আয়/বাকি, − খরচ/পরিশোধ)</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print()<\/script></html>`);w.document.close();
    }
    function saveAppearance(){const title=document.getElementById('heading-input').value.trim(),font=document.getElementById('font-select').value;localStorage.setItem(APPEAR_KEY,JSON.stringify({title,font}));applyAppearance({title,font});toast('ডিজাইন সেভ হয়েছে');}
    function applyAppearance(a){if(a.title)document.getElementById('custom-heading').textContent=a.title;document.body.style.fontFamily=a.font||'NotoBn,Arial,sans-serif';}
    function loadAppearance(){try{const a=JSON.parse(localStorage.getItem(APPEAR_KEY)||'{}');document.getElementById('heading-input').value=a.title||'';document.getElementById('font-select').value=a.font||'NotoBn';applyAppearance(a);}catch(e){}}
    function closeDailyPopup(){document.getElementById('daily-expense-popup').classList.add('hidden');}
    function checkDailyExpensePopup(){
      const key='baki_daily_popup_'+expenseToday();
      if(localStorage.getItem(key)!=='shown' && !document.hidden){document.getElementById('daily-expense-popup').classList.remove('hidden');localStorage.setItem(key,'shown');}
    }
    document.getElementById('history-from').addEventListener('change',renderExpenses);
    document.getElementById('history-to').addEventListener('change',renderExpenses);
    window.addEventListener('DOMContentLoaded',()=>{loadExpenseData();setTimeout(checkDailyExpensePopup,1200);});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDailyExpensePopup();});
  