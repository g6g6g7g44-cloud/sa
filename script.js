// قائمة الجوال
const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#primary-menu');
if (toggle) {
  toggle.addEventListener('click', () => {
    const expand = toggle.getAttribute('aria-expanded') === 'true' || false;
    toggle.setAttribute('aria-expanded', String(!expand));
    menu.classList.toggle('show');
  });
}

// إرسال نموذج إلى واتساب
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get('name') || '';
    const email = data.get('email') || '';
    const subject = data.get('subject') || '';
    const message = data.get('message') || '';
    const text = `مرحبا، أرغب بالتواصل.\nالاسم: ${name}\nالبريد: ${email}\nالموضوع: ${subject}\nالرسالة: ${message}`;
    const phone = '966552291339';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  });
}

// تشغيل reveal عند دخول العناصر لمجال الرؤية (IntersectionObserver) مع تأخير خاص لقسم لماذا تختارنا
(function(){
  const whyCards = document.querySelectorAll('.why-us .features > .card.reveal');
  const allReveal = document.querySelectorAll('.reveal');
  const nonWhy = Array.from(allReveal).filter(el => !Array.from(whyCards).includes(el));

  function makeObserver(targets, options){
    if (!('IntersectionObserver' in window) || !targets.length){
      targets.forEach(el => el.classList.add('is-inview'));
      return null;
    }
    const io = new IntersectionObserver((entries, observer)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    }, options);
    targets.forEach(el=>io.observe(el));
    return io;
  }

  // العناصر العامة: تبدأ عند ظهور 10% منها (للبطل وعناوين الأقسام)
  makeObserver(nonWhy, { threshold: 0.10, rootMargin: '0px 0px -5% 0px' });
  // بطاقات لماذا تختارنا: لن تبدأ إلا بعد ظهور 40% من البطاقة داخل الشاشة
  makeObserver(whyCards, { threshold: 0.40, rootMargin: '0px 0px -10% 0px' });
})();


// ملاحظة: يمكن لاحقًا إضافة تتبع للأحداث عبر GTM إذا رغبت



// عدّاد KPIs عند الظهور
(function(){
  const kpiNums = document.querySelectorAll('.kpi-number');
  if(!kpiNums.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduce ? 0 : 1800;

  function formatNumber(n){
    return n.toLocaleString('en'); // عرض ثابت، يمكن تغييره لاحقًا
  }

  function animateCount(el){
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    if(duration === 0){
      el.textContent = formatNumber(target) + suffix;
      return;
    }
    const start = performance.now();
    function step(ts){
      const p = Math.min((ts - start) / duration, 1);
      const eased = p*p; // easeIn
      const val = Math.floor(target * eased);
      el.textContent = formatNumber(val) + suffix;
      if(p < 1){
        requestAnimationFrame(step);
      } else {
        const item = el.closest('.kpi-item') || el.parentElement;
        if(item) item.classList.add('done');
      }
    }
    requestAnimationFrame(step);
  }

  if(!('IntersectionObserver' in window)){
    kpiNums.forEach(animateCount);
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const section = entry.target;
        section.classList.add('inview');
        // شغّل كل الأرقام داخل القسم مرة واحدة
        kpiNums.forEach(animateCount);
        io.unobserve(section);
      }
    })
  }, {threshold: 0.35});

  const section = document.getElementById('kpis');
  if(section) io.observe(section);

// أيقونات KPI متحركة بجافاسكربت لتبدو حقيقية
(function(){
  const section = document.getElementById('kpis');
  if(!section) return;
  const icons = {
    star: section.querySelector('.icon-star')?.closest('.kpi-ico'),
    list: section.querySelector('.icon-list')?.closest('.kpi-ico'),
    team: section.querySelector('.icon-team')?.closest('.kpi-ico'),
    hand: section.querySelector('.icon-handshake')?.closest('.kpi-ico'),
  };
  function keyframes(el, frames){ el.animate(frames.keyframes, frames.options); }
  const fx = {
    star: { keyframes:[{transform:'scale(.8) rotate(-12deg)', filter:'brightness(1.1)'},{transform:'scale(1.15) rotate(8deg)', filter:'brightness(1.3)'},{transform:'scale(1) rotate(0)', filter:'brightness(1)'}], options:{duration:900, easing:'cubic-bezier(.22,.61,.36,1)'} },
    list: { keyframes:[{transform:'translateX(0)'},{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}], options:{duration:600, easing:'ease-in-out'} },
    team: { keyframes:[{transform:'translateY(0)'},{transform:'translateY(-2px)'},{transform:'translateY(0)'}], options:{duration:1000, easing:'ease-in-out'} },
    hand: { keyframes:[{transform:'rotate(0)'},{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}], options:{duration:800, easing:'ease-in-out'} },
  };

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return; // احترام تقليل الحركة

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      // تشغيل تسلسل دخول بسيط لكل أيقونة
      icons.star && keyframes(icons.star, {keyframes:fx.star.keyframes, options:{...fx.star.options, delay:100, fill:'both'}});
      icons.list && keyframes(icons.list, {keyframes:fx.list.keyframes, options:{...fx.list.options, delay:250, fill:'both'}});
      icons.team && keyframes(icons.team, {keyframes:fx.team.keyframes, options:{...fx.team.options, delay:400, fill:'both'}});
      icons.hand && keyframes(icons.hand, {keyframes:fx.hand.keyframes, options:{...fx.hand.options, delay:550, fill:'both'}});

      // نبضة تنفّس خفيفة متكررة لكل أيقونة بعد الدخول
      const loop = (el, dy=1.5)=>{ el && el.animate([{transform:'translateY(0)'},{transform:`translateY(-${dy}px)`},{transform:'translateY(0)'}], {duration:4000, iterations:Infinity, easing:'ease-in-out', delay:1200}); };
      loop(icons.star); loop(icons.list,1.2); loop(icons.team,1.6); loop(icons.hand,1.2);

      io.unobserve(e.target);
    })
  },{threshold:.35});
  io.observe(section);
})();

// إعادة تشغيل Lottie عند دخول القسم (في حال توقف على أول فريم)
(function(){
  const section = document.getElementById('kpis');
  if(!section) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      const players = section.querySelectorAll('dotlottie-player');
      players.forEach(p=>{
        try{ p.play && p.play(); }catch(_){ }
      });
      io.unobserve(e.target);
    })
  },{threshold:.3});
  io.observe(section);
})();


})();
