// ════════════════════════════════════════════════════════════
//  ROSE BOUTIQUE — dinamicos.js
//  Elementos dinámicos: scroll · carrusel · mostrar/ocultar · mouse
// ════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {

  // ══════════════════════════════════════════
  //  1. SCROLL — Reveal, progreso y botón top
  // ══════════════════════════════════════════

  // Barra de progreso de scroll
  const scrollProgress = document.querySelector('.scroll-progress');

  // Botón volver arriba
  const btnTop = document.querySelector('.btn-top');

  window.addEventListener('scroll', () => {
    const scrolled  = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct       = maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0;

    // Actualizar barra
    if (scrollProgress) scrollProgress.style.width = pct + '%';

    // Mostrar/ocultar botón top
    if (btnTop) btnTop.classList.toggle('visible', scrolled > 400);

    // Scroll reveal
    revealElements();
  }, { passive: true });

  if (btnTop) {
    btnTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Scroll Reveal — Intersection Observer
  const revealEls = document.querySelectorAll('.scroll-reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Delay escalonado por índice
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => observer.observe(el));

  function revealElements() {
    // Fallback para navegadores sin IntersectionObserver
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88) {
        el.classList.add('visible');
      }
    });
  }
  revealElements(); // Ejecutar al cargar


  // ══════════════════════════════════════════
  //  2. CARRUSEL — Fade + flechas + dots + autoplay
  // ══════════════════════════════════════════

  const slides     = document.querySelectorAll('.carrusel-slide');
  const dots       = document.querySelectorAll('.carrusel-dot');
  const btnPrev    = document.querySelector('.carrusel-prev');
  const btnNext    = document.querySelector('.carrusel-next');
  const progFill   = document.querySelector('.carrusel-progress-fill');

  let currentSlide  = 0;
  let autoplayTimer = null;
  const AUTOPLAY_MS = 4000;

  function goToSlide(index) {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');

    // Reiniciar barra de autoplay
    resetProgressBar();
  }

  function resetProgressBar() {
    if (!progFill) return;
    progFill.style.transition = 'none';
    progFill.style.width = '0%';
    // Forzar reflow
    progFill.offsetHeight;
    progFill.style.transition = `width ${AUTOPLAY_MS}ms linear`;
    progFill.style.width = '100%';
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => goToSlide(currentSlide + 1), AUTOPLAY_MS);
    resetProgressBar();
  }

  function stopAutoplay() {
    clearInterval(autoplayTimer);
    if (progFill) {
      progFill.style.transition = 'none';
      progFill.style.width = '0%';
    }
  }

  if (slides.length > 0) {
    // Inicializar primer slide
    slides[0].classList.add('active');
    if (dots[0]) dots[0].classList.add('active');

    // Flechas
    if (btnPrev) btnPrev.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
      startAutoplay();
    });
    if (btnNext) btnNext.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
      startAutoplay();
    });

    // Dots
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        startAutoplay();
      });
    });

    // Pausa al hacer hover
    const track = document.querySelector('.carrusel-track');
    if (track) {
      track.addEventListener('mouseenter', stopAutoplay);
      track.addEventListener('mouseleave', startAutoplay);
    }

    // Touch / swipe en móvil
    let touchStartX = 0;
    if (track) {
      track.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      track.addEventListener('touchend', e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
          goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
          startAutoplay();
        }
      }, { passive: true });
    }

    startAutoplay();
  }


  // ══════════════════════════════════════════
  //  3. MOSTRAR / OCULTAR — FAQ Acordeón
  // ══════════════════════════════════════════

  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-pregunta');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Cerrar todos
      faqItems.forEach(i => i.classList.remove('open'));

      // Abrir el clickeado si estaba cerrado
      if (!isOpen) item.classList.add('open');
    });
  });


  // ══════════════════════════════════════════
  //  4. EVENTOS DEL MOUSE
  //  a) Cursor personalizado
  //  b) Parallax en sección mouse
  //  c) Ripple en cards
  //  d) Highlight en tarjetas de producto
  // ══════════════════════════════════════════

  // a) Cursor personalizado
  const cursorDot  = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  if (cursorDot && cursorRing) {
    document.addEventListener('mousemove', e => {
      cursorDot.style.left  = e.clientX + 'px';
      cursorDot.style.top   = e.clientY + 'px';
      cursorRing.style.left = e.clientX + 'px';
      cursorRing.style.top  = e.clientY + 'px';
    });

    // Expandir cursor al pasar sobre elementos interactivos
    const interactivos = document.querySelectorAll('a, button, .mouse-card, .tarjeta, .faq-pregunta');
    interactivos.forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
    });

    // Ocultar cursor al salir de la ventana
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity  = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity  = '1';
      cursorRing.style.opacity = '0.7';
    });
  }

  // b) Parallax de fondo en sección mouse
  const mouseSection = document.querySelector('.mouse-section');
  const mouseBg1 = document.querySelector('.mouse-bg-1');
  const mouseBg2 = document.querySelector('.mouse-bg-2');

  if (mouseSection && mouseBg1) {
    mouseSection.addEventListener('mousemove', e => {
      const rect   = mouseSection.getBoundingClientRect();
      const xRel   = (e.clientX - rect.left) / rect.width  - 0.5;  // -0.5 a 0.5
      const yRel   = (e.clientY - rect.top)  / rect.height - 0.5;

      mouseBg1.style.transform = `translate(${xRel * 40}px, ${yRel * 40}px)`;
      if (mouseBg2) mouseBg2.style.transform = `translate(${xRel * -30}px, ${yRel * -30}px)`;
    });
    mouseSection.addEventListener('mouseleave', () => {
      mouseBg1.style.transform = '';
      if (mouseBg2) mouseBg2.style.transform = '';
    });
  }

  // c) Efecto Ripple en mouse-cards
  document.querySelectorAll('.mouse-card').forEach(card => {
    card.addEventListener('click', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height);
      ripple.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${x - size/2}px; top: ${y - size/2}px;
      `;
      card.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // d) Efecto 3D tilt en tarjetas de producto (delegado)
  document.addEventListener('mousemove', e => {
    const tarjeta = e.target.closest('.tarjeta');
    if (!tarjeta) return;
    const rect  = tarjeta.getBoundingClientRect();
    const xRel  = (e.clientX - rect.left) / rect.width  - 0.5;
    const yRel  = (e.clientY - rect.top)  / rect.height - 0.5;
    tarjeta.style.transform = `
      translateY(-6px)
      rotateX(${yRel * -6}deg)
      rotateY(${xRel * 6}deg)
    `;
  });
  document.addEventListener('mouseleave', e => {
    const tarjeta = e.target.closest?.('.tarjeta');
    if (tarjeta) tarjeta.style.transform = '';
  }, true);
  document.querySelectorAll('.tarjeta').forEach(t => {
    t.addEventListener('mouseleave', () => {
      t.style.transform = '';
      t.style.transition = 'transform 0.4s ease';
    });
  });

});
