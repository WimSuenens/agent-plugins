const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const setMenu = open => {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
};
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

const note = document.querySelector('.lang-note');
document.querySelectorAll('.lang button').forEach(button => button.addEventListener('click', () => {
  note.textContent = button.lang === 'nl' ? 'Deze pagina is er alleen in het Engels.' : '';
}));

const copied = document.createElement('p');
copied.className = 'visually-hidden';
copied.setAttribute('role', 'status');
document.body.append(copied);

document.querySelectorAll('.copy').forEach(button => button.addEventListener('click', async () => {
  const code = button.closest('.code').querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = copied.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(code);
    button.textContent = copied.textContent = 'Selected, press Ctrl or Cmd + C';
  }
  setTimeout(() => { button.textContent = 'Copy'; copied.textContent = ''; }, 2500);
}));
