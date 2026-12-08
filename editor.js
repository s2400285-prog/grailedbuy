'use strict';
// Offline/local catalog editor. The downloaded JS is the publishable catalog.
const el = id => document.getElementById(id);
let catalog = structuredClone([...PRODUCTS, ...UPCOMING]);
let selected = '', draftPhotos = [], busy = 0, dirty = false;
const say = message => {el('status').textContent = message;};
const blank = () => ({id: '', name: '', category: 'bags', price: null, stock: null, isNew: true, description: '', images: [], upcoming: false});
function choices(){
  el('choose').replaceChildren(new Option('New / unsaved product',''), ...catalog.map(p => new Option(`${p.name}${p.upcoming?' (Coming soon)':''}`,p.id)));
  el('choose').value=selected;
}
function syncAvailability(){const soon=el('upcoming').checked; el('price').disabled=soon;el('stock').disabled=soon;}
function controls(){el('apply').disabled=busy>0;el('export').disabled=busy>0;el('new').disabled=busy>0;el('choose').disabled=busy>0;el('delete').disabled=busy>0||!selected;}
function load(id){
  selected=id; const p=catalog.find(item=>item.id===id)||blank();
  el('name').value=p.name;el('category').value=p.category;el('price').value=p.price??'';el('stock').value=p.stock??'';el('description').value=p.description??'';el('is-new').checked=!!p.isNew;el('upcoming').checked=!!p.upcoming;
  draftPhotos=[...(p.images||[])];while(draftPhotos.length<5)draftPhotos.push('');
  dirty=false;choices();syncAvailability();renderSlots();controls();say('');
}
function renderSlots(){
  const cards=draftPhotos.map((src,i)=>{
    const card=document.createElement('div');card.className='slot';
    const label=document.createElement('strong');label.textContent=`Photo ${i+1}${i===0?' · Cover':''}`;
    const preview=document.createElement('div');preview.className='preview';
    if(src){const img=new Image();img.src=src;img.alt=`Photo ${i+1}`;preview.append(img);}else preview.textContent='No image';
    const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,image/avif';input.setAttribute('aria-label',`Upload photo ${i+1}`);input.disabled=busy>0;
    const remove=document.createElement('button');remove.type='button';remove.textContent='Remove photo';remove.disabled=!src||busy>0;
    input.addEventListener('change',async()=>{const file=input.files[0];if(!file)return;busy++;controls();renderSlots();say('Preparing image…');try{draftPhotos[i]=await imageData(file);dirty=true;say(`Photo ${i+1} ready. Apply changes to save it.`);}catch(e){say(e.message||'Could not open that image.');}finally{busy--;controls();renderSlots();}});
    remove.addEventListener('click',()=>{draftPhotos[i]='';dirty=true;renderSlots();say('Photo removed. Apply changes to save.');});
    card.append(label,preview,input,remove);return card;
  });el('slots').replaceChildren(...cards);
}
async function imageData(file){
  if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type))throw Error('Choose a JPG, PNG, WebP or AVIF image.');
  if(file.size>25*1024*1024)throw Error('Choose an image under 25 MB.');
  const url=URL.createObjectURL(file);try{const image=new Image();image.src=url;await image.decode();const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.86);}finally{URL.revokeObjectURL(url);}
}
function apply(){
  if(!el('product-form').reportValidity())return false;
  const name=el('name').value.trim();if(!name){say('Enter a product name.');return false;}
  const images=draftPhotos.filter(Boolean);if(!images.length){say('Upload at least one product photo.');return false;}
  const upcoming=el('upcoming').checked;
  const previous=catalog.find(p=>p.id===selected);
  const id=selected||`product-${crypto.randomUUID?.()||Date.now()}`;
  const product={id,name,category:el('category').value,price:upcoming||el('price').value===''?null:Number(el('price').value),stock:upcoming?0:el('stock').value===''?null:Number(el('stock').value),isNew:!upcoming&&el('is-new').checked,description:el('description').value.trim(),images};
  if(upcoming){product.upcoming=true;if(previous?.preview)product.preview=true;}
  const i=catalog.findIndex(p=>p.id===id);if(i<0)catalog.push(product);else catalog[i]=product;
  load(id);say('Changes applied. Download catalog.js to publish them.');return true;
}
function canLeave(){return !dirty||window.confirm('Discard unapplied changes to this product?');}
el('choose').addEventListener('change',()=>{const id=el('choose').value;if(canLeave())load(id);else el('choose').value=selected;});
el('new').addEventListener('click',()=>{if(canLeave())load('');});
el('upcoming').addEventListener('change',syncAvailability);
el('product-form').addEventListener('input',()=>{dirty=true;});
el('product-form').addEventListener('submit',event=>{event.preventDefault();apply();});
el('delete').addEventListener('click',()=>{if(selected&&window.confirm('Delete this product from the working catalog?')){catalog=catalog.filter(p=>p.id!==selected);load(catalog[0]?.id||'');say('Product removed. Download catalog.js to publish.');}});
el('export').addEventListener('click',()=>{
  if(dirty&&!apply())return;
  const json=value=>JSON.stringify(value,null,2);
  const source=`'use strict';\n// Edit manually or with editor.html. Uploaded photos may be embedded data URLs.\nconst STORE = ${json(STORE)};\nconst PRODUCTS = ${json(catalog.filter(p=>!p.upcoming))};\nconst UPCOMING = ${json(catalog.filter(p=>p.upcoming))};\n`;
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));const link=document.createElement('a');link.href=url;link.download='catalog.js';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Catalog downloaded. Replace catalog.js in your project, then redeploy.');
});
load(catalog[0]?.id||'');
