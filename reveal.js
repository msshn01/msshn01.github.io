// Bölümler ekrana girerken hepsi aynı yumuşak hareketle belirir (GSAP).
(() => {
  const g = window.gsap;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('quiet');
  if (!g || calm || !('IntersectionObserver' in window)) return;

  const sections = [...document.querySelectorAll('main section.page')];
  const below = sections.filter(s => s.getBoundingClientRect().top > innerHeight * 0.9);
  below.forEach(s => g.set(s.children, { opacity: 0, y: 28 }));

  const io = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      g.to(target.children, {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07,
        overwrite: true, clearProps: 'opacity,transform'
      });
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  below.forEach(s => io.observe(s));
})();
