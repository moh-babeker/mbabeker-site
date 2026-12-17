/* =====================================================================
   خلفية الواجهة: مظلات الورود (مشروع فَيء)
   - تظهر الصورة الثابتة فوراً، ثم يُحمّل الفيديو بعد اكتمال الصفحة.
   - الفيديو يبدأ من الصورة نفسها، فلا يلاحظ الزائر التبديل.
   - لا يعمل الفيديو مع: توفير البيانات، شبكة 2G، تقليل الحركة.
     في كل هذه الحالات تبقى الصورة.
   ===================================================================== */
(() => {
  const DIR = '/public/images/hero/';
  const V = 'v1';                       // غيّر الرقم عند استبدال الملفات
  const img = document.getElementById('heroBgImg');
  const video = document.getElementById('heroBgVideo');
  const home = document.getElementById('home');
  if (!img || !video || !home) return;

  const tall = matchMedia('(max-aspect-ratio: 4/5)').matches;       // الجوال بالطول
  const name = tall ? 'mobile' : 'desktop';

  let on = true, started = false, ready = false;

  function showImage(src) {
    img.onload = () => {
      img.classList.remove('opacity-0', 'scale-105');
      img.classList.add('opacity-100', 'scale-100');
    };
    if (img.getAttribute('src') !== src) img.src = src;
  }

  function allowed() {
    const c = navigator.connection || {};
    return !matchMedia('(prefers-reduced-motion: reduce)').matches
      && !c.saveData && !/2g$/.test(c.effectiveType || '');
  }

  const visible = () => on && !document.hidden && !home.classList.contains('hidden');
  function sync() {
    if (!ready) return;
    if (visible()) video.play().catch(() => {}); else video.pause();
  }

  function start() {
    if (started || !on || !allowed()) return;
    started = true;
    const add = (file, type) => {
      const s = document.createElement('source');
      s.src = `${DIR}${name}-${V}${file}`; s.type = type; video.appendChild(s);
    };
    add('.av1.mp4', `video/mp4; codecs="av01.0.${tall ? '08' : '12'}M.08"`);
    add('.hevc.mp4', 'video/mp4; codecs="hvc1.1.6.L123.B0"');
    add('.h264.mp4', 'video/mp4; codecs="avc1.640028"');
    video.addEventListener('playing', () => {
      const reveal = () => { if (on) video.classList.replace('opacity-0', 'opacity-100'); };
      // نُظهره بعد أول إطار فعلي حتى لا يظهر وميض
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal); else setTimeout(reveal, 120);
    }, { once: true });
    // ننتظر حتى يكفي المحمَّل للعرض دون تقطيع؛ وآيفون لا يحمّل قبل التشغيل فنبدأ بعد مهلة
    const go = () => { if (!ready) { ready = true; sync(); } };
    video.addEventListener('canplaythrough', go, { once: true });
    setTimeout(go, 'ontouchend' in document ? 1200 : 9000);
    video.preload = 'auto';
    video.load();
  }

  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(home, { attributes: true, attributeFilter: ['class'] });

  showImage(`${DIR}${name}-open-${V}.webp`);

  // بعد اكتمال الصفحة ثم في وقت فراغ المتصفح
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });

  /** تستدعيها الصفحة بعد قراءة الإعدادات: إيقاف الفيديو من لوحة التحكم يعيد الصورة المختارة هناك */
  window.heroSettings = (enabled, fallbackSrc) => {
    if (enabled) return;
    on = false;
    sync();
    video.classList.replace('opacity-100', 'opacity-0');
    if (fallbackSrc) showImage(fallbackSrc);
  };
})();
