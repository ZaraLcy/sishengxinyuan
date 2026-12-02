(function () {
  var VIDEO_ID = 'GATql0nw8fw', START = 135, END = 735;
  var player = null, ready = false, pending = null;
  var segs = Array.prototype.slice.call(document.querySelectorAll('.seg[data-start]'));
  var nowEl = document.getElementById('now');

  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('player', {
      videoId: VIDEO_ID,
      playerVars: { start: START, end: END, rel: 0, playsinline: 1, modestbranding: 1 },
      events: { onReady: function () { ready = true; if (pending !== null) { seek(pending); pending = null; } } }
    });
  };

  function seek(t) {
    if (!player || !ready) { pending = t; return; }
    player.seekTo(t, true);
    player.playVideo();
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.ts');
    if (!a) return;
    if (!player) return; // 播放器未載入時，維持連結預設行為（開 YouTube）
    e.preventDefault();
    seek(parseInt(a.getAttribute('data-t'), 10));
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
  setInterval(function () {
    if (!player || !ready || !player.getCurrentTime) return;
    var st = player.getPlayerState && player.getPlayerState();
    var t = player.getCurrentTime();
    var idx = -1;
    for (var i = 0; i < segs.length; i++) { if (t >= +segs[i].dataset.start) idx = i; }
    if (idx !== last) {
      segs.forEach(function (s) { s.classList.remove('playing'); });
      if (idx >= 0) {
        segs[idx].classList.add('playing');
        nowEl.textContent = '目前段落：' + segs[idx].querySelector('h2').textContent;
      }
      last = idx;
    }
  }, 500);

  // 圖片放大
  var lb = document.getElementById('lightbox'), lbi = lb.querySelector('img');
  document.addEventListener('click', function (e) {
    var z = e.target.closest('a.zoom');
    if (z) { e.preventDefault(); lbi.src = z.getAttribute('href'); lbi.alt = z.querySelector('img').alt; lb.hidden = false; return; }
    if (e.target.closest('#lightbox')) { lb.hidden = true; lbi.src = ''; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { lb.hidden = true; } });
})();
