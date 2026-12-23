// The feedback layer of presentation.html; feedback.mjs puts it in the file. It runs in the browser, loads nothing
// and keeps everything in localStorage. A reader's text reaches the page only through textContent and value.
(function () {
  "use strict";
  var source = document.getElementById("brf-data");
  if (!source) return;
  var data = JSON.parse(source.textContent);
  var L = data.labels;
  var KEY = "branding-feedback:" + data.brand;
  var decisions = new Map(data.decisions.map(function (d) { return [d.id, d]; }));
  var items = [], forms = new Map(), order = [], slideFields = [], nameField, generalField, counter, message, showSheet;
  var dialog, parts = {}, current = -1, opener = null;
  var state = empty();

  function empty() { return { name: "", general: "", slides: {}, decisions: {} }; }
  function str(v) { return typeof v === "string" ? v : ""; }
  function oneLine(v) { return str(v).replace(/\s+/g, " ").trim(); }

  // Accepts the stored state and a downloaded file: both list decisions and slides, by id.
  function fromFile(file) {
    var next = empty();
    next.name = str(file.name);
    next.general = str(file.general);
    (Array.isArray(file.slides) ? file.slides : []).forEach(function (s) {
      if (s && str(s.comment)) next.slides[s.id] = s.comment;
    });
    (Array.isArray(file.decisions) ? file.decisions : []).forEach(function (d) {
      if (!d || !/^D\d+$/.test(d.id)) return;
      next.decisions[d.id] = {
        original: str(d.original),
        proposal: typeof d.proposal === "string" ? d.proposal : null,
        comment: str(d.comment),
        agree: d.agree === true,
        remove: d.remove === true
      };
    });
    return next;
  }

  function toFile() {
    var order = slideFields.map(function (f) { return f.id; });
    var slides = Object.keys(state.slides).filter(function (id) { return state.slides[id].trim(); });
    slides.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    var ids = Object.keys(state.decisions).filter(function (id) { return filled(state.decisions[id]); });
    ids.sort(function (a, b) { return Number(a.slice(1)) - Number(b.slice(1)); });
    return {
      format: "branding-feedback",
      formatVersion: 1,
      brand: data.brand,
      version: data.version,
      language: data.language,
      name: state.name.trim(),
      saved: new Date().toISOString(),
      general: state.general,
      slides: slides.map(function (id) {
        var slide = document.getElementById(id);
        var title = slide && slide.querySelector("h1, h2, h3");
        return { id: id, title: title ? oneLine(title.textContent) : "", comment: state.slides[id] };
      }),
      decisions: ids.map(function (id) {
        var e = state.decisions[id], d = decisions.get(id);
        return {
          id: id,
          section: d ? d.section : null,
          status: d ? d.status : null,
          original: e.original,
          proposal: e.proposal === null ? null : oneLine(e.proposal),
          comment: e.comment,
          agree: e.agree,
          remove: e.remove
        };
      })
    };
  }

  function filled(e) { return !!e && (e.proposal !== null || !!e.comment.trim() || e.agree || e.remove); }
  function judged(e) { return e.proposal !== null || e.agree || e.remove; }
  // A judgement that no longer applies: its text has changed, or the decision has been approved since.
  function stale(id) {
    var e = state.decisions[id], d = decisions.get(id);
    return !!e && judged(e) && (d.status !== "draft" || e.original !== d.text);
  }

  // A proposal that has become the decision's text is done with.
  function reconcile() {
    Object.keys(state.decisions).forEach(function (id) {
      var e = state.decisions[id], d = decisions.get(id);
      if (d && e.original !== d.text && e.proposal === d.text) {
        e.original = d.text;
        e.proposal = null;
        e.agree = false;
        e.remove = false;
      }
      if (!filled(e)) delete state.decisions[id];
    });
  }

  function load() {
    try {
      var stored = JSON.parse(window.localStorage.getItem(KEY));
      if (stored) state = fromFile(stored);
    } catch (error) {
      say(L.noStorage);
    }
    reconcile();
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(toFile()));
    } catch (error) {
      say(L.noStorage);
    }
  }

  function say(text) {
    if (!message) return;
    message.textContent = text;
    if (text) showSheet(true);
  }

  function entry(id) {
    var d = decisions.get(id);
    if (!state.decisions[id]) state.decisions[id] = { original: d.text, proposal: null, comment: "", agree: false, remove: false };
    return state.decisions[id];
  }

  // A new judgement is about the text on screen: what was said about an earlier text goes.
  function judge(id) {
    var e = entry(id), d = decisions.get(id);
    if (e.original !== d.text) {
      e.original = d.text;
      e.proposal = null;
      e.agree = false;
      e.remove = false;
    }
    return e;
  }

  function changed(id) {
    var e = state.decisions[id];
    if (e && !filled(e)) delete state.decisions[id];
    save();
    refresh(id);
    count();
  }

  function refresh(id) {
    var d = decisions.get(id), e = state.decisions[id];
    var old = stale(id);
    var proposal = e && !old ? e.proposal : null;
    var removed = !!e && !old && e.remove;
    items.forEach(function (item) {
      if (item.id !== id) return;
      var shown = proposal === null ? d.text : oneLine(proposal);
      item.text.textContent = shown;
      item.text.classList.toggle("brf-changed", proposal !== null);
      item.text.classList.toggle("brf-removed", removed);
      if (removed) item.text.setAttribute("data-brf-mark", L.removeMark);
      else if (proposal !== null) item.text.setAttribute("data-brf-mark", L.proposal);
      else item.text.removeAttribute("data-brf-mark");
      item.tag.classList.toggle("brf-filled", filled(e));
    });
    var form = forms.get(id);
    if (!form) return;
    setValue(form.comment, e ? e.comment : "");
    form.stale.hidden = !old;
    if (old) {
      form.staleText.textContent = e.original === d.text ? L.closed : L.earlier + " " + e.original;
      form.staleProposal.textContent = e.proposal === null ? (e.remove ? L.remove : L.agree) : e.proposal;
      if (form.useMine) form.useMine.hidden = e.proposal === null;
    }
    if (!form.change) return;
    setValue(form.change, proposal === null ? d.text : proposal);
    form.agree.checked = !!e && !old && e.agree;
    form.remove.checked = removed;
    form.restore.disabled = proposal === null;
  }

  // Leaves the field a reader is typing in alone, so the caret stays where it is.
  function setValue(field, value) { if (field !== document.activeElement && field.value !== value) field.value = value; }

  function count() {
    var n = Object.keys(state.decisions).filter(function (id) { return filled(state.decisions[id]); }).length;
    n += Object.keys(state.slides).filter(function (id) { return state.slides[id].trim(); }).length;
    if (state.general.trim()) n += 1;
    counter.textContent = n ? " (" + n + ")" : "";
  }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function field(label, control) {
    var el = make("label", "", label);
    el.appendChild(control);
    return el;
  }

  function area(rows) {
    var el = make("textarea");
    el.rows = rows;
    return el;
  }

  function button(text, onClick) {
    var el = make("button", "", text);
    el.type = "button";
    el.addEventListener("click", onClick);
    return el;
  }

  function check(label) {
    var input = make("input");
    input.type = "checkbox";
    var el = make("label", "brf-check");
    el.appendChild(input);
    el.appendChild(document.createTextNode(label));
    return { label: el, input: input };
  }

  // Keys typed in the layer must not move the slides.
  function quiet(el) { el.addEventListener("keydown", function (event) { event.stopPropagation(); }); }

  // The one form of a decision, shown in the dialog whichever tag of the decision opened it.
  function buildForm(id) {
    var d = decisions.get(id);
    var item = { id: id, comment: area(2) };
    var box = make("div", "brf-box");
    item.box = box;
    item.stale = make("div", "brf-stale");
    item.staleText = make("p");
    item.staleProposal = make("p");
    item.stale.appendChild(item.staleText);
    item.stale.appendChild(item.staleProposal);
    if (d.status === "draft") {
      item.useMine = button(L.useMine, function () {
        state.decisions[id].original = d.text;
        changed(id);
      });
      item.stale.appendChild(item.useMine);
    }
    item.stale.appendChild(button(L.discard, function () {
      var e = state.decisions[id];
      e.original = d.text;
      e.proposal = null;
      e.agree = false;
      e.remove = false;
      changed(id);
    }));
    box.appendChild(item.stale);
    if (d.status === "draft") {
      item.change = area(3);
      item.change.addEventListener("input", function () {
        var value = oneLine(item.change.value);
        judge(id).proposal = value && value !== d.text ? item.change.value : null;
        changed(id);
      });
      item.restore = button(L.restore, function () {
        judge(id).proposal = null;
        changed(id);
      });
      var agree = check(L.agree), remove = check(L.remove);
      item.agree = agree.input;
      item.remove = remove.input;
      item.agree.addEventListener("change", function () {
        judge(id).agree = item.agree.checked;
        if (item.agree.checked) state.decisions[id].remove = false;
        changed(id);
      });
      item.remove.addEventListener("change", function () {
        judge(id).remove = item.remove.checked;
        if (item.remove.checked) state.decisions[id].agree = false;
        changed(id);
      });
      box.appendChild(field(L.change, item.change));
      box.appendChild(item.restore);
      var checks = make("div");
      checks.appendChild(agree.label);
      checks.appendChild(remove.label);
      box.appendChild(checks);
    }
    item.comment.addEventListener("input", function () {
      var e = entry(id);
      if (e.original !== d.text && !judged(e)) e.original = d.text;
      e.comment = item.comment.value;
      changed(id);
    });
    box.appendChild(field(L.comment, item.comment));
    forms.set(id, item);
  }

  function buildItem(text) {
    var id = text.getAttribute("data-d");
    if (!decisions.get(id)) return;
    var wrap = make("div", "brf-wrap");
    text.parentNode.insertBefore(wrap, text);
    wrap.appendChild(text);
    var tag = button(id + " · " + L.feedback, function () { openDialog(id, tag); });
    tag.className = "brf-tag";
    tag.setAttribute("aria-haspopup", "dialog");
    wrap.appendChild(tag);
    quiet(tag);
    if (!forms.has(id)) {
      buildForm(id);
      order.push(id);
    }
    items.push({ id: id, text: text, tag: tag });
  }

  // One dialog for every decision: the form of the decision on show, and previous and next through the rest.
  function show(index) {
    current = (index + order.length) % order.length;
    var id = order[current], d = decisions.get(id), form = forms.get(id);
    parts.title.textContent = id + " · " + (current + 1) + " / " + order.length;
    parts.section.textContent = d.section;
    parts.text.textContent = d.text;
    parts.prev.hidden = parts.next.hidden = order.length < 2;
    while (parts.slot.firstChild) parts.slot.removeChild(parts.slot.firstChild);
    parts.slot.appendChild(form.box);
    dialog.setAttribute("aria-label", L.feedback + " " + id);
    (form.change || form.comment).focus();
  }

  function openDialog(id, tag) {
    opener = tag;
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    show(order.indexOf(id));
  }

  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    if (opener) opener.focus();
  }

  function buildDialog() {
    dialog = make("dialog", "brf-dialog");
    var inner = make("div", "brf-dialog-inner"), head = make("div", "brf-dialog-head");
    parts.prev = button(L.prev, function () { show(current - 1); });
    parts.next = button(L.next, function () { show(current + 1); });
    parts.title = make("p", "brf-dialog-title");
    parts.title.setAttribute("aria-live", "polite");
    parts.close = button(L.close, closeDialog);
    parts.section = make("p", "brf-dialog-section");
    parts.text = make("p", "brf-dialog-text");
    parts.slot = make("div");
    head.appendChild(parts.prev);
    head.appendChild(parts.title);
    head.appendChild(parts.next);
    head.appendChild(parts.close);
    inner.appendChild(head);
    inner.appendChild(parts.section);
    inner.appendChild(parts.text);
    inner.appendChild(parts.slot);
    dialog.appendChild(inner);
    // A click outside closes it; a drag that starts inside (selecting text) and ends outside does not.
    var down = null;
    dialog.addEventListener("mousedown", function (event) { down = event.target; });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && down === dialog) closeDialog();
      down = null;
    });
    dialog.addEventListener("cancel", function () { if (opener) setTimeout(function () { opener.focus(); }, 0); });
    quiet(dialog);
    document.body.appendChild(dialog);
  }

  function buildSlide(slide) {
    var box = make("div", "brf-slide"), comment = area(2);
    comment.addEventListener("input", function () {
      state.slides[slide.id] = comment.value;
      save();
      count();
    });
    box.appendChild(field(L.slideComment, comment));
    slide.appendChild(box);
    quiet(box);
    slideFields.push({ id: slide.id, comment: comment });
  }

  function download() {
    if (!state.name.trim()) {
      say(L.needName);
      nameField.focus();
      return;
    }
    var slug = function (v) { return v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "x"; };
    var link = make("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(toFile(), null, 2) + "\n"], { type: "application/json" }));
    link.download = "feedback-" + slug(data.brand) + "-v" + data.version + "-" + slug(state.name) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    say("");
  }

  function open(file) {
    file.text().then(function (text) {
      var parsed = JSON.parse(text);
      if (parsed.format !== "branding-feedback" || parsed.formatVersion !== 1 || parsed.brand !== data.brand) throw new Error("not feedback on this brand");
      if (counter.textContent && !window.confirm(L.replaceConfirm)) return;
      state = fromFile(parsed);
      reconcile();
      save();
      say("");
      refreshAll();
    }).catch(function () { say(L.badFile); });
  }

  function buildBar() {
    var bar = make("div", "brf-bar"), panel = make("div", "brf-panel");
    nameField = make("input");
    nameField.type = "text";
    nameField.autocomplete = "name";
    generalField = area(3);
    nameField.addEventListener("input", function () { state.name = nameField.value; save(); });
    generalField.addEventListener("input", function () { state.general = generalField.value; save(); count(); });
    var picker = make("input");
    picker.type = "file";
    picker.accept = ".json,application/json";
    picker.hidden = true;
    picker.addEventListener("change", function () {
      if (picker.files[0]) open(picker.files[0]);
      picker.value = "";
    });
    message = make("p", "brf-message");
    message.setAttribute("role", "status");
    panel.appendChild(field(L.name, nameField));
    panel.appendChild(field(L.general, generalField));
    panel.appendChild(button(L.download, download));
    panel.appendChild(button(L.open, function () { picker.click(); }));
    panel.appendChild(picker);
    panel.appendChild(message);
    var sheet = button(L.send, function () { setSheet(panel.hidden); });
    sheet.className = "brf-sheet";
    var setSheet = function (show) {
      panel.hidden = !show;
      sheet.setAttribute("aria-expanded", String(show));
    };
    setSheet(false);
    var toggle = button(L.give, function () {
      var on = document.documentElement.classList.toggle("brf-on");
      toggle.setAttribute("aria-pressed", String(on));
      if (!on) setSheet(false);
    });
    toggle.className = "brf-toggle";
    toggle.setAttribute("aria-pressed", "false");
    counter = make("span");
    toggle.appendChild(counter);
    bar.appendChild(panel);
    bar.appendChild(toggle);
    bar.appendChild(sheet);
    showSheet = setSheet;
    document.body.appendChild(bar);
    quiet(bar);
  }

  function refreshAll() {
    setValue(nameField, state.name);
    setValue(generalField, state.general);
    slideFields.forEach(function (f) { setValue(f.comment, state.slides[f.id] || ""); });
    decisions.forEach(function (d) { refresh(d.id); });
    count();
  }

  buildBar();
  buildDialog();
  Array.prototype.forEach.call(document.querySelectorAll("[data-d]"), buildItem);
  Array.prototype.forEach.call(document.querySelectorAll("main section[id]"), buildSlide);
  load();
  refreshAll();
})();
