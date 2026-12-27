const list = document.querySelector('.term ol');
const rows = [...list.children];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let timers = [];
function play() {
  timers.forEach(clearTimeout); timers = [];
  rows.forEach(r => r.classList.add('wait'));
  let t = 300;
  rows.forEach(r => { timers.push(setTimeout(() => r.classList.remove('wait'), t)); t += 380 + (r.dataset.slow ? 900 : 0); });
}
const btn = document.querySelector('.term button');
btn.hidden = still;
btn.addEventListener('click', play);
if (!still) play();
