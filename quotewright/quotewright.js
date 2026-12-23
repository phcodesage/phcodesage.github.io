// The little docket in the hero: the same whole-cent sums as the real app.
const docket = document.getElementById('docket');
const extra = docket.querySelector('input');
const money = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

function add() {
  const row = extra.closest('li');
  row.classList.toggle('off', !extra.checked);
  const subtotal = [...docket.querySelectorAll('li:not(.off)')].reduce((sum, li) => sum + Number(li.dataset.cents), 0);
  const gst = Math.floor((subtotal + 5) / 10);
  docket.querySelector('#gst').textContent = money.format(gst / 100);
  docket.querySelector('#total').textContent = money.format((subtotal + gst) / 100);
}

extra.addEventListener('change', add);
docket.addEventListener('submit', (event) => {
  event.preventDefault();
  docket.dataset.state = 'accepted';
  extra.disabled = true;
  docket.querySelector('#after').textContent = 'Accepted. In the app, it’s now a job waiting for a day.';
});
add();
