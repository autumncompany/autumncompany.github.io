/* 기억해 광고 랜딩 v2
   - ?v=a|b|c|d : 어느 광고에서 왔는지에 따라 첫 화면 문구와 섹션 순서를 바꾼다.
   - Google Play 링크에 referrer(utm) 를 붙인다. 개인 정보는 넣지 않고, 허용한 글자만 통과시킨다.
   - 연출은 화면에 들어왔을 때만 재생하고 벗어나면 멈춘다. 추적 스크립트는 없다. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');

  var VARIANTS = {
    a: { eyebrow: '분명 저장했는데, 어디에 저장했더라?',
         h1: '발견은 여기저기서.<br><em>기억은 한곳에서.</em>',
         lead: '인스타에서 본 맛집도, 유튜브 레시피도, 캡처해 둔 것도. 기억하고 싶은 것만 한곳에 모으세요.',
         order: ['share', 'select', 'organize', 'map', 'search', 'together'] },
    b: { eyebrow: '캡처했다고 다 기억하고 싶은 건 아니잖아',
         h1: '정리는 알아서,<br><em>선택은 내가.</em>',
         lead: '캡처할 때마다 물어보니까, 기억하고 싶은 것만 골라 담을 수 있어요. 정리는 기억해가 합니다.',
         order: ['select', 'organize', 'share', 'search', 'map', 'together'] },
    c: { eyebrow: '친구한테 보낸 그 릴스, 다시 찾아본 적 있어?',
         h1: '발견은 여기저기서.<br><em>기억은 한곳에서.</em>',
         lead: '친구에게 보내듯 기억해에도 보내세요. 대화에 묻히지 않고 한곳에 남아요.',
         order: ['share', 'organize', 'select', 'map', 'search', 'together'] },
    d: { eyebrow: '서로 보낸 맛집은 수십 개인데, 오늘도 뭐 먹지?',
         h1: '함께한 순간만큼,<br><em>함께할 순간도</em> 소중하니까.',
         lead: '네가 발견한 것도, 내가 발견한 것도 우리만의 공간에. 기억해 Together는 유료 요금제이며 최대 4명이 함께 써요.',
         fine: 'Android · 앱은 무료로 시작, Together는 앱에서 구독 · iPhone 버전은 준비 중이에요',
         cta: '이번 주말엔 우리가 저장한 곳에서,<br><em>기억해 Together.</em>',
         order: ['together', 'share', 'select', 'organize', 'map', 'search'] }
  };

  var q = new URLSearchParams(location.search);
  function clean(s, fallback) { return /^[A-Za-z0-9_\-]{1,40}$/.test(s || '') ? s : fallback; }
  var v = (q.get('v') || '').toLowerCase();
  if (!VARIANTS[v]) v = '';
  var conf = VARIANTS[v];

  if (conf) {
    root.classList.add('v-' + v);
    ['eyebrow', 'h1', 'lead', 'fine', 'cta'].forEach(function (k) {
      if (!conf[k]) return;
      d.querySelectorAll('[data-v="' + k + '"]').forEach(function (el) { el.innerHTML = conf[k]; });
    });
    var box = d.getElementById('sections');
    conf.order.forEach(function (key) {
      var el = box.querySelector('[data-key="' + key + '"]');
      if (el) box.appendChild(el);
    });
  }
  d.querySelectorAll('.sec .no b').forEach(function (b, i) { b.textContent = '0' + (i + 1); });

  // Google Play 링크: 광고 구분값을 Play 설치 referrer로 넘긴다.
  var content = clean(q.get('utm_content'), v ? v.toUpperCase() : 'landing');
  var campaign = clean(q.get('utm_campaign'), 'rememberai_v2');
  var source = clean(q.get('utm_source'), 'meta');          // 프로필 링크는 ?utm_source=instagram&utm_medium=profile
  var medium = clean(q.get('utm_medium'), 'paid_social');
  var ref = 'utm_source=' + source + '&utm_medium=' + medium + '&utm_campaign=' + campaign + '&utm_content=' + content;
  var play = 'https://play.google.com/store/apps/details?id=com.rememberai.app&referrer=' + encodeURIComponent(ref);
  d.querySelectorAll('.js-play').forEach(function (a) { a.href = play; });

  // 연출 재생 제어
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  function show(el, on) {
    if (el.tagName === 'VIDEO') {
      if (reduce || saveData) return;            // 정지 화면(poster)만 보여 준다
      if (on) { var p = el.play(); if (p && p.catch) p.catch(function () {}); } else { el.pause(); }
    } else { el.classList.toggle('in', on); }
  }
  var secs = d.querySelectorAll('.sec');
  if (!('IntersectionObserver' in window)) {
    secs.forEach(function (s) { s.classList.add('seen'); });
    d.querySelectorAll('.anim').forEach(function (e) { e.classList.add('in'); });
    return;
  }
  var reveal = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); reveal.unobserve(e.target); } });
  }, { threshold: 0.12 });
  secs.forEach(function (s) { reveal.observe(s); });

  var motion = new IntersectionObserver(function (es) {
    es.forEach(function (e) { show(e.target, e.isIntersecting && e.intersectionRatio >= 0.35); });
  }, { threshold: [0, 0.35, 0.6] });
  d.querySelectorAll('.clip, .anim').forEach(function (el) { motion.observe(el); });
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) d.querySelectorAll('video.clip').forEach(function (vd) { vd.pause(); });
  });
})();
