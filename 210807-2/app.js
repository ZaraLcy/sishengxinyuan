(function () {
  var video = document.getElementById('player');
  var segs = Array.prototype.slice.call(document.querySelectorAll('.seg[data-start]'));
  var nowEl = document.getElementById('now');

  function seek(t) {
    var go = function () { video.currentTime = t; var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    if (video.readyState >= 1) go(); else { video.addEventListener('loadedmetadata', go, { once: true }); video.load(); }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.ts');
    if (!a) return;
    e.preventDefault();
    seek(parseFloat(a.getAttribute('data-t')));
  });

  // 大播放器捲出畫面時，縮成右下角小視窗繼續播放
  var wrap = document.getElementById('playerWrap'), slot = document.getElementById('playerSlot');
  var dismissed = false;
  document.getElementById('miniClose').addEventListener('click', function () { dismissed = true; wrap.classList.remove('mini'); slot.style.minHeight = ''; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var e = es[0];
      if (!e.isIntersecting && e.boundingClientRect.top < 0 && !dismissed) {
        slot.style.minHeight = slot.offsetHeight + 'px'; wrap.classList.add('mini');
      } else if (e.isIntersecting) {
        wrap.classList.remove('mini'); slot.style.minHeight = ''; dismissed = false;
      }
    }, { threshold: 0 }).observe(slot);
  }

  // 播放時標示目前段落
  var last = -1;
  function update() {
    var t = video.currentTime, idx = -1;
    for (var i = 0; i < segs.length; i++) { if (t >= +segs[i].dataset.start - 0.05) idx = i; }
    if (idx !== last) {
      segs.forEach(function (s) { s.classList.remove('playing'); });
      if (idx >= 0) {
        segs[idx].classList.add('playing');
        nowEl.textContent = '目前段落：' + segs[idx].querySelector('h2').textContent;
      }
      last = idx;
    }
  }
  video.addEventListener('timeupdate', update);
  video.addEventListener('seeked', update);

  // 圖片放大
  var lb = document.getElementById('lightbox'), lbi = lb.querySelector('img');
  document.addEventListener('click', function (e) {
    var z = e.target.closest('a.zoom');
    if (z) { e.preventDefault(); lbi.src = z.getAttribute('href'); lbi.alt = z.querySelector('img').alt; lb.hidden = false; return; }
    if (e.target.closest('#lightbox')) { lb.hidden = true; lbi.src = ''; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { lb.hidden = true; } });
})();
