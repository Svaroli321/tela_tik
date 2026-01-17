/**
 * Lógica da página da Loja
 * - Grid de produtos
 * - Timer do cupom
 * - Navegação para página de produto
 */

document.addEventListener('DOMContentLoaded', function() {
  const discountText = document.getElementById('discountText');
  const discountTimer = document.getElementById('discountTimer');
  const productsGrid = document.getElementById('productsGrid');
  
  // Modal do cupom
  const couponModal = document.getElementById('couponModal');
  const modalBuyButton = document.getElementById('modalBuyButton');
  const modalCloseButton = document.getElementById('modalCloseButton');
  const modalTimerHours = document.getElementById('modalTimerHours');
  const modalTimerMinutes = document.getElementById('modalTimerMinutes');
  const modalTimerSeconds = document.getElementById('modalTimerSeconds');
  
  // ============================================
  // CONFIGURAÇÃO DOS PRODUTOS
  // Para trocar imagens, textos ou links, edite aqui:
  // ============================================
  const products = [
    {
      id: 1,
      name: 'Fritadeira Elétrica Air Fryer Quad Fry Elgin 4,2L, 1400w Preta',
      image: 'assets/images/p1-airfryer.webp',
      currentPrice: 'R$ 52,45',
      originalPrice: 'R$ 249,90',
      discount: '60',
      rating: 4.8,
      sold: 8500,
      category: 'cozinha',
      link: 'b6.webp',
      featured: false
    },
    {
      id: 2,
      name: 'Lava Louças Portátil LLPP Semi Automática - Praxis Eletrodomésticos',
      image: 'assets/images/p2-lava-loucas.jpg',
      currentPrice: 'R$ 59,90',
      originalPrice: 'R$ 649,90',
      discount: '90',
      rating: 4.9,
      sold: 2300,
      category: 'casa',
      link: 'https://tlktokpromocional.shop/maq-lavar-automatica/',
      featured: true // Produto âncora
    },
    {
      id: 3,
      name: 'Kit Lavagem Shampoo V-floc Sintra Restaurax Tok Final Vonixx',
      image: 'assets/images/p3-kit-lavagem.webp',
      currentPrice: 'R$ 68,45',
      originalPrice: 'R$ 149,90',
      discount: '54',
      rating: 4.7,
      sold: 5200,
      category: 'automotivo',
      link: 'https://tlktokpromocional.shop/kit-lavagem/',
      featured: false
    },
    {
      id: 4,
      name: 'Caixa de Som Basike Bluetooth, Bateria 8 Horas, Caixa de Som 2.1',
      image: 'assets/images/p4-caixa-som.webp',
      currentPrice: 'R$ 47,45',
      originalPrice: 'R$ 180,00',
      discount: '73',
      rating: 4.6,
      sold: 12000,
      category: 'eletronicos',
      link: 'https://tlktokpromocional.shop/caixa-som/',
      featured: false
    },
    {
      id: 5,
      name: 'Jogo De Panelas Antiaderente 17 Peças Com Panela De Pressão 3L Conjunto Kit Teflon Tampa de Vidro',
      image: 'assets/images/p5-panelas.webp',
      currentPrice: 'R$ 85,38',
      originalPrice: 'R$ 249,90',
      discount: '65',
      rating: 4.9,
      sold: 5100,
      category: 'cozinha',
      link: 'https://tlktokpromocional.shop/conj-panelas/',
      featured: false
    },
    {
      id: 6,
      name: 'Filtro / Purificador De Água Natural Preto',
      image: 'assets/images/p6-purificador.webp',
      currentPrice: 'R$ 68,91',
      originalPrice: 'R$ 149,90',
      discount: '54',
      rating: 4.5,
      sold: 1800,
      category: 'casa',
      link: 'https://tlktokpromocional.shop/purificador/',
      featured: false
    }
  ];
  
  /**
   * Atualiza o timer do desconto
   */
  function updateDiscountTimer() {
    const remaining = window.FunnelUtils.getCouponTimeRemaining();
    
    if (remaining <= 0) {
      // Timer expirado
      if (discountTimer) {
        discountTimer.textContent = '00:00:00';
      }
      return;
    }
    
    if (discountTimer) {
      discountTimer.textContent = window.FunnelUtils.formatTimeRemaining(remaining);
    }
  }
  
  /**
   * Verifica e exibe o cupom ativo
   */
  function displayCouponStatus() {
    const coupon = window.FunnelUtils.getCoupon();
    
    if (coupon.label && discountText) {
      discountText.textContent = `Desconto ${coupon.label} ativo`;
    }
  }
  
  /**
   * Renderiza o grid de produtos
   */
  function renderProducts() {
    if (!productsGrid) return;
    
    productsGrid.innerHTML = '';
    
    products.forEach(function(product) {
      const card = createProductCard(product);
      productsGrid.appendChild(card);
    });
  }
  
  /**
   * Formata número de vendas para texto amigável
   */
  function formatSoldCount(sold) {
    if (sold >= 1000) {
      return '+' + sold.toLocaleString('pt-BR') + ' pessoas já compraram';
    }
    return '+' + sold + ' pessoas já compraram';
  }
  
  /**
   * Gera as estrelas visuais
   */
  function generateStars(rating) {
    const fullStars = Math.floor(rating);
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += i < fullStars ? '★' : '☆';
    }
    return stars;
  }
  
  /**
   * Cria um card de produto
   */
  function createProductCard(product) {
    const card = document.createElement('div');
    card.className = product.featured ? 'product-card featured' : 'product-card';
    card.onclick = function() {
      // TROCAR REDIRECIONAMENTO AQUI SE NECESSÁRIO:
      window.location.href = product.link;
    };
    
    // Badge de mais vendido para produto âncora
    const featuredBadge = product.featured 
      ? '<span class="featured-badge">MAIS VENDIDO</span>' 
      : '';
    
    card.innerHTML = `
      <div class="product-image">
        ${featuredBadge}
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="discount-badge">${product.discount}%</span>
      </div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">
          <span class="current-price">${product.currentPrice}</span>
          <span class="original-price">${product.originalPrice}</span>
          <span class="savings-text">💥 Economize ${product.discount}% hoje</span>
        </div>
        <div class="product-meta">
          <span class="product-rating">
            <span class="stars-display">${generateStars(product.rating)}</span>
            <span class="rating-number">(${product.rating.toFixed(1).replace('.', ',')})</span>
          </span>
          <span class="sold-text">${formatSoldCount(product.sold)}</span>
        </div>
        <div class="product-badges">
          <span class="badge badge-off">${product.discount}% OFF</span>
          <span class="badge badge-free-shipping">Frete grátis</span>
        </div>
      </div>
    `;
    
    return card;
  }
  
  /**
   * Mostra o modal do cupom
   */
  function showCouponModal() {
    if (couponModal) {
      couponModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }
  
  /**
   * Fecha o modal do cupom
   */
  function closeCouponModal() {
    if (couponModal) {
      couponModal.classList.remove('active');
      document.body.style.overflow = '';
      
      // Remove o parâmetro da URL sem recarregar
      const url = new URL(window.location);
      url.searchParams.delete('showCoupon');
      window.history.replaceState({}, '', url);
    }
  }
  
  /**
   * Atualiza o timer do modal
   */
  function updateModalTimer() {
    const remaining = window.FunnelUtils.getCouponTimeRemaining();
    
    if (remaining <= 0) return;
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    if (modalTimerHours) modalTimerHours.textContent = String(hours).padStart(2, '0');
    if (modalTimerMinutes) modalTimerMinutes.textContent = String(minutes).padStart(2, '0');
    if (modalTimerSeconds) modalTimerSeconds.textContent = String(seconds).padStart(2, '0');
  }
  
  /**
   * Verifica se deve mostrar o modal do cupom
   */
  function checkShowCouponModal() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('showCoupon') === '1') {
      showCouponModal();
    }
  }
  
  // Inicialização
  displayCouponStatus();
  updateDiscountTimer();
  renderProducts();
  checkShowCouponModal();
  
  // Timer atualizado a cada segundo
  setInterval(function() {
    updateDiscountTimer();
    updateModalTimer();
  }, 1000);
  
  // Atualiza o timer do modal imediatamente
  updateModalTimer();
  
  // Event listeners para o modal
  if (modalBuyButton) {
    modalBuyButton.addEventListener('click', closeCouponModal);
  }
  
  if (modalCloseButton) {
    modalCloseButton.addEventListener('click', closeCouponModal);
  }
  
  // Fechar modal clicando no overlay
  if (couponModal) {
    couponModal.addEventListener('click', function(e) {
      if (e.target === couponModal) {
        closeCouponModal();
      }
    });
  }
});
