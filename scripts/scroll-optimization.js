/**
 * Агрессивная оптимизация скролла - полная остановка рендеринга Spline когда он не виден
 */

(function() {
  'use strict';
  
  const heroSection = document.querySelector('.hero-section');
  const splineViewer = document.querySelector('spline-viewer');
  
  if (!heroSection || !splineViewer) return;
  
  let isVisible = true;
  
  // Функция для остановки рендеринга
  function pauseSpline() {
    if (splineViewer) {
      // Прячем canvas через CSS
      const canvas = splineViewer.shadowRoot?.querySelector('canvas') || 
                     splineViewer.querySelector('canvas');
      if (canvas) {
        canvas.style.display = 'none';
        canvas.style.pointerEvents = 'none';
      }
      // Пытаемся вызвать pause если есть
      if (splineViewer.pause) {
        splineViewer.pause();
      }
    }
  }
  
  // Функция для возобновления рендеринга
  function resumeSpline() {
    if (splineViewer) {
      const canvas = splineViewer.shadowRoot?.querySelector('canvas') || 
                     splineViewer.querySelector('canvas');
      if (canvas) {
        canvas.style.display = 'block';
        canvas.style.pointerEvents = 'auto';
      }
      if (splineViewer.play) {
        splineViewer.play();
      }
    }
  }
  
  // Intersection Observer с более агрессивными настройками
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const wasVisible = isVisible;
        // Считаем видимым только если видно больше 20%
        isVisible = entry.intersectionRatio > 0.2;
        
        if (wasVisible && !isVisible) {
          // Полностью останавливаем когда не видно
          pauseSpline();
          heroSection.style.pointerEvents = 'none';
        } else if (!wasVisible && isVisible) {
          // Возобновляем когда снова видно
          resumeSpline();
          heroSection.style.pointerEvents = 'auto';
        }
      });
    },
    {
      threshold: [0, 0.1, 0.2, 0.5, 1],
      rootMargin: '0px'
    }
  );
  
  observer.observe(heroSection);
  
  // Дебаунс для скролла
  let scrollTimeout;
  let lastScrollTop = 0;
  
  function handleScroll() {
    // Отменяем предыдущий таймаут
    if (scrollTimeout) {
      cancelAnimationFrame(scrollTimeout);
    }
    
    scrollTimeout = requestAnimationFrame(() => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const heroHeight = heroSection.offsetHeight;
      
      // Если скроллим быстро и вышли за пределы hero-section
      if (scrollTop > heroHeight * 1.2) {
        pauseSpline();
      } else if (scrollTop < heroHeight) {
        resumeSpline();
      }
      
      lastScrollTop = scrollTop;
    });
  }
  
  // Пассивный слушатель скролла
  window.addEventListener('scroll', handleScroll, { passive: true });
  
  // Оптимизация при изменении размера окна
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Пересчитываем видимость после ресайза
      observer.unobserve(heroSection);
      observer.observe(heroSection);
    }, 150);
  }, { passive: true });
  
  console.log('Aggressive scroll optimization initialized');
})();
