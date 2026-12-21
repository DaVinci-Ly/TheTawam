new Promise(function (done) {
  document.documentElement.style.scrollBehavior = 'auto';
  var cur = function () { var a = document.querySelector('.tabbar [aria-current]'); return (a ? a.getAttribute('data-nav') : '-') + (document.querySelector('.tabbar__cta.is-current') ? '+cta' : ''); };
  var ids = ['top', 'works', 'characters', 'how', 'twin', 'contact', 'end'], out = [], i = 0;
  (function next() {
    if (i >= ids.length) {
      document.documentElement.style.scrollBehavior = '';
      scrollTo(0, 0);
      setTimeout(function () {
        var seen = [];
        var iv = setInterval(function () { var c = cur(); if (seen[seen.length - 1] !== c) seen.push(c); }, 30);
        document.querySelector('.tabbar a[data-nav="how"]').click();
        setTimeout(function () { clearInterval(iv); console.warn('spy', out.join(' '), '| click how ->', seen.join('>')); done(1); }, 2200);
      }, 300);
      return;
    }
    var id = ids[i++];
    if (id === 'top') scrollTo(0, 0); else if (id === 'end') scrollTo(0, 1e6); else document.getElementById(id).scrollIntoView();
    setTimeout(function () { out.push(id + '=' + cur()); next(); }, 150);
  })();
})
