// مسیریابی ساده‌ی hash: #/orders  #/orders/126  #/products  #/products/new  #/products/12
(function () {
  const root = document.getElementById('admin-app');
  // نسخه‌ی نمونه: ورود با ایمیل و رمز لازم نیست و پنل مستقیم باز می‌شود
  Shell.mount(root);
  Views.soon = { render(el) { Shell.setHeader('به‌زودی', 'این بخش هنوز ساخته نشده است'); el.innerHTML = UI.empty('این بخش به‌زودی اضافه می‌شود'); } };

  function route() {
    const [name = 'dashboard', id] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const old = document.getElementById('view'), el = document.createElement('div');
    el.id = 'view'; old.replaceWith(el);            // هر صفحه یک کانتینر تازه می‌گیرد (بدون event listener قدیمی)
    Shell.setActive(name);
    try {
      (Views[name] || Views.soon).render(el, { id, section: name === 'accounting' ? id : null });
    } catch (error) {
      console.error('Admin page render failed:', error);
      el.innerHTML = '<section class="card" style="margin:20px;padding:24px"><h2>خطا در بارگذاری این بخش</h2><p>کد این صفحه با خطا روبه‌رو شد. کنسول مرورگر را برای جزئیات بررسی کنید.</p></section>';
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
