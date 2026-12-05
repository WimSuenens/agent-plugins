(() => {
  const menu = document.querySelector('.menu');
  const side = document.querySelector('.side');
  const setMenu = open => {
    side.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setMenu(!side.classList.contains('open')));
  side.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (side.classList.contains('open')) { setMenu(false); menu.focus(); }
    document.querySelector('.lang-note').textContent = '';
  });

  const note = document.querySelector('.lang-note');
  let noteTimer;
  document.querySelector('.lang').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    clearTimeout(noteTimer);
    note.textContent = b.lang === 'nl' ? 'Dutch pages are not available yet.' : '';
    noteTimer = setTimeout(() => { note.textContent = ''; }, 5000);
  });

  document.querySelectorAll('.copy').forEach(button => {
    const figure = button.closest('figure');
    let timer;
    button.addEventListener('click', async () => {
      const lines = [...figure.querySelectorAll('pre span')];
      const text = lines.map(l => l.textContent).join('\n');
      const status = document.getElementById('copy-status');
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied';
        button.dataset.state = 'done';
        status.textContent = 'Copied to the clipboard.';
      } catch {
        getSelection().selectAllChildren(figure.querySelector('pre'));
        button.textContent = 'Selected';
        status.textContent = 'Copying was blocked. The command is selected; copy it with your keyboard.';
      }
      timer = setTimeout(() => { button.textContent = 'Copy'; delete button.dataset.state; status.textContent = ''; }, 2500);
    });
  });

  const links = [...document.querySelectorAll('.stops a')];
  if (!links.length) return;
  const targets = links.map(a => document.getElementById(a.hash.slice(1)));
  const spy = () => {
    let current = 0;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .35) current = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = targets.length - 1;
    links.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', spy);
  spy();
})();
