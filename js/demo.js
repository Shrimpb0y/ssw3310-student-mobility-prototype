/* Demo links: index.html?demo=s10 opens a screen in a known state (fresh sample data).
   Used to render the screenshots in the design baseline and to jump to a state during reviews. */
(function () {
  var demo = new URLSearchParams(location.search).get('demo');
  if (!demo) return;
  var R = window.Rules, $ = function (s) { return document.querySelector(s); };
  function click(el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  function submit(sel) { $(sel).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
  function as(id, hash) { R.signInAs(id); location.hash = hash; }
  var steps = {
    s01: function () { R.signOut(); location.hash = '#/signin'; },
    s02: function () { as('U2', '#/student'); },
    s03: function () { as('U1', '#/apply/type'); },
    s04: function () { R.signInAs('U2'); R.editExisting(R.app('A3')); location.hash = '#/apply/details'; },
    s05: function () { R.signInAs('U1'); var w = R.startNew('outbound'); w.documents.DT1 = { name: 'aisyah_passport.pdf', size: 820000 }; window.Store.save(); location.hash = '#/apply/documents'; },
    s06: function () { R.signInAs('U2'); R.editExisting(R.app('A3')); location.hash = '#/apply/review'; },
    s07: function () { as('U3', '#/apply/done/A4'); },
    s08: function () { as('U2', '#/app/A3'); },
    s09: function () { as('U11', '#/staff'); },
    s10: function () { as('U11', '#/review/A2'); },
    s11: function () { as('U11', '#/review/A4'); setTimeout(function () { click($('[data-kind=rejected]')); setTimeout(function () { submit('form[data-form=decision]'); }, 50); }, 50); },
    s12a: function () {
      R.signOut(); location.hash = '#/signin';
      setTimeout(function () { $('#login').value = 'S226101'; $('#password').value = 'wrong'; submit('form[data-form=signin]'); }, 50);
    },
    s12b: function () {
      R.signInAs('U3'); var w = R.startNew('inbound'); w.personal.phone = 'abc'; window.Store.save(); location.hash = '#/apply/details';
      setTimeout(function () { submit('form[data-form=details]'); }, 50);
    },
    s12c: function () {
      R.signInAs('U1'); var w = R.startNew('outbound'); w.documents.DT1 = { name: 'aisyah_passport.pdf', size: 820000 }; window.Store.save(); location.hash = '#/apply/documents';
      setTimeout(function () { click($('[data-action=docs-next]')); }, 50);
    },
    s12e: function () { as('U1', '#/staff'); }
  };
  if (steps[demo]) {
    window.Store.reset();
    window.Screens.resetUi();
    steps[demo]();
  }
})();
