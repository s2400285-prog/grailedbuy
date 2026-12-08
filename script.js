'use strict';
// Product and store data are now in catalog.js.
const CATALOG = [...PRODUCTS, ...UPCOMING];
/* Application logic ------------------------------------------------------ */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const money = new Intl.NumberFormat('en-PH', {style:'currency',currency:'PHP'});
const formatPrice = value => money.format(value);
const categoryName = {bags:'Bags',shirts:'Shirts',accessories:'Accessories'};
const sections = [
  {key:'new',id:'new-arrivals',title:'NEW ARRIVALS',subtitle:'Fresh additions to the edit.'},
  {key:'bags',id:'bags',title:'BAGS COLLECTION',subtitle:'Carry what matters.'},
  {key:'shirts',id:'shirts',title:'SHIRTS COLLECTION',subtitle:'The everyday uniform.'},
  {key:'accessories',id:'accessories',title:'ACCESSORIES COLLECTION',subtitle:'The finishing details.'},
  {key:'upcoming',id:'upcoming',title:'UPCOMING COLLECTION',subtitle:'Something new is on the horizon.'}
];
const byId = new Map(CATALOG.map(p => [p.id,p]));
const canBuy = p => p && !p.upcoming && Number.isFinite(p.price) && p.price >= 0 && Number.isInteger(p.stock) && p.stock > 0;
const status = p => p.upcoming ? 'Coming soon' : canBuy(p) ? (STORE.demo ? 'Sample availability: In stock' : p.stock === 1 ? 'Available — 1 piece only' : 'In stock') : p.stock === 0 ? 'Sold out' : 'Availability to be confirmed';
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photos = p => { const files = Array.isArray(p.images) ? p.images.filter(src => typeof src === 'string' && src.trim()) : []; return files.length ? files : [p.image || 'assets/products/placeholder.svg']; };
const img = (p, eager = false) => `<img src="${escapeHTML(photos(p)[0])}" alt="${escapeHTML(p.name)}" width="720" height="900" ${eager ? '' : 'loading="lazy"'}>`;
const priceLabel = p => p.upcoming ? 'Coming soon' : Number.isFinite(p.price) ? formatPrice(p.price) : 'Price pending';
const unavailableLabel = p => p.stock === 0 ? 'SOLD OUT' : 'DETAILS PENDING';
const storageKey = 'grailedbuy.cart.v1';
let cart = Object.create(null), activeFilter = 'all', selectedProduct = null, galleryIndex = 0, toastTimer, currentDialog = null, dialogOpener = null;
function loadCart(){
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (data && typeof data === 'object') for(const [id,qty] of Object.entries(data)){
      const p = byId.get(id); if(canBuy(p) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(qty,p.stock);
    }
  } catch { /* Store works for the current session if storage is blocked. */ }
}
function saveCart(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{} }
function matching(key){return CATALOG.filter(p => key === 'all' || (key === 'new' ? p.isNew && !p.upcoming : key === 'upcoming' ? p.upcoming : p.category === key && !p.upcoming));}
function productCard(p){
  const badge = p.upcoming ? '<span class="product-badge soon">COMING SOON</span>' : p.isNew ? '<span class="product-badge">NEW ARRIVAL</span>' : '';
  return `<article class="product-card ${p.upcoming?'upcoming':''}"><button type="button" class="product-open" data-product="${escapeHTML(p.id)}" aria-label="View ${escapeHTML(p.name)}"><div class="product-image">${img(p)}${badge}${photos(p).length>1?`<span class="photo-count">${photos(p).length} PHOTOS</span>`:''}</div><div class="product-meta"><h4 class="product-name" style="margin:0">${escapeHTML(p.name)}</h4>${p.upcoming?'':`<span class="product-price">${escapeHTML(priceLabel(p))}</span>`}</div><p class="product-category">${escapeHTML(categoryName[p.category] || p.category)}</p><p class="product-status">${escapeHTML(status(p))}</p></button>${p.upcoming ? '' : `<button type="button" class="quick-add" data-add="${escapeHTML(p.id)}" ${canBuy(p)?'':'disabled'} aria-label="${canBuy(p)?'Add':'Unavailable:'} ${escapeHTML(p.name)} ${canBuy(p)?'to shopping bag':''}">${canBuy(p)?'ADD TO BAG':unavailableLabel(p)} ${icon('plus')}</button>`}</article>`;
}
function renderCatalog(){
  const visible = sections.filter(s => activeFilter === 'all' || s.key === activeFilter);
  $('#catalog-content').innerHTML = visible.map(s => {
    const products = matching(s.key);
    return `<section class="collection" id="${s.id}" aria-labelledby="heading-${s.id}"><div class="collection-heading"><div><h3 id="heading-${s.id}">${s.title}</h3><p>${s.subtitle}</p></div>${activeFilter === 'all' && s.key !== 'upcoming' ? `<button class="text-link" type="button" data-filter="${s.key}">VIEW COLLECTION ${icon('arrow')}</button>`:''}</div>${s.key==='upcoming' && STORE.releaseAnnouncement ? `<p class="upcoming-note">${escapeHTML(STORE.releaseAnnouncement)}</p>`:''}${products.length ? `<div class="product-grid">${products.map(productCard).join('')}</div>`:'<p class="muted">No products in this collection yet.</p>'}</section>`;
  }).join('');
  $$('.filter').forEach(btn => { const selected = btn.dataset.filter === activeFilter; btn.classList.toggle('active',selected); btn.setAttribute('aria-pressed',String(selected)); });
  const count=matching(activeFilter).length;
  $('#filter-count').textContent = activeFilter === 'all' ? `${PRODUCTS.length} ${PRODUCTS.length===1?'product':'products'} · ${UPCOMING.length} upcoming preview${UPCOMING.length===1?'':'s'}` : `${count} ${count===1?'piece':'pieces'}`;
}
function setFilter(key, scroll = false, anchor = ''){
  if(!['all',...sections.map(s=>s.key)].includes(key)) return;
  activeFilter = key; renderCatalog();
  if(scroll){ const target = document.getElementById(anchor || 'collections') || $('#collections'); target.scrollIntoView({block:'start'}); }
}
function renderSearch(){
  const query = $('#search-input').value.trim().toLowerCase();
  const words = query.split(/\s+/).filter(Boolean);
  const result = CATALOG.filter(p => words.every(word => `${p.name} ${p.category} ${p.description} ${status(p)}`.toLowerCase().includes(word)));
  $('#search-summary').textContent = query ? `${result.length} ${result.length===1?'result':'results'} found` : 'Browse the full edit or search for something specific.';
  $('#search-results').innerHTML = result.length ? result.map(p=>`<button class="search-item" type="button" data-product="${escapeHTML(p.id)}">${img(p,true)}<span><strong>${escapeHTML(p.name)}</strong><span class="muted">${escapeHTML(categoryName[p.category])} · ${escapeHTML(priceLabel(p))}</span></span>${icon('arrow')}</button>`).join('') : '<div class="empty-state"><h3>No matching products.</h3><p>Try a different product name or category.</p><button type="button" class="text-link" data-clear-search>Clear search</button></div>';
}
function showProduct(id){
  const p=byId.get(id); if(!p)return;
  selectedProduct=p.id; galleryIndex=0;
  const quantity=cart[id] || 0;
  $('#product-content').innerHTML = `<div class="detail-grid"><div class="detail-gallery"><div class="detail-image ${p.upcoming?'upcoming':''}"><img id="gallery-main" src="${escapeHTML(photos(p)[0])}" alt="${escapeHTML(p.name)} — photo 1 of ${photos(p).length}">${p.upcoming?'<span class="product-badge soon">COMING SOON</span>':''}${photos(p).length>1?`<button class="gallery-arrow gallery-prev" type="button" data-gallery-step="-1" aria-label="Previous photo">&#8249;</button><button class="gallery-arrow gallery-next" type="button" data-gallery-step="1" aria-label="Next photo">&#8250;</button><span class="gallery-position" id="gallery-position" aria-live="polite">1 / ${photos(p).length}</span>`:''}</div>${photos(p).length>1?`<div class="gallery-thumbs" aria-label="Choose product photo">${photos(p).map((src,i)=>`<button type="button" class="gallery-thumb" data-gallery-index="${i}" aria-label="View photo ${i+1}" aria-pressed="${i===0}"><img src="${escapeHTML(src)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}</div><div class="detail-info"><p class="eyebrow">GRAILEDBUY / ${escapeHTML(categoryName[p.category])}</p><h2 id="product-title">${escapeHTML(p.name)}</h2>${p.upcoming?'':`<p class="detail-price">${escapeHTML(priceLabel(p))}</p>`}<p class="detail-description">${escapeHTML(p.description)}</p><p class="detail-availability">${escapeHTML(status(p))}${canBuy(p)&&quantity?` · ${quantity} in your bag`:''}</p>${p.upcoming?'<p class="muted">Not available for purchase. Release information will appear in the upcoming collection.</p>':`<button class="button button-dark" type="button" data-add="${escapeHTML(p.id)}" ${canBuy(p)&&quantity<p.stock?'':'disabled'}>${canBuy(p)?quantity>=p.stock?'STOCK LIMIT REACHED':'ADD TO BAG':unavailableLabel(p)} ${icon('bag')}</button>`}<button type="button" class="text-link" data-switch="${p.upcoming?'close':'cart'}">${p.upcoming?'Back to collection':'View shopping bag'}</button>${STORE.demo?'<p class="muted">Illustrative product preview. Details and prices are samples.</p>':''}</div></div>`;
  openDialog('product');
}
function changePhoto(index){
  const p=byId.get(selectedProduct); if(!p || currentDialog?.id!=='product')return;
  const files=photos(p); if(files.length<2)return;
  galleryIndex=(index+files.length)%files.length;
  const main=$('#gallery-main'); delete main.dataset.fallback;
  main.src=files[galleryIndex]; main.alt=`${p.name} — photo ${galleryIndex+1} of ${files.length}`;
  $('#gallery-position').textContent=`${galleryIndex+1} / ${files.length}`;
  $$('.gallery-thumb').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.galleryIndex)===galleryIndex)));
  const selected=$(`.gallery-thumb[data-gallery-index="${galleryIndex}"]`);
  if(selected){ const strip=selected.parentElement; const left=selected.offsetLeft-strip.offsetLeft; if(left<strip.scrollLeft||left+selected.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=left; }
}
let touchStart=null;
$('#product-content').addEventListener('touchstart',event=>{if(event.target.closest('.detail-image'))touchStart={x:event.changedTouches[0].clientX,y:event.changedTouches[0].clientY};},{passive:true});
$('#product-content').addEventListener('touchend',event=>{if(!touchStart)return;const dx=event.changedTouches[0].clientX-touchStart.x,dy=event.changedTouches[0].clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)changePhoto(galleryIndex+(dx<0?1:-1));},{passive:true});
$('#product-content').addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
$('#product').addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){if(photos(byId.get(selectedProduct)||{}).length>1){event.preventDefault();changePhoto(galleryIndex+(event.key==='ArrowLeft'?-1:1));}}});
function renderCart(){
  const entries=Object.entries(cart).filter(([id,qty])=>canBuy(byId.get(id))&&qty>0);
  const count=entries.reduce((n,[,qty])=>n+qty,0);
  const total=entries.reduce((n,[id,qty])=>n+byId.get(id).price*qty,0);
  $('#cart-count').textContent=count;
  $('.bag-button').setAttribute('aria-label',`Shopping bag, ${count} ${count===1?'item':'items'}`);
  $('#cart-total').textContent=formatPrice(total);
  $('#cart-footer').hidden=!count;
  $('#order-summary').value = ['Hi Grailedbuy! I would like to order:', ...entries.map(([id,qty]) => `${qty} × ${byId.get(id).name} — ${formatPrice(byId.get(id).price * qty)}`), `Subtotal: ${formatPrice(total)}`, 'Please confirm availability, delivery and payment details.'].join('\n');
  $('#copy-status').textContent = '';
  if (!count) $('#order-details').open = false;
  $('#cart-items').innerHTML=entries.length?entries.map(([id,qty])=>{const p=byId.get(id);return `<article class="cart-line">${img(p,true)}<div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(categoryName[p.category])} · ${formatPrice(p.price)}</p><div class="cart-row"><div class="qty"><button type="button" data-qty="${escapeHTML(id)}" data-delta="-1" aria-label="Decrease ${escapeHTML(p.name)} quantity">${icon('minus')}</button><span>${qty}</span><button type="button" data-qty="${escapeHTML(id)}" data-delta="1" aria-label="Increase ${escapeHTML(p.name)} quantity" ${qty>=p.stock?'disabled':''}>${icon('plus')}</button></div><strong class="product-price">${formatPrice(p.price*qty)}</strong></div><button type="button" class="text-link" data-remove="${escapeHTML(id)}" aria-label="Remove ${escapeHTML(p.name)}">Remove</button></div></article>`;}).join(''):`<div class="empty-state">${icon('bag')}<h3>Your bag is empty.</h3><p>Discover your next everyday essential in the collection.</p><button type="button" class="button button-dark" data-shop>EXPLORE COLLECTION ${icon('arrow')}</button></div>`;
}
function notify(message){
  const toast=$('#toast'); toast.textContent=message; toast.classList.add('visible');
  // A toast outside the modal is visually behind the dialog, so announce there too.
  if(currentDialog?.id==='product') {const live=$('.detail-availability',currentDialog);if(live)live.setAttribute('aria-live','polite');}
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('visible'),2400);
}
function changeCart(id,delta){
  const p=byId.get(id);if(!canBuy(p))return;
  const old=cart[id]||0;const next=Math.max(0,Math.min(old+delta,p.stock));
  if(next===old){if(delta>0)notify('Stock limit reached.');return;}
  if(next)cart[id]=next;else delete cart[id];
  saveCart();renderCart();
  if(currentDialog?.id==='product' && selectedProduct===id){
    const availability=$('.detail-availability',currentDialog); availability.setAttribute('aria-live','polite'); availability.textContent=`${status(p)}${next?` · ${next} in your bag`:''}`;
    const add=$('[data-add]',currentDialog);add.disabled=next>=p.stock;add.innerHTML=`${add.disabled?'STOCK LIMIT REACHED':'ADD TO BAG'} ${icon('bag')}`;
  }
  if(delta>0)notify(`${p.name} added to your bag.`);
}
function removeCart(id){delete cart[id];saveCart();renderCart();notify('Item removed from your bag.');}
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function openDialog(id){
  const dialog=document.getElementById(id);if(!dialog || dialog.tagName!=='DIALOG')return;
  if(currentDialog===dialog && dialog.open)return;
  if(currentDialog){const previous=currentDialog;previous.classList.remove('is-open');previous.close();}else dialogOpener=document.activeElement;
  currentDialog=dialog;
  if(id==='cart')renderCart();if(id==='search')renderSearch();
  dialog.showModal();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(currentDialog===dialog)dialog.classList.add('is-open');}));
  if(id==='search')$('#search-input').focus();
}
function closeDialog({restore=true,after=null}={}){
  if(!currentDialog){after?.();return;}
  const dialog=currentDialog;currentDialog=null;dialog.classList.remove('is-open');
  const opener=dialogOpener;dialogOpener=null;
  const finish=()=>{if(currentDialog!==dialog&&dialog.open)dialog.close();if(!currentDialog&&restore&&opener?.isConnected)opener.focus({preventScroll:true});after?.();};
  if(reducedMotion())finish();else setTimeout(finish,320);
}
function navigate(anchor,filter){
  if(filter)setFilter(filter);
  const target=document.getElementById(anchor)||$('#collections');
  const perform=()=>{history.replaceState(null,'',`#${target.id}`);target.scrollIntoView({block:'start'});if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});};
  if(currentDialog)closeDialog({restore:false,after:perform});else perform();
}
function configureStore(){
  $('#catalog-note').textContent=STORE.demo?'Preview catalog · Sample products and prices.':'Curated pieces · Confirm availability and order details on Instagram.';
  for (const link of $$('[data-instagram]')) link.href = STORE.instagram;
}
// Copy is optional: checkout itself is a direct link to the Instagram profile.
$('#copy-order').addEventListener('click', async () => {
  const field = $('#order-summary');
  if (!Object.keys(cart).length) return;
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(field.value);
    $('#copy-status').textContent = 'Order copied. Paste it into your Instagram message.';
  } catch {
    $('#order-details').open = true;
    field.focus(); field.select();
    $('#copy-status').textContent = 'Select and copy the order summary below, then paste it into Instagram.';
  }
});
// Delegated interactions work for every dynamically generated product card.
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button){
    const d=button.dataset;
    if(d.open){openDialog(d.open);return;}
    if('close' in d){closeDialog();return;}
    if(d.switch){d.switch==='close'?closeDialog():openDialog(d.switch);return;}
    if(d.product){showProduct(d.product);return;}
    if('galleryIndex' in d){changePhoto(Number(d.galleryIndex));return;}
    if('galleryStep' in d){changePhoto(galleryIndex+Number(d.galleryStep));return;}
    if(d.add){changeCart(d.add,1);return;}
    if(d.qty){changeCart(d.qty,Number(d.delta));const newButton=$$('[data-qty]').find(b=>b.dataset.qty===d.qty&&b.dataset.delta===d.delta&&!b.disabled);if(newButton)newButton.focus();else if(currentDialog?.id==='cart')currentDialog.querySelector('[data-close]').focus();return;}
    if(d.remove){removeCart(d.remove);if(currentDialog?.id==='cart')currentDialog.querySelector('[data-close]').focus();return;}
    if('shop' in d){navigate('collections','all');return;}
    if('clearSearch' in d){$('#search-input').value='';renderSearch();$('#search-input').focus();return;}
    if(d.filter){const isFilterBar=button.classList.contains('filter');setFilter(d.filter,!isFilterBar);if(!isFilterBar)$('.filter.active')?.focus({preventScroll:true});return;}
  }
  const anchor=event.target.closest('a[href^="#"]');
  if(anchor&&(anchor.dataset.filter || currentDialog?.contains(anchor))){event.preventDefault();navigate(anchor.hash.slice(1),anchor.dataset.filter);}
});
$$('dialog').forEach(dialog=>{
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(currentDialog===dialog)closeDialog();});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();});
});
$('#search-input').addEventListener('input',renderSearch);
// If a custom image is missing, show a local fallback rather than a broken icon.
document.addEventListener('error',event=>{const el=event.target;if(el instanceof HTMLImageElement&&!el.dataset.fallback){el.dataset.fallback='true';el.src='assets/products/placeholder.svg';}},true);
loadCart();configureStore();renderCart();
// Honor deep links to collection sections, including a first visit from a shared URL.
const initialSection=sections.find(s=>`#${s.id}`===location.hash);
if(initialSection)activeFilter=initialSection.key;
requestAnimationFrame(()=>{renderCatalog();if(initialSection)document.getElementById(initialSection.id)?.scrollIntoView({block:'start'});});
