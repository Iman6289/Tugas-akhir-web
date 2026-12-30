const ONGKIR = 10000;
const clean = t => t.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

$('method').onchange = () => {
  const cash = $('method').value === 'cash';
  $('cashBox').hidden = !cash;
  $('bankBox').hidden = cash;
  $('status').textContent = '';
};

$('checkout').onclick = () => {
  const items = Object.entries(cart);
  const address = $('ship').value.trim();
  const cash = $('method').value === 'cash';
  const subtotal = items.reduce((t, [i, q]) => t + products[i][2] * q, 0);
  const total = subtotal + ONGKIR;
  const paid = Number($('paid').value);
  if (!items.length) return;
  if (!address) return $('status').textContent = 'Isi alamat pengiriman dulu.';
  if (cash && paid < total) return $('status').textContent = 'Uang kurang. Total dengan ongkir: ' + rupiah(total);

  const now = new Date();
  const number = 'KS-' + now.getTime().toString().slice(-8);
  const row = (a, b) => `<div class="row"><span>${a}</span><span>${b}</span></div>`;

  $('slip').innerHTML = `
    <h3>KEBUN SEGAR</h3>
    <p class="mid">Jl. Contoh Buah No. 10, Kota Anda</p><hr>
    ${row('No. pesanan', number)}
    ${row('Tanggal', now.toLocaleString('id-ID'))}
    ${row('Pelanggan', clean($('name').textContent))}
    <p>Kirim ke: ${clean(address)}</p><hr>
    ${items.map(([i, q]) => row(`${products[i][0]} ${q} kg × ${rupiah(products[i][2])}`, rupiah(products[i][2] * q))).join('')}
    <hr>
    ${row('Subtotal', rupiah(subtotal))}
    ${row('Ongkos kirim', rupiah(ONGKIR))}
    <b>${row('TOTAL', rupiah(total))}</b><hr>
    ${cash
      ? row('Pembayaran', 'Tunai di tempat') + row('Uang disiapkan', rupiah(paid)) + row('Kembalian', rupiah(paid - total)) + row('Status', 'BELUM DIBAYAR')
      : row('Pembayaran', 'Transfer ' + $('bank').value) + row('No. rekening', '000-000-0000 (contoh)') + row('Atas nama', 'Kebun Segar') + row('Status', 'MENUNGGU TRANSFER')}
    <p class="mid">Struk simulasi, bukan bukti pembayaran.<br>Terima kasih sudah berbelanja!</p>`;

  cart = {};
  showCart();
  $('ship').value = $('paid').value = '';
  $('status').textContent = 'Pesanan ' + number + ' dibuat.';
  $('receipt').showModal();
};
