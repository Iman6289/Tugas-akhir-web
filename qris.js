// Pembayaran QRIS. Muat PALING AKHIR, setelah keranjang.js
(() => {
  const FILE = 'qris.png'; // foto QRIS toko Anda
  const method = $('method'), button = $('checkout');
  method.add(new Option('QRIS (scan)', 'qris'));
  $('bankBox').insertAdjacentHTML('afterend', `
    <div id="qrisBox" hidden>
      <div class="qhead"><b>TOKOH BUAH SEGAR</b><small>NMID: ID1026678519442</small></div>
      <p>Total bayar</p><strong id="qrisTotal"></strong>
      <button type="button" id="copy">Salin nominal</button>
      <img id="qrisImg" src="${FILE}" alt="QRIS Tokoh Buah Segar">
      <small>Ketuk gambar untuk memperbesar</small>
      <a href="${FILE}" download="qris-buah-segar.png">Simpan gambar QRIS</a>
      <ol><li>Scan dengan GoPay, m-banking, atau e-wallet. Jika memakai satu HP, simpan gambar lalu pilih dari galeri di aplikasi.</li>
      <li>Pastikan nama penerima <b>TOKOH BUAH SEGAR</b>.</li><li>Isi nominal sesuai total, lalu bayar.</li></ol>
      <label class="agree"><input type="checkbox" id="done"> Saya sudah membayar</label>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="zoom"><img src="${FILE}" alt="QRIS diperbesar"><button type="button">Tutup</button></dialog>`);
  document.head.insertAdjacentHTML('beforeend', `<style>
    #qrisBox{text-align:center;border:2px solid #00b3e3;border-radius:16px;overflow:hidden;margin:10px 0;padding-bottom:14px}
    #qrisBox[hidden],#keranjang:not(.pay)>#qrisBox{display:none}
    .qhead{background:#00b3e3;color:#fff;padding:12px;display:grid;margin-bottom:10px}
    #qrisTotal{display:block;font-size:30px;color:#fe2c55}
    #copy{padding:6px 14px;font-size:13px}
    #qrisImg{display:block;width:92%;max-width:360px;margin:12px auto 4px;cursor:zoom-in}
    #qrisBox a{display:block;margin-top:6px;color:#0077a8;font-weight:bold}
    #qrisBox ol{text-align:left;padding:10px 16px 0 34px;line-height:1.6}
    #qrisBox li{display:list-item;border:0;padding:0}
    #qrisBox .agree{display:flex;justify-content:center;gap:8px;margin:12px}
    .agree input{width:20px;height:20px}
    #zoom{padding:10px;width:min(560px,96%)}
    #zoom img{display:block;max-width:100%;max-height:80vh;margin:0 auto 8px}
    .pay>#checkout{position:sticky;bottom:10px}
  </style>`);
  $('qrisImg').onerror = () => $('qrisImg').replaceWith('Gambar qris.png belum ada di folder program.');
  $('qrisImg').onclick = () => $('zoom').showModal();
  $('zoom').querySelector('button').onclick = () => $('zoom').close();
  $('copy').onclick = async () => {
    const angka = $('qrisTotal').textContent.replace(/\D/g, '');
    try { await navigator.clipboard.writeText(angka); $('copy').textContent = 'Tersalin'; }
    catch { $('copy').textContent = 'Ketik manual: ' + angka; }
  };

  function update() {
    $('cashBox').hidden = method.value !== 'cash';
    $('bankBox').hidden = method.value !== 'transfer';
    $('qrisBox').hidden = method.value !== 'qris';
    // Total mengikuti buah yang dicentang di keranjang
    const sum = Object.entries(cart)
      .filter(([i]) => document.querySelector(`#cart input[data-i="${i}"]`)?.checked ?? true)
      .reduce((t, [i, q]) => t + products[i][2] * q, 0);
    $('qrisTotal').textContent = rupiah(sum + ONGKIR);
    $('status').textContent = '';
    $('done').checked = false;
    $('copy').textContent = 'Salin nominal';
  }
  method.onchange = update;
  $('next')?.addEventListener('click', update);

  const pay = button.onclick;
  button.onclick = () => {
    if (method.value === 'qris' && !$('done').checked)
      return $('status').textContent = 'Bayar dulu, lalu centang "Saya sudah membayar".';
    pay();
    if (method.value !== 'qris' || !$('receipt').open) return;
    // Sesuaikan isi struk untuk QRIS
    $('slip').querySelectorAll('.row').forEach(row => {
      const [label, value] = row.children;
      if (label.textContent === 'Pembayaran') value.textContent = 'QRIS - TOKOH BUAH SEGAR';
      if (label.textContent === 'Status') value.textContent = 'MENUNGGU KONFIRMASI';
      if (['No. rekening', 'Atas nama'].includes(label.textContent)) row.remove();
    });
  };
})();
