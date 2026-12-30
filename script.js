const $ = id => document.getElementById(id);
const products = [
  ['Apel','🍎',35000,'#e5383b'], ['Jeruk','🍊',28000,'#fb8500'],
  ['Mangga','🥭',30000,'#ffb703'], ['Semangka','🍉',12000,'#2a9d4b'],
  ['Anggur','🍇',65000,'#7b2cbf'], ['Stroberi','🍓',80000,'#ff4d6d'],
  ['Pisang','🍌',22000,'#e9c400'], ['Nanas','🍍',15000,'#c98a00']
];
let cart = {}, register = false;
const memory = {};

// Simpan data; jika localStorage diblokir, pakai memori sementara
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return memory[key] ?? fallback; }
}
function save(key, value) {
  memory[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');

$('switch').onclick = () => {
  register = !register;
  $('authTitle').textContent = $('authBtn').textContent = register ? 'Daftar' : 'Masuk';
  $('switch').textContent = register ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar';
  $('msg').textContent = '';
};

$('authForm').onsubmit = e => {
  e.preventDefault();
  const u = $('user').value.trim(), p = $('pass').value;
  const users = load('users', {});
  const exists = Object.hasOwn(users, u);
  if (u.length < 3) return $('msg').textContent = 'Username minimal 3 karakter.';
  if (register) {
    if (exists) return $('msg').textContent = 'Username sudah dipakai, pilih yang lain.';
    users[u] = p;
    save('users', users);
  } else if (!exists || users[u] !== p) {
    return $('msg').textContent = 'Username atau password salah. Belum punya akun? Daftar dulu.';
  }
  enter(u);
};

function enter(u) {
  save('session', u);
  $('name').textContent = u;
  $('auth').hidden = true;
  $('shop').hidden = false;
  scrollTo(0, 0);
}
$('logout').onclick = () => { save('session', null); location.hash = ''; location.reload(); };

function showProducts(q = '') {
  $('products').innerHTML = products.map((p, i) => ({p, i}))
    .filter(({p}) => p[0].toLowerCase().includes(q.toLowerCase()))
    .map(({p, i}) => `<article class="card" style="--c:${p[3]}">
      <img src="foto/${p[0].toLowerCase()}.jpg" alt="${p[0]}"><h3>${p[0]}</h3>
      <p>${rupiah(p[2])} / kg</p>
      <button onclick="change(${i},1)">Tambah</button></article>`)
    .join('') || '<p>Buah tidak ditemukan. Coba nama lain.</p>';
}

function change(i, n) {
  cart[i] = (cart[i] || 0) + n;
  if (cart[i] <= 0) delete cart[i];
  $('status').textContent = '';
  showCart();
}

function showCart() {
  const items = Object.entries(cart);
  $('cart').innerHTML = items.map(([i, q]) => `<li>
    <span>${products[i][1]} ${products[i][0]} × ${q} kg</span>
    <span>${rupiah(products[i][2] * q)}
      <button onclick="change(${i},-1)" aria-label="Kurangi">−</button>
      <button onclick="change(${i},1)" aria-label="Tambah">+</button></span></li>`)
    .join('') || '<li>Keranjang masih kosong. Pilih buah dulu.</li>';
  $('total').textContent = rupiah(items.reduce((t, [i, q]) => t + products[i][2] * q, 0));
  $('count').textContent = items.reduce((t, [, q]) => t + q, 0);
  $('checkout').disabled = !items.length;
}

$('search').oninput = e => showProducts(e.target.value);
$('checkout').onclick = () => {
  if (!$('ship').value.trim()) return $('status').textContent = 'Isi alamat pengiriman dulu.';
  cart = {};
  showCart();
  $('status').textContent = '✅ Pesanan diterima (simulasi). Terima kasih!';
};

showProducts();
showCart();
const session = load('session', null);
if (session) enter(session);

// Ganti foto kecil dengan foto asli yang lebih tajam dari Wikipedia (perlu internet).
// Jika gagal, foto di folder "foto" tetap dipakai.
const wiki = ['Apple','Orange_(fruit)','Mango','Watermelon','Grape','Strawberry','Banana','Pineapple'];
const sharp = {};
function applyPhotos() {
  document.querySelectorAll('.card img').forEach(img => {
    const i = products.findIndex(p => p[0] === img.alt);
    if (sharp[i]) img.src = sharp[i];
  });
}
new MutationObserver(applyPhotos).observe($('products'), {childList: true});
wiki.forEach(async (title, i) => {
  try {
    const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + title);
    const data = await res.json();
    if (data.thumbnail) { sharp[i] = data.thumbnail.source; applyPhotos(); }
  } catch {}
});
