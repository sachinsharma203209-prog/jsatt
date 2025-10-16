/* app.js - Multi-page shared logic for the static demo site */

/* ---------- Data seed & utilities ---------- */
const CATS = ['A','B','C'];
const PAGE_SIZE = 12;

function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function fmtTime(d){ return new Date(d).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}); }

let DATA = [];
function seedData(n=86){
  DATA = [];
  const now = Date.now();
  for(let i=0;i<n;i++){
    const cat = CATS[i % CATS.length];
    const numbers = Array.from({length:3}, ()=> String(randInt(0,99)).padStart(2,'0')).join(' - ');
    DATA.push({
      id: 'R' + (1000 + i),
      index: i+1,
      category: cat,
      numbers,
      time: new Date(now - i * 60000).toISOString()
    });
  }
}

/* ensure seeded once */
if(!window._seeded){
  seedData();
  window._seeded = true;
}

/* ---------- Small DOM helpers ---------- */
function qs(sel,root=document){ return root.querySelector(sel); }
function qsa(sel,root=document){ return Array.from(root.querySelectorAll(sel)); }
function el(tag, props={}, children=''){
  const e = document.createElement(tag);
  Object.assign(e,props);
  if(children) e.innerHTML = children;
  return e;
}

/* ---------- Home page preview ---------- */
function renderHomeCards(){
  const holder = qs('#homeCards');
  if(!holder) return;
  holder.innerHTML = '';
  DATA.slice(0,6).forEach(it=>{
    const card = el('div',{className:'card'},`
      <div class="big">${it.numbers}</div>
      <div class="small">ID: ${it.id} • ${it.category}</div>
      <div class="small">Updated: ${fmtTime(new Date(it.time))}</div>
    `);
    holder.appendChild(card);
  });
  qs('#yearHome').textContent = new Date().getFullYear();
}

/* ---------- Latest page logic ---------- */
function setupLatestPage(){
  if(!qs('#cardsGridLatest')) return;
  const state = { page:1, filter:'all', query:'' };

  const elCards = qs('#cardsGridLatest');
  const elTable = qs('#resultsTableLatest tbody');
  const elTotal = qs('#totalCountLatest');
  const elShown = qs('#countShownLatest');
  const elPagination = qs('#paginationLatest');

  function applyFilterSort(){
    let out = DATA.slice();
    if(state.filter !== 'all') out = out.filter(d=>d.category === state.filter);
    if(state.query.trim()){
      const q = state.query.trim().toLowerCase();
      out = out.filter(d => d.id.toLowerCase().includes(q) || d.numbers.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
    }
    out.sort((a,b)=> new Date(b.time) - new Date(a.time));
    return out;
  }

  function render(){
    const all = applyFilterSort();
    const total = all.length;
    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = all.slice(start, start + PAGE_SIZE);

    elCards.innerHTML = '';
    all.slice(0,6).forEach(it=>{
      const c = el('div',{className:'card'},`<div class="big">${it.numbers}</div><div class="small">ID: ${it.id} • ${it.category}</div><div class="small">${fmtTime(new Date(it.time))}</div>`);
      elCards.appendChild(c);
    });

    elTable.innerHTML = '';
    pageItems.forEach(it=>{
      const tr = el('tr');
      tr.innerHTML = `<td>${it.index}</td><td>${it.id}</td><td>${it.category}</td><td>${it.numbers}</td><td>${fmtTime(new Date(it.time))}</td><td><a href="details.html?id=${encodeURIComponent(it.id)}" class="btn small">Details</a></td>`;
      elTable.appendChild(tr);
    });

    elTotal.textContent = DATA.length;
    elShown.textContent = pageItems.length;
    renderPagination(Math.max(1, Math.ceil(total / PAGE_SIZE)));
  }

  function renderPagination(pages){
    elPagination.innerHTML = '';
    for(let i=1;i<=pages;i++){
      const btn = el('button',{className:'page-btn' + (i===state.page ? ' active' : '')}, String(i));
      btn.addEventListener('click', ()=> { state.page = i; render(); window.scrollTo({top:180, behavior:'smooth'}); });
      elPagination.appendChild(btn);
    }
  }

  // controls
  qs('#searchInput').addEventListener('input', e=>{ state.query = e.target.value; state.page = 1; render(); });
  qs('#filterSelect').addEventListener('change', e=>{ state.filter = e.target.value; state.page = 1; render(); });
  qs('#newResultBtn').addEventListener('click', ()=>{
    const newId = 'R' + (1000 + DATA.length + 1);
    const newItem = { id: newId, index: DATA.length + 1, category: CATS[randInt(0, CATS.length-1)], numbers: Array.from({length:3},()=>String(randInt(0,99)).padStart(2,'0')).join(' - '), time: new Date().toISOString() };
    DATA.unshift(newItem);
    DATA.forEach((d,i)=> d.index = i+1);
    flashLive();
    render();
  });

  function flashLive(){ const b = qs('#liveBadge'); b.textContent='Updated'; setTimeout(()=>b.textContent='Live',1400); }

  // periodic simulated updates
  setInterval(()=> {
    if(Math.random() < 0.35){
      const id = 'R' + (1000 + DATA.length + 1);
      const it = { id, index: DATA.length + 1, category: CATS[randInt(0,CATS.length-1)], numbers: Array.from({length:3},()=>String(randInt(0,99)).padStart(2,'0')).join(' - '), time: new Date().toISOString() };
      DATA.unshift(it);
      DATA.forEach((d,i)=> d.index = i+1);
      flashLive();
      render();
    }
  }, 8000);

  qs('#yearLatest').textContent = new Date().getFullYear();
  render();
}

/* ---------- Archive page logic ---------- */
function setupArchivePage(){
  if(!qs('#archiveTable')) return;
  const state = { page:1, query:'' };
  const tbody = qs('#archiveTable tbody');
  const pagination = qs('#archivePagination');

  function filtered(){
    let out = DATA.slice();
    if(state.query.trim()){
      const q = state.query.trim().toLowerCase();
      out = out.filter(d => d.id.toLowerCase().includes(q) || d.numbers.toLowerCase().includes(q) || d.category.toLowerCase().includes(q));
    }
    out.sort((a,b)=> new Date(b.time) - new Date(a.time));
    return out;
  }

  function render(){
    const all = filtered();
    const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    const start = (state.page - 1) * PAGE_SIZE;
    const items = all.slice(start, start + PAGE_SIZE);
    tbody.innerHTML = '';
    items.forEach(it=>{
      const tr = el('tr');
      tr.innerHTML = `<td>${it.index}</td><td>${it.id}</td><td>${it.category}</td><td>${it.numbers}</td><td>${fmtTime(new Date(it.time))}</td><td><a class="btn small" href="details.html?id=${encodeURIComponent(it.id)}">View</a></td>`;
      tbody.appendChild(tr);
    });
    pagination.innerHTML = '';
    for(let i=1;i<=pages;i++){
      const b = el('button',{className:'page-btn' + (i===state.page ? ' active' : '')}, String(i));
      b.addEventListener('click', ()=> { state.page = i; render(); });
      pagination.appendChild(b);
    }
    qs('#yearArchive').textContent = new Date().getFullYear();
  }

  qs('#archiveSearch').addEventListener('input', e=>{ state.query = e.target.value; state.page = 1; render(); });
  qs('#exportCsv').addEventListener('click', ()=> {
    const all = filtered();
    const rows = [['index','id','category','numbers','time'], ...all.map(r=> [r.index, r.id, r.category, r.numbers, r.time])];
    const csv = rows.map(r=> r.map(v=> `"${String(v).replace(/