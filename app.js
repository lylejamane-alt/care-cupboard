const R=n=>'R'+n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const $=id=>document.getElementById(id),app=$('app');
const getCart=()=>JSON.parse(localStorage.getItem('cc_cart')||'{}');
const setCart=c=>{localStorage.setItem('cc_cart',JSON.stringify(c));badge()};
const badge=()=>{$('cc').textContent=Object.values(getCart()).reduce((a,b)=>a+b,0)};
const byId=id=>PRODUCTS.find(p=>p.id===id);
function add(id,q=1){const c=getCart();c[id]=(c[id]||0)+q;setCart(c);const b=document.querySelector('[data-add="'+id+'"]');if(b){b.textContent='Added ✓';setTimeout(()=>b.textContent='Add to cart',1200)}}
function totals(){const c=getCart();let sub=0;for(const id in c){const p=byId(id);if(p)sub+=p.price*c[id]}const ship=sub===0||sub>=750?0:99;return{c,sub,ship,total:sub+ship}}
const card=p=>`<a class="card" href="#/product/${p.id}"><img loading="lazy" src="${p.img}" alt="${p.title}"><div><h3>${p.title}</h3><span class="price">${R(p.price)}</span></div></a>`;
function home(){const feat=PRODUCTS.filter(p=>p.cols.includes('Best Sellers')||p.type==='Health Monitors').slice(0,8);
app.innerHTML=`<section class="hero"><h1>Care for your loved ones, at home</h1><p>Blood pressure monitors, pulse oximeters, first aid, carer and bathroom aids – genuine products from trusted South African suppliers, delivered to your door.</p><a class="btn" href="#/shop">Shop now</a></section>
<div class="trust"><div><strong>🚚 Free delivery over R750</strong><br>R99 flat rate anywhere in South Africa.</div><div><strong>✔ Genuine products</strong><br>Supplied by EJ Surgical Solutions, who also supply hospitals.</div><div><strong>🔒 Simple, safe EFT</strong><br>Pay straight into our Capitec Business account.</div><div><strong>💬 Real people</strong><br>Email or WhatsApp 081 736 1219.</div></div>
<h2>Featured products</h2><div class="grid">${feat.map(card).join('')}</div>
<h2>Shop by category</h2><div class="chips">${COLLECTIONS.map(c=>`<a class="chip" href="#/shop/${encodeURIComponent(c.title)}">${c.title}</a>`).join('')}</div>`}
function shop(col){col=col?decodeURIComponent(col):'';const list=col?PRODUCTS.filter(p=>p.cols.includes(col)):PRODUCTS;const ci=COLLECTIONS.find(c=>c.title===col);
app.innerHTML=`<h1>${col||'All products'}</h1><p>${ci?ci.desc:'All prices in rand, VAT included.'}</p><div class="chips"><a class="chip ${col?'':'on'}" href="#/shop">All</a>${COLLECTIONS.map(c=>`<a class="chip ${c.title===col?'on':''}" href="#/shop/${encodeURIComponent(c.title)}">${c.title}</a>`).join('')}</div><div class="grid">${list.map(card).join('')}</div>`}
function product(id){const p=byId(id);if(!p)return shop();
app.innerHTML=`<p><a href="#/shop/${encodeURIComponent(p.type)}">← ${p.type}</a></p><div class="pd"><img src="${p.img}" alt="${p.title}"><div><h1>${p.title}</h1><p class="price" style="font-size:1.5rem">${R(p.price)} <span class="note">incl VAT</span></p>
<p><input type="number" min="1" value="1" id="q" class="qty"> <button class="btn" data-add="${p.id}" onclick="add('${p.id}',Math.max(1,parseInt($('q').value)||1))">Add to cart</button></p>${p.desc}<p class="note">SKU: ${p.sku||p.id} · Delivery R99, free over R750 · <a href="#/page/returns-refunds">Returns</a></p></div></div>`}
function cart(){const t=totals();const ids=Object.keys(t.c).filter(byId);
if(!ids.length){app.innerHTML='<h1>Your cart</h1><p>Your cart is empty.</p><a class="btn" href="#/shop">Shop now</a>';return}
app.innerHTML=`<h1>Your cart</h1><table>${ids.map(id=>{const p=byId(id);return`<tr><td><img src="${p.img}" alt=""></td><td>${p.title}<br><span class="note">${R(p.price)}</span></td><td><input class="qty" type="number" min="0" value="${t.c[id]}" onchange="upd('${id}',this.value)"></td><td>${R(p.price*t.c[id])}</td></tr>`}).join('')}</table>
<div class="box">Subtotal: <strong>${R(t.sub)}</strong><br>Delivery: <strong>${t.ship?R(t.ship):'FREE'}</strong>${t.ship?` <span class="note">(add ${R(750-t.sub)} more for free delivery)</span>`:''}<br>Total: <strong>${R(t.total)}</strong></div><a class="btn" href="#/checkout">Checkout</a> <a class="btn alt" href="#/shop">Keep shopping</a>`}
function upd(id,v){const c=getCart();v=parseInt(v)||0;if(v<=0)delete c[id];else c[id]=v;setCart(c);cart()}
function checkout(){const t=totals();if(!t.sub){location.hash='#/cart';return}
app.innerHTML=`<h1>Checkout</h1><form id="f" class="box"><label>Full name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" required type="tel" autocomplete="tel"></label><label>Email<input name="email" required type="email" autocomplete="email"></label><label>Delivery address<textarea name="addr" required rows="3" autocomplete="street-address"></textarea></label><label>Notes (optional)<textarea name="notes" rows="2"></textarea></label>
<p>Total to pay: <strong>${R(t.total)}</strong> (incl ${t.ship?'R99 delivery':'free delivery'})</p><button class="btn">Place order</button></form>`;
$('f').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const no='CC'+Date.now().toString().slice(-7);
const lines=Object.keys(t.c).filter(byId).map(id=>`${t.c[id]} x ${byId(id).title} = ${R(byId(id).price*t.c[id])}`);
const msg=`Care Cupboard order ${no}\n\n${lines.join('\n')}\nSubtotal: ${R(t.sub)}\nDelivery: ${t.ship?R(t.ship):'FREE'}\nTOTAL: ${R(t.total)}\n\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nAddress: ${d.addr}\nNotes: ${d.notes||'-'}\n\nPayment: EFT, reference ${no}`;
localStorage.setItem('cc_last',JSON.stringify({no,msg,total:t.total}));setCart({});done()}}
function done(){const o=JSON.parse(localStorage.getItem('cc_last')||'null');if(!o){location.hash='#/';return}
app.innerHTML=`<h1>Thank you! Order ${o.no}</h1><p><strong>Step 1:</strong> send us your order so we can confirm stock and delivery:</p>
<p><a class="btn" id="mail" href="mailto:lyle.jamane@ejsurgicalsolutions.co.za?subject=${encodeURIComponent('Care Cupboard order '+o.no)}&body=${encodeURIComponent(o.msg)}">Email order</a> <a class="btn alt" id="wa" href="https://wa.me/27817361219?text=${encodeURIComponent(o.msg)}">Send on WhatsApp</a></p>
<p><strong>Step 2:</strong> pay ${R(o.total)} by EFT:</p><div class="box"><table class="eft"><tr><td>Account name</td><td><strong>EJ SURGICAL SOLUTIONS (PTY) LTD</strong></td></tr><tr><td>Bank</td><td>Capitec Business</td></tr><tr><td>Account number</td><td><strong>1055952179</strong></td></tr><tr><td>Branch code</td><td>450105</td></tr><tr><td>Reference</td><td><strong>${o.no}</strong></td></tr><tr><td>Amount</td><td><strong>${R(o.total)}</strong></td></tr></table></div>
<p class="note">Please use your order number as the payment reference and email proof of payment to lyle.jamane@ejsurgicalsolutions.co.za. We dispatch once payment clears.</p><pre class="box" style="white-space:pre-wrap">${o.msg.replace(/</g,'&lt;')}</pre>`}
function page(n){app.innerHTML=`<article class="box">${PAGES[n]||'<p>Page not found.</p>'}</article>`}
function route(){const[,a,b]=(location.hash||'#/').split('/');window.scrollTo(0,0);
({'':home,shop:()=>shop(b),product:()=>product(b),cart,checkout,done,page:()=>page(b)}[a||'']||home)()}
addEventListener('hashchange',route);badge();route();
