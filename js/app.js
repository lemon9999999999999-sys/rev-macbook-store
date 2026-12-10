(function(){
'use strict';

var PRODUCTS = [
  { id:'air13', name:'MacBook Air', size:'13″', tag:'New', img:'img/air.jpg',
    sub:'Strikingly thin. Fast like never before.', base:999,
    desc:'The world’s most beloved laptop. Impossibly thin, all-day battery, and silent by design.',
    colors:[['Midnight','#2e3642'],['Starlight','#f0e4d3'],['Sky Blue','#a7c1d9'],['Silver','#e3e4e6']],
    storage:[['256GB',0],['512GB',200],['1TB',400]],
    memory:[['16GB',0],['24GB',200]],
    specs:['13.6″ Liquid Retina display','Up to 18 hours battery life','1080p FaceTime HD camera','MagSafe charging, 2 Thunderbolt ports'] },
  { id:'pro14', name:'MacBook Pro', size:'14″', tag:'Pro', img:'img/pro14.jpg',
    sub:'Supercharged for pros.', base:1599,
    desc:'Built for demanding workflows. A brilliant XDR display and serious power, anywhere you work.',
    colors:[['Space Black','#2b2b2d'],['Silver','#e3e4e6']],
    storage:[['512GB',0],['1TB',200],['2TB',600]],
    memory:[['16GB',0],['24GB',200],['48GB',600]],
    specs:['14.2″ Liquid Retina XDR display','Up to 22 hours battery life','HDMI port and SDXC card slot','Three Thunderbolt ports'] },
  { id:'pro16', name:'MacBook Pro', size:'16″', tag:'Pro', img:'img/pro16.jpg',
    sub:'The ultimate pro laptop.', base:2499,
    desc:'The biggest display and the longest battery life on any Mac laptop. Made for the most extreme work.',
    colors:[['Space Black','#2b2b2d'],['Silver','#e3e4e6']],
    storage:[['512GB',0],['1TB',200],['2TB',600],['4TB',1200]],
    memory:[['24GB',0],['48GB',400],['128GB',1600]],
    specs:['16.2″ Liquid Retina XDR display','Up to 24 hours battery life','Studio-quality speaker system','Three Thunderbolt ports, HDMI, MagSafe'] }
];

var $ = function(s){ return document.querySelector(s); };
var fmt = function(n){ return '$' + n.toLocaleString('en-US'); };
var cart = [];
try { cart = JSON.parse(localStorage.getItem('mac_cart') || '[]'); } catch(e){ cart = []; }
function save(){ try{ localStorage.setItem('mac_cart', JSON.stringify(cart)); }catch(e){} }
function find(id){ return PRODUCTS.filter(function(p){ return p.id === id; })[0]; }

/* Grid */
function renderGrid(){
  $('#grid').innerHTML = PRODUCTS.map(function(p){
    return '<article class="card">' +
      '<span class="tag">' + p.tag + '</span>' +
      '<h3>' + p.name + ' ' + p.size + '</h3>' +
      '<p class="sub">' + p.sub + '</p>' +
      '<img src="' + p.img + '" width="640" height="480" loading="lazy" alt="' + p.name + ' ' + p.size + '">' +
      '<p class="price">From ' + fmt(p.base) + '</p>' +
      '<div class="row"><button class="btn" data-buy="' + p.id + '">Buy</button>' +
      '<button class="link" data-buy="' + p.id + '">Learn more ›</button></div>' +
    '</article>';
  }).join('');
}

/* Product modal */
var sel = null;
function openProduct(id){
  var p = find(id);
  sel = { id:id, color:0, storage:0, memory:0 };
  var body = $('#productBody');
  body.innerHTML =
    '<div class="detail">' +
      '<img src="' + p.img + '" width="640" height="480" alt="' + p.name + '">' +
      '<div>' +
        '<h2>' + p.name + ' ' + p.size + '</h2>' +
        '<p class="desc">' + p.desc + '</p>' +
        '<div class="opt-title">Colour — <span id="colorName"></span></div><div class="swatches" id="swatches"></div>' +
        '<div class="opt-title">Memory</div><div class="opts" id="memOpts"></div>' +
        '<div class="opt-title">Storage</div><div class="opts" id="stoOpts"></div>' +
        '<div class="total" id="total"></div>' +
        '<button class="btn block" id="addBtn">Add to Bag</button>' +
        '<ul class="specs">' + p.specs.map(function(s){ return '<li>' + s + '</li>'; }).join('') + '</ul>' +
      '</div>' +
    '</div>';
  drawOptions(p);
  $('#addBtn').onclick = function(){ addToCart(p); };
  $('#productOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
}
function price(p, s){ return p.base + p.storage[s.storage][1] + p.memory[s.memory][1]; }
function drawOptions(p){
  $('#swatches').innerHTML = p.colors.map(function(c,i){
    return '<button class="sw' + (i===sel.color?' on':'') + '" style="background:' + c[1] + '" data-k="color" data-i="' + i + '" aria-label="' + c[0] + '"></button>';
  }).join('');
  $('#colorName').textContent = p.colors[sel.color][0];
  $('#memOpts').innerHTML = p.memory.map(function(m,i){
    return '<button class="opt' + (i===sel.memory?' on':'') + '" data-k="memory" data-i="' + i + '">' + m[0] + '<small>' + (m[1] ? '+' + fmt(m[1]) : 'Included') + '</small></button>';
  }).join('');
  $('#stoOpts').innerHTML = p.storage.map(function(m,i){
    return '<button class="opt' + (i===sel.storage?' on':'') + '" data-k="storage" data-i="' + i + '">' + m[0] + '<small>' + (m[1] ? '+' + fmt(m[1]) : 'Included') + '</small></button>';
  }).join('');
  $('#total').textContent = fmt(price(p, sel));
}
function addToCart(p){
  var cfg = p.colors[sel.color][0] + ' · ' + p.memory[sel.memory][0] + ' · ' + p.storage[sel.storage][0];
  var key = p.id + '|' + cfg;
  var ex = cart.filter(function(c){ return c.key === key; })[0];
  if (ex) ex.qty++;
  else cart.push({ key:key, id:p.id, name:p.name + ' ' + p.size, cfg:cfg, price:price(p, sel), img:p.img, qty:1 });
  save(); renderBag(); closeAll(); openDrawer();
}

/* Bag */
function total(){ return cart.reduce(function(s,c){ return s + c.price * c.qty; }, 0); }
function renderBag(){
  var count = cart.reduce(function(s,c){ return s + c.qty; }, 0);
  var b = $('#badge'); b.textContent = count; b.hidden = !count;
  var list = $('#drawerItems'), foot = $('#drawerFoot');
  if (!cart.length){
    list.innerHTML = '<div class="empty"><p style="font-size:21px;font-weight:600;color:#1d1d1f">Your bag is empty.</p><p style="margin-top:6px">Find a Mac you love.</p></div>';
    foot.innerHTML = ''; return;
  }
  list.innerHTML = cart.map(function(c,i){
    return '<div class="item"><img src="' + c.img + '" alt="">' +
      '<div><h4>' + c.name + '</h4><p>' + c.cfg + '</p>' +
      '<div class="line"><span class="qty"><button data-q="-1" data-i="' + i + '" aria-label="Less">−</button>' + c.qty + '<button data-q="1" data-i="' + i + '" aria-label="More">+</button></span>' +
      '<strong>' + fmt(c.price * c.qty) + '</strong></div>' +
      '<button class="rm" data-rm="' + i + '">Remove</button></div></div>';
  }).join('');
  foot.innerHTML = '<div class="sum"><span>Total</span><span>' + fmt(total()) + '</span></div>' +
    '<button class="btn block" id="checkoutBtn">Check Out</button>';
}
function openDrawer(){ $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden','false'); $('#scrim').hidden = false; }
function closeDrawer(){ $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden','true'); $('#scrim').hidden = true; }
function closeAll(){
  $('#productOverlay').hidden = true; $('#checkoutOverlay').hidden = true;
  document.body.style.overflow = '';
}

/* Checkout */
function openCheckout(){
  closeDrawer();
  $('#checkoutBody').innerHTML =
    '<form class="co" id="coForm">' +
      '<h2>Check out</h2>' +
      '<input required name="name" placeholder="Full name" autocomplete="name">' +
      '<input required type="email" name="email" placeholder="Email" autocomplete="email">' +
      '<input required name="addr" placeholder="Shipping address" autocomplete="street-address">' +
      '<div class="two"><input required name="city" placeholder="City" autocomplete="address-level2"><input required name="zip" placeholder="Postal code" autocomplete="postal-code"></div>' +
      '<div class="sum" style="margin-top:8px"><span>Total</span><span>' + fmt(total()) + '</span></div>' +
      '<button class="btn block" type="submit">Place Order</button>' +
      '<p style="font-size:12px;color:#6e6e73;text-align:center">Demo store — no payment is taken.</p>' +
    '</form>';
  $('#checkoutOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#coForm').onsubmit = function(e){
    e.preventDefault();
    var n = new FormData(e.target).get('name');
    var ref = 'W' + Math.floor(100000000 + Math.random()*900000000);
    cart = []; save(); renderBag();
    $('#checkoutBody').innerHTML = '<div class="done"><div class="check">✓</div><h2>Thank you, ' + esc(n) + '.</h2><p>Your order ' + ref + ' is confirmed.</p><button class="btn" data-close>Continue shopping</button></div>';
  };
}

function esc(s){ var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML; }
function toast(msg){ var t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(function(){ t.classList.remove('show'); }, 2200); }

/* Events */
document.addEventListener('click', function(e){
  var t = e.target.closest('button, .overlay, .scrim');
  if (!t) return;
  if (t.dataset && t.dataset.buy) return openProduct(t.dataset.buy);
  if (t.hasAttribute && t.hasAttribute('data-close')) return closeAll();
  if (t.classList.contains('overlay') && e.target === t) return closeAll();
  if (t.classList.contains('scrim')) return closeDrawer();
  if (t.dataset && t.dataset.k){
    sel[t.dataset.k] = +t.dataset.i; return drawOptions(find(sel.id));
  }
  if (t.dataset && t.dataset.q){
    var i = +t.dataset.i; cart[i].qty += +t.dataset.q;
    if (cart[i].qty < 1) cart.splice(i,1);
    save(); return renderBag();
  }
  if (t.dataset && t.dataset.rm){ cart.splice(+t.dataset.rm,1); save(); return renderBag(); }
  if (t.id === 'bagBtn') return openDrawer();
  if (t.id === 'drawerClose') return closeDrawer();
  if (t.id === 'checkoutBtn') return openCheckout();
});
document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ closeAll(); closeDrawer(); } });

renderGrid(); renderBag();
})();
