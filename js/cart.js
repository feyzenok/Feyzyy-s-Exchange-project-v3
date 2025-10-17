// cart.js — логика страницы корзины и модалки оплаты
(function(){
  'use strict';

  const STORAGE_KEY = 'fy_cart_v1';

  function qs(s){ return document.querySelector(s); }
  function qsa(s){ return Array.from(document.querySelectorAll(s)); }

  function loadCart(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch(e){ return {}; }
  }
  function saveCart(cart){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
    catch(e){}
  }

  function formatPrice(n){
    const num = Number(n) || 0;
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
  }

  function parsePriceFromProductItem(item){
    return Number(item.price) || 0;
  }

  // Отрисовка корзины
  function renderCart(){
    const root = qs('#fy-cart-root');
    if(!root) return;
    const cart = loadCart();
    const entries = Object.values(cart);
    root.innerHTML = '';

    if(entries.length === 0){
      root.innerHTML = '<div id="fy-cart-empty" style="color:#bdbdbd;padding:30px;text-align:center">Корзина пуста</div>';
      updateHeaderCount();
      return;
    }

    const list = document.createElement('div');
    list.className = 'fy-cart-items';

    entries.forEach(it => {
      const row = document.createElement('div');
      row.className = 'fy-cart-row';

      row.innerHTML = `
        <img src="${escapeHtml(it.img || './css/img/zzz.webp')}" alt="${escapeHtml(it.title)}">
        <div class="fy-cart-meta">
          <h4>${escapeHtml(it.title)}</h4>
          <p class="fy-cart-desc">${escapeHtml(it.title)}</p>
          <div class="fy-cart-price">${formatPrice(it.price)}</div>
        </div>
      `;

      // controls (qty and remove)
      const controls = document.createElement('div');
      controls.className = 'fy-cart-controls';

      const qty = document.createElement('div');
      qty.className = 'fy-qty-inline';
      const btnMinus = document.createElement('button');
      btnMinus.type = 'button';
      btnMinus.textContent = '−';
      const spanQty = document.createElement('span');
      spanQty.className = 'fy-qty-num';
      spanQty.textContent = String(it.qty || 0);
      const btnPlus = document.createElement('button');
      btnPlus.type = 'button';
      btnPlus.textContent = '+';

      btnMinus.addEventListener('click', function(){
        changeQty(it.id, -1);
        renderCart();
      });
      btnPlus.addEventListener('click', function(){
        changeQty(it.id, +1);
        renderCart();
      });

      qty.appendChild(btnMinus);
      qty.appendChild(spanQty);
      qty.appendChild(btnPlus);

      const remove = document.createElement('button');
      remove.className = 'fy-remove-btn';
      remove.type = 'button';
      remove.textContent = 'Удалить';
      remove.addEventListener('click', function(){
        removeItem(it.id);
        renderCart();
      });

      controls.appendChild(qty);
      controls.appendChild(remove);

      row.appendChild(controls);
      list.appendChild(row);
    });

    // footer: total + buttons
    const footer = document.createElement('div');
    footer.className = 'fy-cart-summary';

    const totalDiv = document.createElement('div');
    totalDiv.className = 'fy-total';
    const totalSum = entries.reduce((s,i)=> s + (Number(i.price)||0) * (Number(i.qty)||0), 0);
    totalDiv.textContent = 'Итого: ' + formatPrice(totalSum);

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '10px';
    const btnClear = document.createElement('button');
    btnClear.className = 'fy-action-btn';
    btnClear.type = 'button';
    btnClear.textContent = 'Очистить корзину';
    btnClear.addEventListener('click', function(){
      if(confirm('Очистить корзину?')){ clearCart(); renderCart(); }
    });

    const btnCheckout = document.createElement('button');
    btnCheckout.className = 'fy-action-btn';
    btnCheckout.type = 'button';
    btnCheckout.textContent = 'Оформить заказ';
    btnCheckout.addEventListener('click', openCheckoutModal);

    actions.appendChild(btnClear);
    actions.appendChild(btnCheckout);

    footer.appendChild(totalDiv);
    footer.appendChild(actions);

    root.appendChild(list);
    root.appendChild(footer);

    updateHeaderCount();
  }

  function changeQty(id, delta){
    const cart = loadCart();
    if(!cart[id]) return;
    cart[id].qty = Math.max(0, (Number(cart[id].qty)||0) + delta);
    if(cart[id].qty === 0) delete cart[id];
    saveCart(cart);
  }

  function removeItem(id){
    const cart = loadCart();
    if(cart[id]) delete cart[id];
    saveCart(cart);
  }

  function clearCart(){
    saveCart({});
    updateHeaderCount();
  }

  function updateHeaderCount(){
    const el = document.getElementById('cart-count');
    if(!el) return;
    const cart = loadCart();
    const total = Object.values(cart).reduce((s,it)=> s + (it.qty||0), 0);
    el.textContent = String(total);
  }

  // Checkout modal
  function openCheckoutModal(){
    const cart = loadCart();
    if(Object.keys(cart).length === 0){
      alert('Корзина пуста');
      return;
    }

    // backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'fy-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'fy-modal';

    modal.innerHTML = `
      <h3>Оформление заказа</h3>
      <div style="color:var(--muted);font-size:0.95rem">Введите данные для оформления.для обратной связи это необходимо.</div>

      <div class="fy-form-row">
        <div class="fy-field">
          <label for="fy-name">Имя</label>
          <input id="fy-name" type="text" placeholder="Кульметов Богдан" />
        </div>
        <div class="fy-field">
          <label for="fy-phone">Номер телефона</label>
          <input id="fy-phone" type="text" placeholder="+7 (701) 959-21-98" />
        </div>
      </div>

      <div class="fy-form-row" style="margin-top:12px;">
        <div class="fy-field">
          <label for="fy-card">Номер карты</label>
          <input id="fy-card" type="text" maxlength="19" placeholder="7777 8888 9999 0000" />
        </div>
        <div class="fy-field">
          <label for="fy-exp">Срок (MM/YY)</label>
          <input id="fy-exp" type="text" maxlength="5" placeholder="05/28" />
        </div>
      </div>

      <div class="fy-form-row" style="margin-top:12px;">
        <div class="fy-field" style="flex:0 0 160px;">
          <label for="fy-cvv">CVV (3 цифры)</label>
          <input id="fy-cvv" type="text" maxlength="3" placeholder="123" />
        </div>
        <div style="flex:1"></div>
      </div>

      <div class="fy-modal-actions">
        <button class="fy-btn-cancel" id="fy-cancel" type="button">Отмена</button>
        <button class="fy-btn-confirm" id="fy-confirm" type="button">Оплатить</button>
      </div>
    `;

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    // handlers
    backdrop.addEventListener('click', function(e){
      if(e.target === backdrop) backdrop.remove();
    });

    const elCancel = backdrop.querySelector('#fy-cancel');
    const elConfirm = backdrop.querySelector('#fy-confirm');
    if(elCancel) elCancel.addEventListener('click', ()=> backdrop.remove());
    if(elConfirm) elConfirm.addEventListener('click', function(){
      const name = String(backdrop.querySelector('#fy-name')?.value || '').trim();
      const card = String(backdrop.querySelector('#fy-card')?.value || '').replace(/\s+/g,'');
      const exp = String(backdrop.querySelector('#fy-exp')?.value || '').trim();
      const cvv = String(backdrop.querySelector('#fy-cvv')?.value || '').trim();

      // Валидация
      if(!name){
        alert('Введите имя');
        return;
      }
      if(!/^\d{12,19}$/.test(card)){
        alert('Введите корректный номер карты (12–19 цифр)');
        return;
      }
      if(!/^\d{2}\/\d{2}$/.test(exp)){
        alert('Срок в формате MM/YY');
        return;
      }
      if(!/^\d{3}$/.test(cvv)){
        alert('CVV — 3 цифры');
        return;
      }

      // Успех
      backdrop.querySelector('.fy-modal').innerHTML = `
        <div class="fy-success">
          <h4>Спасибо, ${escapeHtml(name)}!</h4>
          <p>Ваш заказ принят. С вами свяжутся для подтверждения и доставки.</p>
          <div style="margin-top:14px"><button class="fy-action-btn" id="fy-close-ok" type="button">Закрыть</button></div>
        </div>
      `;
      const btnClose = backdrop.querySelector('#fy-close-ok');
      if(btnClose) btnClose.addEventListener('click', function(){
        clearCartAndClose(backdrop);
      });
    });
  }

  function clearCartAndClose(backdrop){
    saveCart({});
    updateHeaderCount();
    if(backdrop && backdrop.remove) backdrop.remove();
    renderCart();
  }

  function escapeHtml(str){
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  }

  // init
  document.addEventListener('DOMContentLoaded', function(){
    renderCart();
    updateHeaderCount();
  });

})();
