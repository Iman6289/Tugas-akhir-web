// Keranjang ala TikTok Shop. Muat PALING AKHIR, setelah script lain.
(() => {
  const box = $('keranjang'), list = $('cart'), button = $('checkout');
  const off = new Set(); // buah yang tidak dicentang
  let user = null;

  box.querySelector('h2').insertAdjacentHTML('beforebegin',
    '<div class="kh"><button type="button" id="back">←</button><b id="kt"></b><button type="button" id="close">✕</button></div>');
  box.insertAdjacentHTML('beforeend',
    '<div class="bar"><label><input type="checkbox" id="all"> Semua</label><span id="sum"></span><button type="button" id="next"></button></div>');
  document.body.insertAdjacentHTML('beforeend', '<div id="shade"></div>');
  box.parentElement.appendChild(box);

  const picked = () => Object.fromEntries(Object.entries(cart).filter(([i]) => !off.has(i)));
  const sumOf = c => Object.entries(c).reduce((t, [i, q]) => t + products[i][2] * q, 0);

  function view(paying) {
    box.classList.toggle('pay', paying);
    $('kt').textContent = paying ? 'Pembayaran' : 'Keranjang belanja';
    $('status').textContent = '';
  }
  function open(yes) {
    view(false);
    box.classList.toggle('open', yes);
    $('shade').classList.toggle('open', yes);
    document.body.style.overflow = yes ? 'hidden' : '';
  }

  showCart = () => {
    const items = Object.entries(cart), chosen = picked(), n = Object.keys(chosen).length;
    list.innerHTML = items.map(([i, q]) => {
      const [name, , price] = products[i];
      const card = document.querySelector(`.card img[alt="${name}"]`);
      return `<li>
        <input type="checkbox" data-i="${i}" ${off.has(i) ? '' : 'checked'} aria-label="Pilih ${name}">
        <img src="${card ? card.src : 'foto/' + name.toLowerCase() + '.jpg'}" alt="">
        <div class="info"><b>${name}</b><em>${rupiah(price)} / kg</em>
          <div class="qty"><button onclick="change(${i},-1)">−</button><span>${q}</span><button onclick="change(${i},1)">+</button></div>
        </div></li>`;
    }).join('') || '<li>Keranjang masih kosong. Yuk pilih buah.</li>';

    $('count').textContent = items.reduce((t, [, q]) => t + q, 0);
    $('total').textContent = rupiah(sumOf(chosen));
    if (typeof ONGKIR !== 'undefined') $('total').textContent += ' + ongkir ' + rupiah(ONGKIR);
    $('sum').textContent = rupiah(sumOf(chosen));
    $('next').textContent = `Checkout (${n})`;
    $('next').disabled = button.disabled = !n;
    $('all').checked = items.length > 0 && n === items.length;
    if (user) save('cart_' + user, cart);
  };

  list.onchange = e => {
    const i = e.target.dataset.i;
    e.target.checked ? off.delete(i) : off.add(i);
    showCart();
  };
  $('all').onchange = e => {
    Object.keys(cart).forEach(i => e.target.checked ? off.delete(i) : off.add(i));
    showCart();
  };
  $('next').onclick = () => view(true);
  $('back').onclick = () => view(false);
  $('close').onclick = $('shade').onclick = () => open(false);
  document.querySelector('a[href="#keranjang"]').onclick = e => { e.preventDefault(); open(true); };

  // Hanya buah yang dicentang yang dibayar; sisanya tetap tersimpan
  const pay = button.onclick;
  button.onclick = () => {
    const all = cart, chosen = picked();
    cart = chosen;
    pay();
    const success = cart !== chosen;
    cart = success ? Object.fromEntries(Object.entries(all).filter(([i]) => !(i in chosen))) : all;
    showCart();
    if (success) open(false);
  };

  // Keranjang disimpan per akun
  function restore(u) {
    user = u;
    cart = load('cart_' + u, {});
    showCart();
  }
  const oldEnter = enter;
  enter = u => { oldEnter(u); restore(u); };
  const session = load('session', null);
  if (session) restore(session); else showCart();
})();
