/* ارتباط فرانت‌اند با API واقعی فروشگاه. فقط فرانت‌اند در این فایل تغییر داده شده است. */
(function () {
  const C = APP_CONFIG;

  function apiUrl(path, query) {
    const base = new URL(C.API_BASE_URL, location.href);
    const url = new URL(String(path || '').replace(/^\/+/, ''), base);
    Object.entries(query || {}).forEach(([key, value]) => {
      if (value !== '' && value != null) url.searchParams.set(key, value);
    });
    return url.toString();
  }

  async function request(path, { method = 'GET', query, body, headers = {} } = {}) {
    const token = localStorage.getItem(C.TOKEN_KEY);
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
    // درخواست‌های خواندنی (GET) در صورت ۴۰۱ گذرا / خطای ۵xx / قطعی شبکه تا ۲ بار خودکار تکرار می‌شوند
    const maxRetries = String(method).toUpperCase() === 'GET' ? 2 : 0;
    let res, payload, text;
    for (let attempt = 0; ; attempt++) {
      try {
        res = await fetch(apiUrl(path, query), {
          method,
          body: body === undefined ? undefined : (isForm ? body : JSON.stringify(body)),
          headers: {
            ...(!isForm && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: 'Bearer ' + token } : {}),
            ...headers,
          },
        });
      } catch (networkError) {
        if (attempt < maxRetries) { await new Promise(r => setTimeout(r, 300 * (attempt + 1))); continue; }
        throw networkError;
      }
      if (!res.ok && attempt < maxRetries && ((res.status === 401 && token) || res.status >= 500)) {
        await new Promise(r => setTimeout(r, 300 * (attempt + 1)));
        continue;
      }
      break;
    }

    payload = {};
    text = await res.text();
    if (text) {
      try { payload = JSON.parse(text); }
      catch (_) { payload = { message: text }; }
    }
    if (!res.ok || payload.status === false || payload.status === 'error') {
      const error = new Error(payload.message || payload.error || ('خطای HTTP ' + res.status));
      error.status = res.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  const clean = (q = {}) => Object.fromEntries(Object.entries(q).filter(([, v]) => v !== '' && v != null));
  const call = (method, path, o = {}) => C.USE_MOCK
    ? MOCK.handle(method, path, clean(o.query), o.body)
    : request(path, { method, ...o });
  const g = (path, query) => call('GET', path, { query });

  function flattenCategories(input, out = []) {
    const list = Array.isArray(input) ? input : [];
    for (const category of list) {
      if (!category || typeof category !== 'object') continue;
      out.push({ id: Number(category.id), name: category.name || '', slug: category.slug || '', parent_id: category.parent_id ?? null, image: category.image || '', description: category.description || '' });
      flattenCategories(category.children, out);
    }
    return out;
  }

  function mapProduct(p = {}) {
    const price = Number(p.price || 0);
    const discountPrice = p.discount_price == null || p.discount_price === '' ? 0 : Number(p.discount_price);
    const categories = Array.isArray(p.categories) ? p.categories : [];
    const sizes = Array.isArray(p.sizes) ? p.sizes.map(s => typeof s === 'string' ? s : (s && s.name) || '').filter(Boolean) : [];
    return {
      ...p,
      id: Number(p.id),
      code: p.slug || '',
      brand: p.brand_name || '',
      brand_id: Number(p.brand_id || 0) || '',
      category_id: Number(p.category_id || p.category_ids?.[0] || categories[0]?.id || 0) || '',
      category_name: p.category_name || p.category_names || categories.map(c => c.name).filter(Boolean).join('، '),
      images: Array.isArray(p.images) ? p.images : [],
      price,
      discount_percent: price > 0 && discountPrice > 0 ? Math.round((1 - discountPrice / price) * 100) : 0,
      material: p.material || '',
      warranty: p.warranty || '',
      ram: p.ram || '', storage: p.storage || '', rams: Array.isArray(p.rams) ? p.rams : [], storages: Array.isArray(p.storages) ? p.storages : [], cpu: p.cpu || '', battery: p.battery || '',
      colors: Array.isArray(p.colors) ? p.colors : [],
      sizes,
      sizeDetails: Array.isArray(p.sizes) ? p.sizes : [],
      show_rating: p.show_rating === true || p.show_rating === 1 || p.show_rating === '1',
      show_in_products: p.is_active !== false && Number(p.is_active ?? 1) !== 0,
      show_in_suggestions: p.is_daily_offer === true || p.is_daily_offer === 'true' || Number(p.is_daily_offer ?? 0) === 1,
      is_daily_offer: p.is_daily_offer === true || p.is_daily_offer === 'true' || Number(p.is_daily_offer ?? 0) === 1,
      daily_offer_expire_at: p.daily_offer_expire_at || '',
      in_stock: Number(p.total_stock ?? p.stock ?? 0) > 0 || Boolean(p.has_stock),
      stock: Number(p.total_stock ?? p.stock ?? 0),
    };
  }

  function productPayload(body, id) {
    const colors = Array.isArray(body.colors) ? body.colors : [];
    const sizesRaw = Array.isArray(body.sizes) ? body.sizes : [];
    const defaultStock = Math.max(0, Number(body.stock ?? (body.in_stock ? 1 : 0)) || 0);

    // اگر سایزی وارد نشده باشد، بک‌اند یک سایز «پیش‌فرض» می‌سازد؛
    // variants هم باید با همان نام ساخته شود تا اعتبارسنجی بک‌اند رد نشود.
    const sizesForVariants = sizesRaw.length
      ? sizesRaw
      : [{ name: 'پیش‌فرض', stock: defaultStock }];

    const variants = [];
    if (colors.length && sizesForVariants.length) {
      for (const c of colors) {
        if (!c) continue;
        for (const s of sizesForVariants) {
          let sName = '';
          let sStock = defaultStock;
          if (typeof s === 'string') {
            sName = s;
          } else if (s && typeof s === 'object') {
            sName = s.name || s.size_name || s.title || '';
            if (s.stock != null && s.stock !== '') {
              sStock = Math.max(0, Number(s.stock) || 0);
            } else if (s.quantity != null && s.quantity !== '') {
              sStock = Math.max(0, Number(s.quantity) || 0);
            }
          }
          if (!sName) continue;
          const ramName = s && typeof s === 'object' ? (s.ram_name || '') : '';
          const storageName = s && typeof s === 'object' ? (s.storage_name || '') : '';
          variants.push({ color_name: String(c), size_name: String(sName), ram_name: ramName || null, storage_name: storageName || null, stock: sStock });
        }
      }
    }

    const payload = {
      ...(id != null ? { id: Number(id) } : {}),
      name: body.name || '',
      slug: body.code || body.slug || body.name || '',
      brand_id: body.brand_id ? Number(body.brand_id) : (body.brandId ? Number(body.brandId) : null),
      price: Number(body.price || 0),
      discount_price: body.discount_price == null ? '' : body.discount_price,
      description: body.description || '',
      material: body.material || '',
      warranty: body.warranty || '',
      ram: body.ram || '', storage: body.storage || '', rams: Array.isArray(body.rams) ? body.rams : [], storages: Array.isArray(body.storages) ? body.storages : [], cpu: body.cpu || '', battery: body.battery || '',
      show_rating: body.show_rating ? 1 : 0,
      colors: colors,
      sizes: sizesRaw,
      variants: variants,
      category_ids: body.category_id ? [Number(body.category_id)] : [],
      stock: String(defaultStock),
      is_active: body.show_in_products === false ? 0 : 1,
      is_daily_offer: body.is_daily_offer ? 1 : 0,
      daily_offer_expire_at: body.daily_offer_expire_at || null,
    };
    if (id == null || body.imagesChanged) payload.images = Array.isArray(body.images) ? body.images : [];
    return payload;
  }

  function productFormData(body, id) {
    const fd = new FormData();
    const payload = productPayload(body, id);
    Object.entries(payload).forEach(([key, value]) => {
      if (key === 'images') {
        // PHP backend expects existing image paths as $_POST['images'] array,
        // while uploaded files arrive separately in $_FILES['images'].
        if (Array.isArray(value)) value.forEach(path => fd.append('images[]', path));
      } else if (Array.isArray(value) || (value && typeof value === 'object')) {
        fd.append(key, JSON.stringify(value));
      } else {
        fd.append(key, String(value ?? ''));
      }
    });
    (Array.isArray(body.__files) ? body.__files : []).forEach(file => fd.append('images[]', file, file.name));
    return fd;
  }


  window.API = {
    request,
    getMe: async () => { const r = await g('/admin-users', { profile: 'true' }); return r.data || r; },
    resolveImageUrl(path) {
      if (!path) return '';
      if (/^(data:|blob:|https?:\/\/)/i.test(String(path))) return String(path);
      return new URL(String(path).replace(/^\/+/, ''), new URL(C.API_BASE_URL, location.href)).toString();
    },
    getProducts: async (q = {}) => {
      if (C.USE_MOCK) return call('GET', '/products', { query: q });
      // API حداکثر ۱۰۰ محصول در هر پاسخ می‌دهد؛ همه صفحه‌های سرور را می‌خوانیم
      // تا صفحه‌بندی، جست‌وجو و فیلتر پنل روی کل محصولات انجام شود، نه فقط ۱۰۰ مورد اول.
      const perPage = 100;
      const first = await g('/products', { page: 1, per_page: perPage, with_description: true });
      const firstItems = Array.isArray(first.data) ? first.data : [];
      const totalPages = Math.max(1, Number(first.meta?.total_pages || Math.ceil(Number(first.meta?.total || firstItems.length) / perPage)));
      const rest = await Promise.all(Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) =>
        g('/products', { page: i + 2, per_page: perPage, with_description: true })
      ));
      let items = [...firstItems, ...rest.flatMap(r => Array.isArray(r.data) ? r.data : [])].map(mapProduct);
      if (q.q) {
        const term = String(q.q).toLocaleLowerCase();
        items = items.filter(p => [p.name, p.code, p.brand, p.category_name].some(v => String(v || '').toLocaleLowerCase().includes(term)));
      }
      if (q.category) items = items.filter(p => String(p.category_id) === String(q.category));
      const total = items.length;
      const limit = Math.max(1, Number(q.limit || 5));
      const page = Math.max(1, Number(q.page || 1));
      return { items: items.slice((page - 1) * limit, page * limit), total };
    },
    getProduct: async (id) => {
      if (C.USE_MOCK) return call('GET', '/products/' + id);
      const result = await g('/products', { id, with_description: true });
      return mapProduct(result.data || {});
    },
    createProduct: (body) => C.USE_MOCK ? call('POST', '/products', { body }) : request('/products', { method: 'POST', body: (body.__files || []).length ? productFormData(body) : productPayload(body) }),
    updateProduct: (id, body) => {
      if (C.USE_MOCK) return call('PUT', '/products/' + id, { body });
      if (!(body.__files || []).length) return request('/products', { method: 'PUT', body: productPayload(body, id) });
      return request('/products', { method: 'POST', body: productFormData(body, id) });
    },
    deleteProduct: (id) => call('DELETE', '/products', { body: { id: Number(id) } }),
    getCategories: async () => {
      if (C.USE_MOCK) {
        const result = await g('/categories');
        return Array.isArray(result) ? result : (result.items || result.data || []);
      }
      const result = await g('/categories');
      return flattenCategories(result.data || []);
    },
    addCategory: (name) => call('POST', '/categories', { body: { name, slug: 'category-' + Date.now() } }),
    updateCategory: (id, data) => call('PUT', '/categories', { body: { id: Number(id), ...data } }),
    deleteCategory: (id) => call('DELETE', '/categories', { body: { id: Number(id) } }),
  };
})();


