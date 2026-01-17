/**
 * Lógica da página da Roleta
 * - Giro da roleta com animação
 * - Sempre cai em 50% OFF
 * - Efeitos sonoros de giro e vitória
 */

document.addEventListener('DOMContentLoaded', function() {
  const wheel = document.getElementById('wheel');
  const spinButton = document.getElementById('spinButton');
  const closeButton = document.getElementById('closeButton');
  const confettiContainer = document.getElementById('confettiContainer');
  
  let isSpinning = false;
  let audioContext = null;
  let tickInterval = null;
  
  // Configuração das fatias (o resultado sempre será 50% OFF)
  const slices = [
    { value: 'R$ 3,50', rotation: 0 },
    { value: '50% OFF', rotation: 60 },    // Este é o prêmio garantido
    { value: 'R$ 17,50', rotation: 120 },
    { value: 'R$ 10,50', rotation: 180 },
    { value: 'R$ 35,00', rotation: 240 },
    { value: 'R$ 7,00', rotation: 300 }
  ];
  
  // Ângulo onde fica o 50% OFF (fatia 1, no topo após rotação)
  const winningSliceIndex = 1;
  const winningAngle = slices[winningSliceIndex].rotation;
  
  /**
   * Inicializa o contexto de áudio
   */
  function initAudio() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
  }
  
  /**
   * Toca som de tick (roleta girando)
   */
  function playTickSound() {
    const ctx = initAudio();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.value = 800 + Math.random() * 200;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.05);
  }
  
  /**
   * Toca som de vitória
   */
  function playWinSound() {
    const ctx = initAudio();
    
    // Sequência de notas ascendentes para vitória
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    
    notes.forEach((freq, index) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = freq;
      oscillator.type = 'sine';
      
      const startTime = ctx.currentTime + (index * 0.1);
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.3);
    });
  }
  
  /**
   * Inicia os sons de tick durante o giro
   */
  function startTickSounds() {
    let tickDelay = 50; // Começa rápido
    let tickCount = 0;
    const maxTicks = 30;
    
    function tick() {
      if (tickCount >= maxTicks) {
        return;
      }
      
      playTickSound();
      tickCount++;
      
      // Aumenta o intervalo gradualmente (desacelera)
      tickDelay = 50 + (tickCount * tickCount * 2);
      
      tickInterval = setTimeout(tick, tickDelay);
    }
    
    tick();
  }
  
  /**
   * Para os sons de tick
   */
  function stopTickSounds() {
    if (tickInterval) {
      clearTimeout(tickInterval);
      tickInterval = null;
    }
  }
  
  /**
   * Executa o giro da roleta
   */
  function spin() {
    if (isSpinning) return;
    
    isSpinning = true;
    
    // Desabilita o botão
    spinButton.disabled = true;
    spinButton.innerHTML = 'Girando...';
    
    // Inicia os sons de tick
    startTickSounds();
    
    // Calcula a rotação final
    // Queremos parar no 50% OFF (fatia 1)
    // O ponteiro está no topo, então precisamos calcular para que a fatia 1 fique no topo
    const extraSpins = 3; // Voltas completas para efeito visual (reduzido para ser mais rápido)
    const baseRotation = extraSpins * 360;
    
    // A fatia do 50% OFF está a 60° da posição 0
    // Para o ponteiro (no topo) apontar para ela, precisamos girar 360 - 60 - 30 = 270°
    // (30° é metade de uma fatia de 60°, para centralizar)
    const targetAngle = 360 - winningAngle - 30;
    const finalRotation = baseRotation + targetAngle + (Math.random() * 20 - 10); // Pequena variação
    
    // Aplica a rotação com transição CSS mais rápida
    wheel.style.transition = 'transform 2.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
    wheel.style.transform = `rotate(${finalRotation}deg)`;
    
    // Após a animação terminar (2.5 segundos)
    setTimeout(function() {
      onSpinComplete();
    }, 2500);
  }
  
  /**
   * Chamado quando o giro termina
   */
  function onSpinComplete() {
    // Para os sons de tick e toca o som de vitória
    stopTickSounds();
    playWinSound();
    
    // Salva o cupom no localStorage
    window.FunnelUtils.saveCoupon();
    
    // Mostra confete
    showConfetti();
    
    // Redireciona imediatamente para loja.html com parâmetro para mostrar cupom
    setTimeout(function() {
      window.location.href = 'loja.html';
    }, 300);
  }
  
  /**
   * Mostra animação de confete
   */
  function showConfetti() {
    if (confettiContainer) {
      window.FunnelUtils.createConfetti(confettiContainer, 60);
    }
  }
  
  /**
   * Fecha o modal (apenas esconde temporariamente)
   */
  function closeModal() {
    document.querySelector('.modal-container').style.opacity = '0';
    
    // Reabre após 1 segundo
    setTimeout(function() {
      document.querySelector('.modal-container').style.opacity = '1';
    }, 1000);
  }
  
  // Event listeners
  spinButton.addEventListener('click', function() {
    spin();
  });
  
  if (closeButton) {
    closeButton.addEventListener('click', closeModal);
  }
});
