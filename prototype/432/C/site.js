const menu = document.querySelector('.menu');
const side = document.getElementById('sidenav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  side.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && side.classList.contains('open')) { setMenu(false); menu.focus(); }
});

const toast = document.querySelector('.toast');
const langs = document.querySelectorAll('.lang button');
let timer;
langs.forEach((b) => b.addEventListener('click', () => {
  clearTimeout(timer);
  if (b.lang === 'en') { toast.textContent = ''; return; }
  toast.textContent = 'Dutch pages are not available yet.';
  timer = setTimeout(() => { toast.textContent = ''; }, 4000);
}));

document.querySelectorAll('.copy').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const lines = [...btn.closest('.code').querySelectorAll('.ln')];
    try {
      await navigator.clipboard.writeText(lines.map((l) => l.textContent).join('\n'));
      btn.textContent = 'Copied';
      toast.textContent = 'Copied to clipboard.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(btn.closest('.code').querySelector('code'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      btn.textContent = 'Selected';
      toast.textContent = 'Text selected. Copy it with your keyboard.';
    }
    setTimeout(() => { btn.textContent = 'Copy'; toast.textContent = ''; }, 2000);
  });
});

const links = [...document.querySelectorAll('.toc a')];
if (links.length) {
  const sections = links.map((a) => document.querySelector(a.hash));
  const spy = () => {
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    links.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', spy, { passive: true });
  spy();
}