/* اتصال تکمیلی صفحه‌های پنل به endpointهای مستندشده بک‌اند */
(function () {
  const g = (path, query) => API.request(path, { method: 'GET', query });
  const send = (method, path, body, query) => API.request(path, { method, body, query });
  const arr = (r) => Array.isArray(r?.data) ? r.data : (Array.isArray(r?.items) ? r.items : []);
  const unwrap = (r) => r?.data ?? r;
  const mapOrder = (o = {}) => ({
    ...o, id: Number(o.id),
    customer: { name: o.customer_name || o.shipping_fullname || '—', mobile: o.customer_mobile || o.shipping_mobile || '' },
    payment_status: o.payment_status || 'unpaid', status: o.status || 'pending',
    shipping_cost: Number(o.shipping_cost || 0), created_at: o.created_at || '',
    items: (Array.isArray(o.items) ? o.items : (Array.isArray(o.order_items) ? o.order_items : [])).map(i => ({...i, price:Number(i.unit_price ?? i.price ?? 0), qty:Number(i.quantity ?? i.qty ?? 1), name:i.product_name || i.name || ''}))
  });
  API.getStats = async () => {
    const r = await g('/admin', { dashboard: 'true' }); const d = unwrap(r) || {};
    return { customers:Number(d.total_users ?? d.customers ?? 0), products:Number(d.total_products ?? d.products ?? 0), sales:Number(d.total_revenue ?? d.sales ?? 0), orders:Number(d.total_orders ?? d.orders ?? 0), ...d };
  };
  API.getOrders = async (q = {}) => {
    const r = await g('/order', { page:q.page || 1, per_page:q.limit || 20, status:q.status, user_id:q.user_id });
    const raw = arr(r); const items = raw.map(mapOrder);
    const counts = r.counts || {all:Number(r.total ?? items.length), paid:items.filter(x=>x.payment_status==='paid').length, pending:items.filter(x=>x.payment_status==='unpaid').length, completed:items.filter(x=>x.status==='delivered').length};
    return {items, total:Number(r.pagination?.total ?? r.meta?.total ?? r.total ?? items.length), counts};
  };
  API.getOrder = async id => mapOrder(unwrap(await g('/order', {id})) || {});
  API.updateOrderStatus = (id, status, note='') => send('PUT','/order',{id:Number(id),status,note});
  API.getStore = async () => {
    const keys=['site_name','contact_mobile','contact_phone','instagram','telegram','whatsapp','store_address','rubika','neshan_link','balad_link','location_image'];
    const values=await Promise.all(keys.map(async key=>{try{const r=await API.getSetting(key);const d=unwrap(r);return [key,d?.value ?? d?.data?.value ?? d?.[key] ?? ''];}catch(_){return [key,''];}}));
    const flat=Object.fromEntries(values);
    return {name:flat.site_name||'',phone:flat.contact_phone||flat.contact_mobile||'',instagram:flat.instagram||'',telegram:flat.telegram||'',whatsapp:flat.whatsapp||'',rubika:flat.rubika||'',address:flat.store_address||'',neshan:flat.neshan_link||'',balad:flat.balad_link||'',locationImage:flat.location_image||''};
  };
  API.updateStore = async data => {
    const mapped={site_name:data.name,contact_mobile:data.phone,contact_phone:data.phone,instagram:String(data.instagram||'').replace(/^@/,''),telegram:String(data.telegram||'').replace(/^@/,''),whatsapp:data.whatsapp,store_address:data.address,rubika:data.rubika,neshan_link:String(data.neshan||'').trim(),balad_link:String(data.balad||'').trim()};
    const existing={}, missing=[];
    for(const [key,value] of Object.entries(mapped)){if(value===undefined)continue;try{const r=await API.getSetting(key);const d=unwrap(r);if(d && (d.value!==undefined || d[key]!==undefined))existing[key]=value;else if(value!=='')missing.push([key,value]);}catch(_){if(value!=='')missing.push([key,value]);}}
    if(Object.keys(existing).length) await send('PUT','/settings',existing);
    for(const [key,value] of missing) await API.createSetting({key,value:String(value),group:'general'});
    return {status:true};
  };
  // عکس موقعیت فروشگاه (آپلود امن سمت سرور: فقط JPG/PNG/WEBP تا ۳ مگابایت)
  API.uploadLocationImage = file => { const fd=new FormData(); fd.append('location_image',file); return send('POST','/settings-location-image',fd); };
  API.deleteLocationImage = () => send('DELETE','/settings-location-image');
  API.assetUrl = path => path ? new URL(String(path).replace(/^\/+/,''), new URL(APP_CONFIG.API_BASE_URL, location.href)).href : '';
  API.getReview = async id => unwrap(await g('/reviews',{id:Number(id)}));
  API.getReview = async id => unwrap(await g('/reviews',{id:Number(id)}));
  API.getReviews = async q => { const r=await g('/reviews',{page:q?.page||1,per_page:q?.limit||5}); const items=arr(r).map(x=>({ ...x, text:x.comment || x.text || '', visible:(x.status || 'pending')==='approved', product:{ name:x.product_name || '', code:x.product_slug || '', image:Array.isArray(x.product_images)?x.product_images[0]:(typeof x.product_images==='string'?(()=>{try{return JSON.parse(x.product_images||'[]')[0]||''}catch(_){return ''}})():'') }, customer:{ name:x.user_name || '' } })); return {items,total:Number(r.meta?.total ?? r.total ?? items.length)}; };
  API.updateReview = (id, data) => send('PUT','/reviews',{id:Number(id),status:(data?.visible ?? data)==='approved' || data?.visible===true ? 'approved' : (data?.visible===false || data===false ? 'rejected' : (data?.status || data))});
  API.deleteReview = id => send('DELETE','/reviews',{id:Number(id)});
  API.getUsers = async q => { const r=await g('/users',{page:q?.page||1,per_page:q?.limit||20,search:q?.q||'',is_active:q?.is_active}); const items=arr(r).map(x=>({...x,phone:x.mobile || x.phone || '',active:x.status ? x.status==='فعال' : Number(x.is_active ?? x.active ?? 1)===1,created_at:x.registered_at || x.created_at || ''})); return {items,total:Number(r.pagination?.total ?? r.meta?.total ?? r.total ?? items.length)}; };
  API.getUser = async id => { const x=unwrap(await g('/users',{user_id:Number(id)})) || {}; return {...x,phone:x.mobile || x.phone || '',active:x.status ? x.status==='فعال' : true,address:x.full_address || x.address || '',created_at:x.joined_at || x.created_at || '',recent_orders:Array.isArray(x.recent_orders)?x.recent_orders:[]}; };
  API.updateUser = (id,data) => { if (Object.prototype.hasOwnProperty.call(data,'active')) return send('POST','/users',{user_id:Number(id),is_active:data.active?1:0}); const payload={...data,user_id:Number(id)}; if (data.phone != null) {payload.mobile=data.phone; delete payload.phone;} if (data.address != null) {payload.full_address=data.address; delete payload.address;} return send('PATCH','/users',payload); };
  API.deleteUser = id => send('DELETE','/users',{user_id:Number(id)});
  API.getUserStats = async () => { const r=unwrap(await g('/users',{stats:'true'}))||{}; return {total:r.total_users ?? r.total ?? 0,active:r.active_users ?? r.active ?? 0,new:r.new_this_month ?? r.new_users_24h ?? r.new ?? 0}; };
  API.getAdmins = async () => arr(await g('/admin-users')).map(x=>({...x,phone:x.mobile || '',active:Number(x.is_active ?? 1)===1}));
  API.createAdmin = data => send('POST','/admin-users',{add_admin:true,...data,mobile:data.mobile || data.phone || ''});
  API.updateAdmin = (id,data) => send('POST','/admin-users',{admin_id:Number(id),update_permissions:true,...data,is_active:data.active ?? data.is_active});
  API.deleteAdmin = id => send('DELETE','/admin-users',{id:Number(id)});
  API.changePassword = data => send('POST','/admin-users',{change_password:true,old_password:data.old_password || data.current_password,new_password:data.new_password});
  API.getAccounting = async q => unwrap(await g('/accounting',q||{dashboard:'true'}));
  API.getAccountingTransaction = async id => unwrap(await g('/accounting',{id:Number(id)}));
  API.getAccountingReport = async (from,to) => unwrap(await g('/accounting',{report:'true',from,to}));
  API.getAccountingTransactions = async q => {
    const r = await g('/accounting', q || {});
    const raw = Array.isArray(r?.data?.transactions) ? r.data.transactions : (Array.isArray(r?.transactions) ? r.transactions : arr(r));
    const totals = r?.data && !Array.isArray(r.data) ? r.data : r;
    return {
      items: raw.map(x => ({...x, id:Number(x.id), type:x.type || 'expense', title:x.title || x.description || '', amount:Number(x.amount || 0), date:x.transaction_date || x.date || ''})),
      total:Number(r.pagination?.total ?? r.total ?? raw.length),
      total_income: totals?.total_income ?? r.total_income ?? null,
      total_expense: totals?.total_expense ?? r.total_expense ?? null,
      net: totals?.net ?? r.net ?? null,
    };
  };
  API.createAccountingTransaction = data => send('POST','/accounting',{type:data.type,title:data.title,description:data.description || '',amount:Number(data.amount),transaction_date:data.date});
  API.updateAccountingTransaction = (id,data) => send('PATCH','/accounting',{id:Number(id),title:data.title,amount:Number(data.amount),transaction_date:data.date});
  API.deleteAccountingTransaction = id => send('DELETE','/accounting',{id:Number(id)});
  API.updateCategory = (id,data) => send('PUT','/categories',{id:Number(id),...data});
  API.getExpenseCategories = async () => arr(await g('/accounting',{categories:'true'}));
  API.getSetting = async key => unwrap(await g('/settings',{key}));
  API.createSetting = data => send('POST','/settings',data);
  API.updateShippingCost = value => send('PUT','/settings',{shipping_cost:String(value)});
  API.getBrand = async id => unwrap(await g('/brands',{id:Number(id)}));
  API.getSalesChart = async (days=30) => arr(await g('/admin',{chart:'true',days}));
  API.updateAdminProfile = data => send('POST','/admin-users',data);
  API.getAdminProfile = async () => { const r=await g('/admin-users',{profile:'true'}); return unwrap(r)||{}; };
  API.getBrands = async () => arr(await g('/brands'));
  API.createBrand = data => { const fd=new FormData(); Object.entries(data).forEach(([k,v])=>{if(k !== 'description' && v!==undefined&&v!==null&&v!=='') fd.append(k,v);}); return API.request('/brands',{method:'POST',body:fd}); };
  API.updateBrand = (id,data) => {
    const payload={id:Number(id),...data};
    if (typeof File !== 'undefined' && payload.logo instanceof File) {
      const fd=new FormData();
      Object.entries(payload).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='') fd.append(k,v);});
      return API.request('/brands',{method:'POST',body:fd});
    }
    return send('PUT','/brands',payload);
  };
  API.deleteBrand = id => send('DELETE','/brands',{id:Number(id)});
})();


