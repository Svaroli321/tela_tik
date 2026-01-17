/**
 * UTM Persistence Script
 * - Salva UTMs no localStorage
 * - Reaplica UTMs automaticamente em todos os links internos
 */

(function() {
  'use strict';
  
  // Lista de parâmetros UTM a serem persistidos
  const UTM_PARAMS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'utm_id',
    'fbclid',
    'gclid',
    'ttclid',
    'src',
    'sck'
  ];
  
  const STORAGE_KEY = 'utm_params';
  
  /**
   * Obtém os parâmetros UTM da URL atual
   */
  function getUtmFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const utmParams = {};
    
    UTM_PARAMS.forEach(param => {
      const value = params.get(param);
      if (value) {
        utmParams[param] = value;
      }
    });
    
    return utmParams;
  }
  
  /**
   * Salva os UTMs no localStorage (mesclando com existentes)
   */
  function saveUtmToStorage(utmParams) {
    if (Object.keys(utmParams).length === 0) return;
    
    try {
      // Obtém UTMs existentes
      const existingUtms = getUtmFromStorage();
      
      // Mescla - novos valores sobrescrevem antigos
      const mergedUtms = { ...existingUtms, ...utmParams };
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedUtms));
      console.log('[UTM Persistence] UTMs salvos:', mergedUtms);
    } catch (e) {
      console.error('[UTM Persistence] Erro ao salvar UTMs:', e);
    }
  }
  
  /**
   * Obtém os UTMs do localStorage
   */
  function getUtmFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      console.error('[UTM Persistence] Erro ao ler UTMs:', e);
      return {};
    }
  }
  
  /**
   * Verifica se é um link interno
   */
  function isInternalLink(href) {
    if (!href) return false;
    
    try {
      // Links relativos são internos
      if (href.startsWith('/') || href.startsWith('./') || href.startsWith('../')) {
        return true;
      }
      
      // Links com mesmo domínio são internos
      const url = new URL(href, window.location.origin);
      return url.hostname === window.location.hostname;
    } catch (e) {
      return false;
    }
  }
  
  /**
   * Adiciona UTMs a uma URL
   */
  function addUtmToUrl(href, utmParams) {
    if (!href || Object.keys(utmParams).length === 0) return href;
    
    try {
      const url = new URL(href, window.location.origin);
      
      // Adiciona cada parâmetro UTM se não existir
      Object.entries(utmParams).forEach(([key, value]) => {
        if (!url.searchParams.has(key)) {
          url.searchParams.set(key, value);
        }
      });
      
      // Retorna caminho relativo para links internos
      if (url.hostname === window.location.hostname) {
        return url.pathname + url.search + url.hash;
      }
      
      return url.href;
    } catch (e) {
      return href;
    }
  }
  
  /**
   * Aplica UTMs em todos os links internos da página
   */
  function applyUtmToAllLinks() {
    const utmParams = getUtmFromStorage();
    
    if (Object.keys(utmParams).length === 0) {
      console.log('[UTM Persistence] Nenhum UTM para aplicar');
      return;
    }
    
    const links = document.querySelectorAll('a[href]');
    let count = 0;
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      
      if (isInternalLink(href)) {
        const newHref = addUtmToUrl(href, utmParams);
        if (newHref !== href) {
          link.setAttribute('href', newHref);
          count++;
        }
      }
    });
    
    console.log(`[UTM Persistence] UTMs aplicados em ${count} links`);
  }
  
  /**
   * Intercepta cliques para adicionar UTMs dinamicamente
   */
  function interceptClicks() {
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[href]');
      if (!link) return;
      
      const href = link.getAttribute('href');
      
      if (isInternalLink(href)) {
        const utmParams = getUtmFromStorage();
        if (Object.keys(utmParams).length > 0) {
          const newHref = addUtmToUrl(href, utmParams);
          if (newHref !== href) {
            link.setAttribute('href', newHref);
          }
        }
      }
    }, true);
  }
  
  /**
   * Observa mudanças no DOM para aplicar UTMs em novos links
   */
  function observeDomChanges() {
    const observer = new MutationObserver(function(mutations) {
      let hasNewLinks = false;
      
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) {
            if (node.tagName === 'A' || node.querySelector('a[href]')) {
              hasNewLinks = true;
            }
          }
        });
      });
      
      if (hasNewLinks) {
        applyUtmToAllLinks();
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
  
  /**
   * Intercepta window.location e window.open para adicionar UTMs
   */
  function interceptNavigation() {
    // Intercepta window.open
    const originalOpen = window.open;
    window.open = function(url, target, features) {
      if (url && isInternalLink(url)) {
        const utmParams = getUtmFromStorage();
        url = addUtmToUrl(url, utmParams);
      }
      return originalOpen.call(this, url, target, features);
    };
  }
  
  /**
   * Inicialização
   */
  function init() {
    // 1. Captura UTMs da URL atual
    const currentUtms = getUtmFromUrl();
    
    // 2. Salva no localStorage
    if (Object.keys(currentUtms).length > 0) {
      saveUtmToStorage(currentUtms);
    }
    
    // 3. Aguarda o DOM estar pronto
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        applyUtmToAllLinks();
        interceptClicks();
        observeDomChanges();
      });
    } else {
      applyUtmToAllLinks();
      interceptClicks();
      observeDomChanges();
    }
    
    // 4. Intercepta navegação programática
    interceptNavigation();
    
    console.log('[UTM Persistence] Inicializado');
  }
  
  // Exporta funções para uso global
  window.UTMPersistence = {
    getUtmFromStorage,
    saveUtmToStorage,
    applyUtmToAllLinks,
    addUtmToUrl
  };
  
  // Inicializa
  init();
})();
