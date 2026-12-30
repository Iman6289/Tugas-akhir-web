let filter = '', timer;
function applyFilter() {
  document.querySelectorAll('.card').forEach(card => {
    card.hidden = !!filter && !filter.split(',').includes(card.querySelector('h3').textContent);
  });
}
document.querySelectorAll('.chip').forEach(chip => chip.onclick = () => {
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === chip));
  filter = chip.dataset.f;
  applyFilter();
});
new MutationObserver(applyFilter).observe($('products'), {childList: true});

// Notifikasi saat buah ditambahkan
const oldChange = change;
change = (i, n) => {
  oldChange(i, n);
  if (n < 0) return;
  $('toast').textContent = `${products[i][1]} ${products[i][0]} masuk keranjang`;
  $('toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('show'), 1800);
};