/* دسته‌بندی‌ها همراه با عکس
   - افزودن: POST چندبخشی (multipart) با فیلد icon
   - ویرایش همراه با عکس جدید: POST با _method=PUT (PHP فایلِ درخواست PUT را نمی‌خواند؛ بک‌اند این را می‌پذیرد)
   - ویرایش بدون عکس جدید: PUT معمولی؛ برای حذف عکس icon:'' فرستاده می‌شود */
(function () {
  const slugify = (name) => {
    const ascii = String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return ascii || ('category-' + Date.now());
  };
  const isFile = (v) => typeof File !== 'undefined' && v instanceof File;

  API.categoryImageUrl = (path) => {
    if (!path) return '';
    if (/^(https?:|data:|blob:)/i.test(String(path))) return String(path);
    return new URL(String(path).replace(/^\/+/, ''), new URL(APP_CONFIG.API_BASE_URL, location.href)).href;
  };

  API.addCategory = (name, imageFile) => {
    const slug = slugify(name);
    if (!isFile(imageFile)) return API.request('/categories', { method: 'POST', body: { name, slug } });
    const form = new FormData();
    form.append('name', name);
    form.append('slug', slug);
    form.append('icon', imageFile);
    return API.request('/categories', { method: 'POST', body: form });
  };

  API.updateCategory = (id, data = {}) => {
    const name = data.name, slug = data.slug || slugify(name);
    if (isFile(data.image)) {
      const form = new FormData();
      form.append('_method', 'PUT');
      form.append('id', String(Number(id)));
      form.append('name', name);
      form.append('slug', slug);
      form.append('icon', data.image);
      return API.request('/categories', { method: 'POST', body: form });
    }
    const body = { id: Number(id), name, slug };
    if (data.removeImage) body.icon = '';
    return API.request('/categories', { method: 'PUT', body });
  };
})();
