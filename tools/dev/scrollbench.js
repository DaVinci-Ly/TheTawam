new Promise(function (done) {
  document.documentElement.style.scrollBehavior = 'auto';
  var max = document.documentElement.scrollHeight - innerHeight, y = 0, last = 0, t = [];
  function step(now) {
    if (last) t.push(now - last);
    last = now; y += 14; scrollTo(0, y);
    if (y < max) requestAnimationFrame(step);
    else {
      t.sort(function (a, b) { return a - b; });
      var avg = t.reduce(function (a, b) { return a + b; }, 0) / t.length;
      var jank = t.filter(function (x) { return x > 34; }).length;
      console.warn('frames', t.length, 'avg', avg.toFixed(1), 'p95', t[Math.floor(t.length * .95)].toFixed(1), 'max', t[t.length - 1].toFixed(1), 'jank>34ms', jank);
      done(1);
    }
  }
  requestAnimationFrame(step);
})
