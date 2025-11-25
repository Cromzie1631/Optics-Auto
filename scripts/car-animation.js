/**
 * Анимация автомобиля с параллакс-эффектом
 * Реагирует на движение мыши, создавая эффект глубины
 */

(function() {
  'use strict';

  // Находим элемент автомобиля
  const car = document.querySelector('.car');
  if (!car) return;

  const container = car.closest('.car-container');
  if (!container) return;

  // Параметры параллакса
  const PARALLAX_INTENSITY = 15; // Интенсивность движения (пиксели)
  const ROTATION_INTENSITY = 2; // Интенсивность наклона (градусы)
  const EASING = 0.15; // Плавность движения (0-1, меньше = плавнее)

  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let isMouseMoving = false;
  let rafId = null;

  /**
   * Обработчик движения мыши
   */
  function handleMouseMove(e) {
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Вычисляем смещение относительно центра контейнера
    const deltaX = (e.clientX - centerX) / rect.width;
    const deltaY = (e.clientY - centerY) / rect.height;

    // Устанавливаем целевые значения для плавной анимации
    targetX = deltaX * PARALLAX_INTENSITY;
    targetY = deltaY * PARALLAX_INTENSITY;
    isMouseMoving = true;
  }

  /**
   * Обработчик выхода мыши из области
   */
  function handleMouseLeave() {
    targetX = 0;
    targetY = 0;
    isMouseMoving = false;
  }

  /**
   * Плавная анимация с использованием requestAnimationFrame
   */
  function animate() {
    // Плавное приближение к целевому значению (easing)
    currentX += (targetX - currentX) * EASING;
    currentY += (targetY - currentY) * EASING;

    // Вычисляем наклон на основе горизонтального смещения
    const rotation = currentX * (ROTATION_INTENSITY / PARALLAX_INTENSITY);

    // Применяем трансформацию
    car.style.transform = `
      translate(${currentX}px, ${currentY}px)
      rotate(${rotation}deg)
    `;

    // Продолжаем анимацию, если мышь движется или есть остаточное движение
    if (isMouseMoving || Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  /**
   * Обработчик входа мыши в область
   */
  function handleMouseEnter() {
    if (!rafId) {
      animate();
    }
  }

  // Подключаем обработчики событий
  container.addEventListener('mousemove', handleMouseMove);
  container.addEventListener('mouseleave', handleMouseLeave);
  container.addEventListener('mouseenter', handleMouseEnter);

  // Для мобильных устройств - используем touch события
  let touchStartX = 0;
  let touchStartY = 0;

  function handleTouchMove(e) {
    if (e.touches.length === 0) return;
    
    const touch = e.touches[0];
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (touch.clientX - centerX) / rect.width;
    const deltaY = (touch.clientY - centerY) / rect.height;

    targetX = deltaX * PARALLAX_INTENSITY * 0.5; // Меньшая интенсивность на тач-устройствах
    targetY = deltaY * PARALLAX_INTENSITY * 0.5;
    isMouseMoving = true;

    if (!rafId) {
      animate();
    }
  }

  function handleTouchEnd() {
    targetX = 0;
    targetY = 0;
    isMouseMoving = false;
  }

  container.addEventListener('touchmove', handleTouchMove, { passive: true });
  container.addEventListener('touchend', handleTouchEnd);
  container.addEventListener('touchcancel', handleTouchEnd);

  // Инициализация анимации при загрузке
  if (container.matches(':hover')) {
    animate();
  }
})();

