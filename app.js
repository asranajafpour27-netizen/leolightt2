(() => {
  'use strict';
  const API_BASE = '/wp-json/wc/store/v1';
  const WHATSAPP_NUMBER = '989120445846';
  const FEATURED_IDS = [1881, 1889, 2444, 2241, 3282, 2032];
  // Preview fallback uses product names/images from the supplied WooCommerce export.
  // Live prices and stock are always requested from WooCommerce on the real domain.
  const fallbackProducts = [
    {id:1881,name:'چراغ ریلی ۳۵ وات',categories:[{name:'چراغ ریلی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/DA86D8B1D8A7D8BA-D8B1DB8CD984DB8C-DBB3DBB5-D988D8A7D8AA-300x300-1-1.webp'}]},
    {id:1889,name:'چراغ مگنتی متحرک دارک لایت',categories:[{name:'چراغ مگنتی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/D985DAAFD986D8AADB8C-DBB1DBB2-D988D8A7D8AA-D985D8AAD8ADD8B1DAA9-300x300-1-1.webp'}]},
    {id:2444,name:'چراغ خطی کد 1201',categories:[{name:'چراغ خطی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/2ebb38.webp'}]},
    {id:2241,name:'ریسه نواری تراکم ۱۲۰، ۲۴ ولت، بدون افت نور تا ۲۰ متر',categories:[{name:'ریسه نواری'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/03/img_0_SPLEVISI-fita-led-5M-LED-strip-5050-60LED-M-DC12V-Flexible-LED-Light-Strip-luz-led.jpg_.webp-1.webp'}]},
    {id:3282,name:'پنل تمام نور توکار گرد ۱۲ وات',categories:[{name:'پنل‌ توکار'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/10/280x280.webp'}]},
    {id:2032,name:'دکوراتیو قطاری ۶ وات لئو لایت',categories:[{name:'چراغ دکوراتیو'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/D8AFDAA9D988D8B1D8A7D8AADB8CD988-D982D8B7D8A7D8B1DB8C-DBB6-D988D8A7D8AA-300x300-1.webp'}]}
  ];
  const fa = value => new Intl.NumberFormat('fa-IR').format(value);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let products = [...fallbackProducts];
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('leo-light-cart') || '[]'); if (!Array.isArray(cart)) cart = []; } catch (_) { cart = []; }
  const grid = document.getElementById('product-grid');
  const status = document.getElementById('api-status');

  function priceText(product) {
    const raw = product?.prices?.price;
    if (raw === undefined || raw === null || raw === '') return 'استعلام قیمت';
    const symbol = product?.prices?.currency_symbol || 'تومان';
    return `${fa(Number(raw))} ${escapeHTML(symbol)}`;
  }
  function productImage(product) { return product?.images?.[0]?.src || ''; }
  function renderProducts(list = products) {
    if (!list.length) { grid.innerHTML = '<p class="empty-state">محصولی با این مشخصات پیدا نشد.</p>'; return; }
    grid.innerHTML = list.map(product => {
      const image = productImage(product);
      const available = product.is_in_stock !== false;
      return `<article class="product-card">
        <button class="wish-btn" type="button" data-wish="${product.id}" aria-label="افزودن به علاقه‌مندی‌ها">♡</button>
        <a class="product-image" href="${escapeHTML(product.permalink || '#products')}" target="_blank" rel="noopener"><img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}" loading="lazy" onerror="this.style.opacity='.25'"></a>
        <div class="product-info"><h3>${escapeHTML(product.name)}</h3><div class="product-price">${priceText(product)}</div>
        <div class="product-actions"><small>${available ? 'موجودی و قیمت قابل تأیید' : 'استعلام موجودی'}</small><button class="add-btn" type="button" data-add="${product.id}" ${available ? '' : 'disabled'} aria-label="افزودن به سبد خرید">＋</button></div></div>
      </article>`;
    }).join('');
    grid.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => addToCart(Number(button.dataset.add))));
    grid.querySelectorAll('[data-wish]').forEach(button => button.addEventListener('click', () => { button.classList.toggle('liked'); button.textContent = button.classList.contains('liked') ? '♥' : '♡'; }));
  }
  async function loadProducts() {
    try {
      const response = await fetch(`${API_BASE}/products?per_page=50`, {headers:{Accept:'application/json'}});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = response.headers.get('content-type') || '';
      if (!type.includes('application/json')) throw new Error('پاسخ API از نوع JSON نیست');
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('ساختار پاسخ محصولات معتبر نیست');
      const found = data.filter(p => FEATURED_IDS.includes(Number(p.id)));
      if (found.length) {
        products = found.sort((a,b) => FEATURED_IDS.indexOf(Number(a.id)) - FEATURED_IDS.indexOf(Number(b.id)));
        status.textContent = 'اطلاعات و قیمت محصولات از فروشگاه ووکامرس دریافت شد.';
      } else {
        status.textContent = 'محصولات منتخب در پاسخ فعلی API نبودند؛ اطلاعات پایه برای پیش‌نمایش نمایش داده شده است.';
      }
    } catch (error) {
      status.textContent = 'پیش‌نمایش طراحی با اطلاعات پایه محصولات فعال است؛ دریافت قیمت و موجودی زنده پس از قرارگیری روی دامنه اصلی انجام می‌شود.';
      console.info('WooCommerce API is not available in this preview environment:', error.message);
    }
    renderProducts();
  }
  function saveCart() { try { localStorage.setItem('leo-light-cart', JSON.stringify(cart)); } catch (_) {} renderCart(); }
  function addToCart(id) {
    const product = products.find(p => Number(p.id) === id);
    if (!product) return;
    const existing = cart.find(item => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({id, name:product.name, qty:1, image:productImage(product), permalink:product.permalink || ''});
    saveCart(); openCart();
  }
  function renderCart() {
    const count = cart.reduce((sum,item) => sum + item.qty, 0);
    document.getElementById('cart-count').textContent = fa(count);
    const target = document.getElementById('cart-items');
    if (!cart.length) target.innerHTML = '<div class="empty-state">سبد خرید شما خالی است.</div>';
    else target.innerHTML = cart.map(item => `<div class="cart-line"><img src="${escapeHTML(item.image)}" alt=""><div class="line-name">${escapeHTML(item.name)}<br><small>${fa(item.qty)} عدد</small></div><button data-dec="${item.id}" aria-label="کم کردن">−</button><button data-inc="${item.id}" aria-label="زیاد کردن">＋</button><button data-remove="${item.id}" aria-label="حذف">×</button></div>`).join('');
    target.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { const item=cart.find(x=>x.id===Number(b.dataset.inc)); if(item)item.qty++; saveCart(); });
    target.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const item=cart.find(x=>x.id===Number(b.dataset.dec)); if(item)item.qty--; cart=cart.filter(x=>x.qty>0); saveCart(); });
    target.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => { cart=cart.filter(x=>x.id!==Number(b.dataset.remove)); saveCart(); });
  }
  function openCart() { document.getElementById('cart-drawer').classList.add('open'); document.getElementById('shade').classList.add('show'); }
  function closeCart() { document.getElementById('cart-drawer').classList.remove('open'); document.getElementById('shade').classList.remove('show'); }
  document.getElementById('cart-open').addEventListener('click', openCart);
  document.getElementById('cart-close').addEventListener('click', closeCart);
  document.getElementById('shade').addEventListener('click', closeCart);
  document.getElementById('whatsapp-order').addEventListener('click', () => {
    if (!cart.length) return;
    const message = 'سلام، برای ثبت سفارش از فروشگاه LEO LIGHT پیام می‌دهم:\n' + cart.map(item => `• ${item.name} — ${item.qty} عدد`).join('\n') + '\nلطفاً موجودی و مبلغ نهایی را تأیید کنید.';
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });
  document.getElementById('search-form').addEventListener('submit', event => {
    event.preventDefault(); const query=document.getElementById('search-input').value.trim().toLocaleLowerCase('fa');
    renderProducts(products.filter(p => `${p.name} ${(p.categories||[]).map(c=>c.name).join(' ')}`.toLocaleLowerCase('fa').includes(query)));
    document.getElementById('products').scrollIntoView({behavior:'smooth'});
  });
  document.querySelectorAll('.category').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); const category=link.dataset.category;
    const filtered=products.filter(p => (p.categories||[]).some(c => c.name.includes(category) || category.includes(c.name)) || p.name.includes(category));
    renderProducts(filtered.length ? filtered : products);
    document.getElementById('products').scrollIntoView({behavior:'smooth'});
  }));
  // Hero carousel
  const slides=[...document.querySelectorAll('.hero-slide')], dots=[...document.querySelectorAll('.slider-dots button')];
  let active=0, timer;
  function showSlide(index){active=index;slides.forEach((slide,i)=>slide.classList.toggle('active',i===index));dots.forEach((dot,i)=>dot.classList.toggle('selected',i===index));}
  function restartSlider(){clearInterval(timer);timer=setInterval(()=>showSlide((active+1)%slides.length),6500);}
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>{showSlide(i);restartSlider();}));
  renderCart(); renderProducts(); loadProducts(); restartSlider();
})();
