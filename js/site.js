(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // Player: its apps come from the Projects section, so there is one list to edit.
  var apps = [].map.call(document.querySelectorAll('.app'), function (el) {
    var link = el.querySelector('h3 a'), img = el.querySelector('img');
    return { name: link.textContent, url: link.href, line: el.dataset.line, src: img.getAttribute('src'), alt: img.alt };
  });
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var shot = $('shot'), wheel = $('wheel'), at = 0, turn = 0;

  function show(i, dir) {
    at = (i + apps.length) % apps.length;
    var a = apps[at];
    shot.src = a.src;
    shot.alt = a.alt;
    $('appname').textContent = a.name;
    $('appline').textContent = a.line;
    $('open').href = a.url;
    $('openlabel').textContent = 'Open ' + a.name + ' on GitHub';
    if (dir && !still.matches && shot.animate) {
      shot.animate([{ transform: 'translateX(' + dir * 100 + '%)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
    }
  }
  function rotate(deg) {
    turn += deg;
    $('grip').style.transform = 'rotate(' + turn + 'deg)';
  }
  function step(dir) { rotate(dir * 45); show(at + dir, dir); }

  $('prev').addEventListener('click', function () { step(-1); });
  $('next').addEventListener('click', function () { step(1); });
  $('player').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  });

  // Turning: every 45 degrees moves one app.
  var last = null, sum = 0, moved = false, start = null;
  function angle(e) {
    var r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
  }
  wheel.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    moved = false;
    if (e.target.closest('.centre')) return;
    last = angle(e); sum = 0; start = [e.clientX, e.clientY];
  });
  wheel.addEventListener('pointermove', function (e) {
    if (last === null) return;
    if (!moved) {
      if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6) return;
      moved = true;
      wheel.setPointerCapture(e.pointerId);
      wheel.classList.add('turning');
    }
    var now = angle(e), d = now - last;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    last = now; sum += d;
    rotate(d);
    while (Math.abs(sum) >= 45) {
      var dir = sum > 0 ? 1 : -1;
      sum -= dir * 45;
      show(at + dir, dir);
    }
  });
  function end() { last = null; wheel.classList.remove('turning'); }
  wheel.addEventListener('pointerup', end);
  wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('lostpointercapture', end);
  addEventListener('pointerup', end);
  // A turn that ends over a button is not a press.
  wheel.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
  }, true);
  wheel.addEventListener('dragstart', function (e) { e.preventDefault(); });

  show(0);
  $('player').hidden = false;
  addEventListener('load', function () { apps.forEach(function (a) { new Image().src = a.src; }); });

  // Contact form: sends in place. Without JavaScript it posts to Formspree's own page.
  var form = $('form'), status = $('status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var send = form.querySelector('button');
    send.disabled = true;
    status.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        status.textContent = 'Message sent. I’ll reply by email.';
      })
      .catch(function () {
        status.textContent = 'The message didn’t send. Email lampson.l.nguyen@gmail.com instead.';
      })
      .then(function () { send.disabled = false; });
  });
})();
