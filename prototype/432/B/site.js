(function () {
  var button = document.querySelector('.menu-button');
  var tree = document.getElementById('tree');
  function setMenu(open) {
    button.setAttribute('aria-expanded', String(open));
    tree.classList.toggle('is-open', open);
  }
  button.addEventListener('click', function () {
    setMenu(button.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && tree.classList.contains('is-open')) {
      setMenu(false);
      button.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (!tree.contains(e.target) && !button.contains(e.target)) setMenu(false);
  });
  tree.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !tree.contains(e.relatedTarget) && e.relatedTarget !== button) setMenu(false);
  });

  var status = document.getElementById('status');
  document.querySelectorAll('.copy').forEach(function (copy) {
    var code = copy.parentNode.querySelector('code');
    var label = copy.querySelector('.copy__label');
    var timer;
    function show(text, done) {
      clearTimeout(timer);
      label.textContent = text;
      copy.classList.toggle('is-done', done);
      status.textContent = text;
      timer = setTimeout(function () {
        label.textContent = 'Copy';
        copy.classList.remove('is-done');
        status.textContent = '';
      }, 2000);
    }
    function select() {
      var range = document.createRange();
      range.selectNodeContents(code);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      show('Selected', false);
    }
    copy.addEventListener('click', function () {
      if (!navigator.clipboard) return select();
      navigator.clipboard.writeText(code.textContent).then(function () { show('Copied', true); }, select);
    });
  });

  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (!links.length) return;
  var steps = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function mark() {
    var current = 0;
    steps.forEach(function (step, i) {
      if (step.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = steps.length - 1;
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', mark);
  mark();
})();
