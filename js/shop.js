// shop.js — добавление товара в корзину (для страницы каталога)
(function () {
  'use strict';

  const STORAGE_KEY = 'fy_cart_v1';

  function qs(s){ return document.querySelector(s); }
  function qsa(s){ return Array.from(document.querySelectorAll(s)); }

  function parsePrice(text){
    if(!text) return 0;
    const digits = String(text).replace(/[^0-9]/g, '');
    return Number(digits) || 0;
  }

  // загрузка/сохранение корзины
  function loadCart(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch(e){ return {}; }
  }
  function saveCart(cart){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
    catch(e){}
  }

  // добавление товара: id, title, price, img
  function addToCartItem(item){
    if(!item || !item.id) return;
    const cart = loadCart();
    if(!cart[item.id]){
      cart[item.id] = { id: item.id, title: item.title || 'Товар', price: item.price||0, img: item.img||'', qty: 0 };
    }
    cart[item.id].qty = (cart[item.id].qty || 0) + 1;
    saveCart(cart);
    updateHeaderCartCount();
    // короткая анимация или уведомление можно тут добавить
  }

  // читаем карточки каталога и вешаем обработчик на .buy-button
  function wireBuyButtons(){
    const cards = qsa('#catalog .product-card');
    cards.forEach((card, idx) => {
      // присвоим id если нет
      if(!card.dataset.fyId) card.dataset.fyId = 'fy-' + (idx + 1);
      const id = card.dataset.fyId;
      const title = card.querySelector('h2')?.textContent?.trim() || ('Товар ' + (idx+1));
      const priceText = card.querySelector('.price')?.textContent || '';
      const price = parsePrice(priceText);
      const img = card.querySelector('img')?.getAttribute('src') || '';
      const btn = card.querySelector('.buy-button');
      if(!btn) return;
      if(btn.dataset.fyBound === '1') return; // защита от повторной привязки
      btn.dataset.fyBound = '1';
      btn.addEventListener('click', function(){
        addToCartItem({id, title, price, img});
        // короткое визуальное подтверждение — можно временно менять текст кнопки
        const old = btn.textContent;
        btn.textContent = 'Добавлено';
        setTimeout(()=> btn.textContent = old, 900);
      });
    });
  }

  // обновить счетчик в шапке если элемент есть: <span id="cart-count">0</span>
  function updateHeaderCartCount(){
    const el = document.getElementById('cart-count');
    if(!el) return;
    const cart = loadCart();
    const total = Object.values(cart).reduce((s,it)=>s + (it.qty||0), 0);
    el.textContent = String(total);
  }

  // init
  document.addEventListener('DOMContentLoaded', function(){
    wireBuyButtons();
    updateHeaderCartCount();
    // если карточки динамически добавляются, ты можешь вызвать window.FY_REINIT()
    window.FY_REINIT = function(){ wireBuyButtons(); updateHeaderCartCount(); };
  });

})();
