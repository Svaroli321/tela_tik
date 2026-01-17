/**
 * Utilitários compartilhados entre as páginas do funil
 * - Gerenciamento de localStorage para cupom e timer
 */

// Chaves do localStorage
const STORAGE_KEYS = {
  COUPON_LABEL: 'user_coupon_label',
  COUPON_CODE: 'user_coupon_code',
  COUPON_EXPIRES_AT: 'coupon_expires_at'
};

// Configurações do cupom
const COUPON_CONFIG = {
  label: '50% OFF',
  code: 'BEMVINDO50',
  durationMinutes: 10 // 10 minutos
};

/**
 * Salva o cupom no localStorage
 */
function saveCoupon() {
  const expiresAt = Date.now() + (COUPON_CONFIG.durationMinutes * 60 * 1000);
  localStorage.setItem(STORAGE_KEYS.COUPON_LABEL, COUPON_CONFIG.label);
  localStorage.setItem(STORAGE_KEYS.COUPON_CODE, COUPON_CONFIG.code);
  localStorage.setItem(STORAGE_KEYS.COUPON_EXPIRES_AT, expiresAt.toString());
  return expiresAt;
}

/**
 * Obtém o cupom do localStorage
 */
function getCoupon() {
  return {
    label: localStorage.getItem(STORAGE_KEYS.COUPON_LABEL),
    code: localStorage.getItem(STORAGE_KEYS.COUPON_CODE),
    expiresAt: parseInt(localStorage.getItem(STORAGE_KEYS.COUPON_EXPIRES_AT) || '0')
  };
}

/**
 * Verifica se o cupom ainda é válido
 */
function isCouponValid() {
  const coupon = getCoupon();
  return coupon.expiresAt > Date.now();
}

/**
 * Formata o tempo restante em HH:MM:SS
 */
function formatTimeRemaining(milliseconds) {
  if (milliseconds <= 0) {
    return '00:00:00';
  }
  
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  return [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    seconds.toString().padStart(2, '0')
  ].join(':');
}

/**
 * Obtém o tempo restante do cupom em milliseconds
 */
function getCouponTimeRemaining() {
  const coupon = getCoupon();
  const remaining = coupon.expiresAt - Date.now();
  return remaining > 0 ? remaining : 0;
}

/**
 * Inicia o timer do cupom e atualiza um elemento DOM
 * @param {HTMLElement} element - Elemento que mostrará o timer
 * @param {Function} onExpire - Callback quando o timer expirar
 */
function startCouponTimer(element, onExpire) {
  function updateTimer() {
    const remaining = getCouponTimeRemaining();
    element.textContent = formatTimeRemaining(remaining);
    
    if (remaining <= 0 && onExpire) {
      onExpire();
    }
  }
  
  updateTimer();
  return setInterval(updateTimer, 1000);
}

/**
 * Cria partículas de confete/sparkles
 */
function createConfetti(container, count = 50) {
  const colors = ['#FF2D55', '#FFD700', '#00D4AA', '#FF6B35', '#FFFFFF'];
  
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'confetti-particle';
    particle.style.cssText = `
      position: absolute;
      width: ${Math.random() * 10 + 5}px;
      height: ${Math.random() * 10 + 5}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      animation: confetti-fall ${Math.random() * 1 + 0.5}s ease-out forwards;
      opacity: 0;
    `;
    container.appendChild(particle);
    
    setTimeout(() => {
      particle.style.opacity = '1';
    }, Math.random() * 200);
    
    setTimeout(() => {
      particle.remove();
    }, 1500);
  }
}

// Exportar para uso global
window.FunnelUtils = {
  STORAGE_KEYS,
  COUPON_CONFIG,
  saveCoupon,
  getCoupon,
  isCouponValid,
  formatTimeRemaining,
  getCouponTimeRemaining,
  startCouponTimer,
  createConfetti
};
