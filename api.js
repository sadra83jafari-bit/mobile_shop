/* Public storefront API client: same-origin relative endpoint, no hard-coded host. */
(() => {
  const API_BASE = new URL('mobile_shop/', document.baseURI);
  const TOKEN_KEY = 'mobile_shop_token';
  async function request(path, options={}) {
    const url = new URL(String(path).replace(/^\/+/, ''), API_BASE);
    Object.entries(options.query || {}).forEach(([k,v]) => { if(v!==undefined&&v!==null&&v!=='') url.searchParams.set(k,v); });
    const headers = {Accept:'application/json', ...(options.headers||{})};
    const token = localStorage.getItem(TOKEN_KEY);
    if(token) headers.Authorization = 'Bearer '+token;
    let body = options.body;
    if(body && !(body instanceof FormData)) { headers['Content-Type']='application/json'; body=JSON.stringify(body); }
    const response = await fetch(url, {method:options.method||'GET',headers,body});
    const text = await response.text(); let data={};
    try { data=text?JSON.parse(text):{}; } catch { data={message:text}; }
    if(!response.ok || data.status===false || data.status==='error') {
      const error = new Error(data.message || data.error || `خطای ${response.status}`);
      error.status = response.status;
      error.payload = data;
      throw error;
    }
    return data;
  }
  const dataOf = r => r?.data ?? r?.items ?? r;
  const assetUrl = path => {
    if (!path) return '';
    const value = String(path);
    if (/^(https?:|data:|blob:)/i.test(value)) return value;
    return new URL(value.replace(/^\/+/, ''), API_BASE).href;
  };
  window.MobileShopAPI = {
    request, tokenKey:TOKEN_KEY, assetUrl,
    products: async q => {
      const perPage=100;
      const extract = response => {
        const candidates = [
          response?.data,
          response?.data?.products,
          response?.data?.items,
          response?.products,
          response?.items,
          response
        ];
        return candidates.find(Array.isArray) || [];
      };
      const first=await request('/products',{query:{page:1,per_page:perPage,with_description:true,...q}});
      const rows=extract(first);
      const pages=Math.max(1,Number(first?.meta?.total_pages || first?.pagination?.total_pages || Math.ceil(Number(first?.meta?.total ?? rows.length)/perPage)));
      if(pages===1) return rows;
      const rest=await Promise.all(Array.from({length:pages-1},(_,i)=>request('/products',{query:{page:i+2,per_page:perPage,with_description:true,...q}})));
      return rows.concat(...rest.map(extract));
    },
    product: async id => { const r=await request('/products',{query:{id:Number(id),with_description:true}}); return r.data || r; },
    reviews: async productId => { const r=await request('/reviews',{query:{product_id:Number(productId)}}); return Array.isArray(r.data)?r.data:(Array.isArray(r.items)?r.items:[]); },
    addReview: (productId,rating,comment) => request('/reviews',{method:'POST',body:{product_id:Number(productId),rating:Number(rating),comment:String(comment).trim()}}),
    categories: async () => {
      const r=await request('/categories');
      const candidates=[r?.data,r?.data?.categories,r?.categories,r?.items];
      return candidates.find(Array.isArray) || [];
    },
    brands: async () => { const r=await request('/brands'); return Array.isArray(r.data)?r.data:[]; },
    login: async (identifier,password) => { const r=await request('/login',{method:'POST',body:{identifier,password}}); const token=r.token||r.access_token; if(token) localStorage.setItem(TOKEN_KEY,token); return r; },
    logout: () => request('/logout',{method:'POST',body:{}}),
    register: (payload) => request('/register',{method:'POST',body:payload}),
    profile: async () => { const r=await request('/profile'); return r.data || r; },
    updateProfile: payload => request('/profile',{method:'POST',body:payload}),
    orders: async query => { const r=await request('/order',{query:query||{}}); const d=r.data ?? r; return Array.isArray(d)?d:(Array.isArray(d.orders)?d.orders:[]); },
    ordersAll: async (perPage=100) => {
      const extract=r=>{const d=r.data??r;return Array.isArray(d)?d:(Array.isArray(d.orders)?d.orders:[]);};
      const first=await request('/order',{query:{page:1,per_page:perPage}});
      const rows=extract(first); const seen=new Set(rows.map(x=>String(x.id ?? x.order_id ?? JSON.stringify(x))));
      const pages=Number(first.meta?.total_pages||first.pagination?.total_pages||0);
      const maxPages=pages>0?Math.min(pages,100):100;
      for(let page=2;page<=maxPages;page++){
        const response=await request('/order',{query:{page,per_page:perPage}});
        const batch=extract(response); if(!batch.length)break;
        let added=0;
        for(const row of batch){const key=String(row.id ?? row.order_id ?? JSON.stringify(row));if(!seen.has(key)){seen.add(key);rows.push(row);added++;}}
        // اگر سرور پارامتر page را نادیده بگیرد، جلوی حلقه و تکرار داده را بگیر.
        if(added===0 || batch.length<perPage)break;
      }
      return rows;
    },
    orderDetail: async id => { const r=await request('/order',{query:{id:Number(id)}}); return r.data || r; },
    cart: async () => { const r=await request('/cart'); return r.data || r; },
    addToCart: (product_id,quantity=1,size_name='',color_name='') => request('/cart',{method:'POST',body:{product_id:Number(product_id),quantity:Number(quantity),size_name,color_name}}),
    updateCartItem: (item_id,quantity) => request('/cart',{method:'PUT',body:{item_id:Number(item_id),quantity:Number(quantity)}}),
    removeCartItem: item_id => request('/cart',{method:'DELETE',body:{item_id:Number(item_id)}}),
    clearCart: () => request('/cart',{method:'DELETE',body:{}}),
    interests: async () => {
      const r = await request('/interests');
      const rows = r?.data ?? r?.date ?? r?.items ?? [];
      if (Array.isArray(rows)) return rows;
      if (Array.isArray(rows?.data)) return rows.data;
      if (Array.isArray(rows?.date)) return rows.date;
      return [];
    },
    addInterest: product_id => request('/interests',{method:'POST',body:{product_id:Number(product_id)}}),
    favorites: async () => {
      const [rows, products] = await Promise.all([window.MobileShopAPI.interests(), window.MobileShopAPI.products()]);
      return rows.map(row => {
        const product = products.find(p => Number(p.id) === Number(row.product_id));
        const images = product?.images;
        const image = Array.isArray(images) ? (images[0] || "") :
          (typeof images === "string" ? images : (product?.image || ""));
        return product ? {interest_id:Number(row.id), product_id:Number(product.id), title:product.name,
          image, price:Number(product.discount_price||product.price||0)} : null;
      }).filter(Boolean);
    },
    removeInterest: interests_id => request('/interests',{method:'DELETE',body:{interests_id:Number(interests_id)}}),
    createOrder: (payload, idempotencyKey) => request('/order',{method:'POST',body:payload,headers:{'Idempotency-Key':idempotencyKey || (crypto.randomUUID ? crypto.randomUUID() : 'order-'+Date.now()+'-'+Math.random().toString(36).slice(2))}}),
    requestPayment: order_id => request('/payment',{method:'POST',body:{order_id:Number(order_id),action:'request'}})
  };
  window.dispatchEvent(new Event('mobile-shop:api-ready'));

  // Build public product cards entirely from API data (no placeholder product cards).
  const imageOf = product => {
    const path = Array.isArray(product.images) ? product.images[0] : '';
    if (!path) return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="#f1f1f1"/><path d="M110 65h100v110H110z" fill="none" stroke="#aaa" stroke-width="8"/><circle cx="160" cy="120" r="24" fill="#ccc"/><text x="160" y="205" text-anchor="middle" font-size="16" fill="#888">بدون تصویر</text></svg>');
    if (/^(https?:|data:|blob:)/i.test(String(path))) return String(path);
    return new URL(String(path).replace(/^\/+/, ''), API_BASE).href;
  };
  const money = value => Number(value || 0).toLocaleString('fa-IR') + ' تومان';
  function buildDeviceCard(product) {
    const card=document.createElement('div'); card.className='Devices-card clickable-card'; card.dataset.productId=String(product.id);
    const discount=Number(product.discount_price||0), original=Number(product.price||0), hasDiscount=discount>0&&discount<original;
    card.innerHTML=`<button class="bookmark" type="button" aria-label="افزودن به علاقه‌مندی‌ها"><i class="bi bi-bookmark"></i></button>
      <div class="Devices-image"><img alt=""></div><div class="Devices-info"><span class="title-Devices"></span>
      <div class="price-Devices">${hasDiscount?'<span class="old-price"></span>':''}<span class="price"></span></div></div>
      <div class="box-btn"><button class="Devices-btn" type="button">مشاهده محصول</button></div>`;
    const img=card.querySelector('img'); img.src=imageOf(product); img.alt=product.name||'محصول';
    card.querySelector('.title-Devices').textContent=product.name||'بدون نام';
    card.querySelector('.price').textContent=money(hasDiscount?discount:original);
    if(hasDiscount) card.querySelector('.old-price').textContent=money(original);
    return card;
  }
  function buildFeaturedCard(product) {
    const card=document.createElement('div'); card.className='product-card clickable-card'; card.dataset.productId=String(product.id);
    const discount=Number(product.discount_price||0), original=Number(product.price||0), hasDiscount=discount>0&&discount<original;
    const percent=hasDiscount?Math.round((1-discount/original)*100):0;
    card.innerHTML=`${hasDiscount?'<div class="discount"></div>':''}<div class="product-image"><img alt=""></div>
      <div class="product-info"><span class="title-card"></span><div class="shop-box"><div class="price-box">${hasDiscount?'<span class="old-price"></span>':''}<span class="price"></span></div>
      <button class="cart-btn" type="button" aria-label="مشاهده محصول"><i class="bi bi-cart"></i></button></div></div>`;
    const img=card.querySelector('img'); img.src=imageOf(product); img.alt=product.name||'محصول';
    card.querySelector('.title-card').textContent=product.name||'بدون نام';
    card.querySelector('.price').textContent=money(hasDiscount?discount:original);
    if(hasDiscount){card.querySelector('.discount').textContent=percent+'%';card.querySelector('.old-price').textContent=money(original);}
    return card;
  }
  // ===== محصولات مرتبط (صفحه جزئیات محصول) =====
  // صفحهٔ هر دسته‌بندی؛ نام‌ها/اسلاگ‌ها با category-page.js هماهنگ است.
  const CATEGORY_PAGES = [
    { page: 'mobil.html',       names: ['موبایل','گوشی موبایل','گوشی','mobile','mobiles','mobile-phone','mobile-phones','smartphone','smartphones','phone','phones'] },
    { page: 'tablet.html',      names: ['تبلت','tablet','tablets'] },
    { page: 'laptop.html',      names: ['لپ تاپ','لپ‌تاپ','لپتاپ','laptop','laptops','notebook','notebooks'] },
    { page: 'accessories.html', names: ['لوازم جانبی','لوازم جانبی موبایل','accessories','mobile-accessories','accessory'] },
    { page: 'smartwatch.html',  names: ['ساعت هوشمند','ساعت‌های هوشمند','smartwatch','smartwatches','smart-watch'] },
    { page: 'console.html',     names: ['کنسول بازی','کنسول‌های بازی','game console','game-console','gaming console','gaming-console','gaming-consoles','console','consoles'],
                                parts: ['کنسول','console','گیم','game','gaming','playstation','پلی استیشن','ایکس باکس','xbox','nintendo','نینتندو'] }
  ];
  const normText = v => String(v ?? '').toLocaleLowerCase('fa').replace(/ي/g,'ی').replace(/ك/g,'ک')
    .replace(/[\u200c\u200f\u200e]/g,'').replace(/[\s_\-،,]+/g,'').trim();
  function categoryPageOf(categories) {
    for (const category of categories) {
      const values = [category?.name, category?.slug].map(normText).filter(Boolean);
      for (const entry of CATEGORY_PAGES) {
        const names = entry.names.map(normText), parts = (entry.parts || []).map(normText);
        if (values.some(v => names.includes(v) || parts.some(part => v.includes(part)))) return entry.page;
      }
    }
    return 'all-products.html';
  }
  const categoriesOf = product => (Array.isArray(product?.categories) ? product.categories : [])
    .filter(c => c && typeof c === 'object');
  const sharesCategory = (product, ids, names) => categoriesOf(product).some(c =>
    (c.id != null && ids.has(Number(c.id))) || (c.name && names.has(normText(c.name))));

  async function hydrateRelated(containers, allProducts) {
    const productId = Number(new URLSearchParams(location.search).get('id') || 0);
    let current = allProducts.find(p => Number(p.id) === productId);
    // اگر محصول در لیست نبود یا دسته‌ای نداشت، از API جزئیات محصول دسته‌هایش را می‌گیریم.
    if ((!current || !categoriesOf(current).length) && productId) {
      try { current = await window.MobileShopAPI.product(productId) || current; } catch (_) { /* بدون دسته، پیام خالی نمایش داده می‌شود */ }
    }
    const currentCategories = categoriesOf(current);
    const ids = new Set(currentCategories.map(c => Number(c.id)).filter(Number.isFinite));
    const names = new Set(currentCategories.map(c => normText(c.name)).filter(Boolean));
    const related = (ids.size || names.size)
      ? allProducts.filter(p => Number(p.id) !== productId && sharesCategory(p, ids, names)).slice(0, 20)
      : [];
    const target = categoryPageOf(currentCategories);
    console.info('[related]', 'product', productId, '| دسته‌ها:', currentCategories.map(c => c.name), '| مرتبط:', related.length, '| صفحه:', target);
    containers.forEach(container => {
      const button = container.closest('.Devices')?.querySelector('.Devices-all');
      if (button) button.onclick = () => { window.location.href = target; };
      container.replaceChildren(...related.map(buildDeviceCard));
      if (!related.length) container.innerHTML = '<p class="empty-products">محصول مرتبطی در این دسته‌بندی یافت نشد.</p>';
    });
  }

  async function hydrateCards() {
    const isRelated = el => el.hasAttribute('data-related-products');
    document.querySelectorAll('.Devices-all').forEach(button => {
      if (button.dataset.catalogLinkBound) return;
      button.dataset.catalogLinkBound = '1';
      // دکمهٔ «مشاهده همه» در محصولات مرتبط، به صفحهٔ دسته‌بندی همان محصول می‌رود (در hydrateRelated تنظیم می‌شود).
      if (button.closest('.Devices')?.querySelector('[data-related-products]')) return;
      button.addEventListener('click', () => { window.location.href = 'all-products.html'; });
    });
    const allDeviceContainers=[...document.querySelectorAll('.Devices-cards')].filter(el=>!el.closest('#Favorites-section'));
    const deviceContainers=allDeviceContainers.filter(el=>!isRelated(el));
    const relatedContainers=allDeviceContainers.filter(isRelated);
    const featuredContainers=[...document.querySelectorAll('.cards')];
    if(!allDeviceContainers.length&&!featuredContainers.length) return;
    try {
      const newestFirst=(a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||Number(b.id)-Number(a.id);
      const allProducts=(await window.MobileShopAPI.products()).filter(p=>Number(p.is_active??1)!==0 && Number(p.show_in_products??1)!==0).sort(newestFirst);
      // فقط ۲۰ محصول جدیدتر در صفحه اصلی؛ بقیه در صفحه «همه محصولات» (all-products.html) هستند.
      const products=allProducts.slice(0,20);
      deviceContainers.forEach(container=>{
        container.replaceChildren(...products.map(buildDeviceCard));
        if(!products.length) container.innerHTML='<p class="empty-products">هنوز محصولی برای نمایش ثبت نشده است.</p>';
      });
      featuredContainers.forEach(container=>{
        const featured=products.slice(0,8);
        container.replaceChildren(...featured.map(buildFeaturedCard));
        if(!featured.length) container.innerHTML='<p class="empty-products">هنوز محصولی برای نمایش ثبت نشده است.</p>';
      });
      if(relatedContainers.length) await hydrateRelated(relatedContainers, allProducts);
      if(typeof window.syncBookmarkIcons==='function') window.syncBookmarkIcons();
    } catch(e) {
      console.warn('دریافت محصولات از API انجام نشد:',e.message);
      [...allDeviceContainers,...featuredContainers].forEach(container=>container.innerHTML='<p class="empty-products">دریافت محصولات با خطا مواجه شد. لطفاً صفحه را تازه‌سازی کنید.</p>');
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hydrateCards,{once:true}); else hydrateCards();
})();
