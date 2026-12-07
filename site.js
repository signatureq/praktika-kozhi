(() => {
  'use strict';

  const root = document.documentElement;
  const mobile = window.matchMedia('(max-width: 800px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = document.getElementById('site-navigation');
  const menuToggle = document.querySelector('.menu-toggle');
  const dialog = document.getElementById('enroll-dialog');

  root.classList.add('js');

  function setMenu(open) {
    if (!navigation || !menuToggle) return;
    const expanded = mobile.matches && open;
    navigation.classList.toggle('is-open', expanded);
    navigation.inert = mobile.matches && !expanded;
    if (mobile.matches && !expanded) {
      navigation.setAttribute('aria-hidden', 'true');
    } else {
      navigation.removeAttribute('aria-hidden');
    }
    menuToggle.setAttribute('aria-expanded', String(expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Закрыть меню' : 'Открыть меню');
  }

  if (navigation && menuToggle) {
    menuToggle.hidden = false;
    setMenu(false);
    menuToggle.addEventListener('click', () => {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    navigation.addEventListener('click', event => {
      if (event.target.closest('a, .js-enroll')) setMenu(false);
    });
    document.addEventListener('click', event => {
      if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });
    mobile.addEventListener('change', () => setMenu(false));
  }

  if (dialog) {
    let lastTrigger = null;
    let pointerStartedOutside = false;
    const copyButton = dialog.querySelector('.copy-keyword');
    const copyStatus = dialog.querySelector('.copy-status');
    let copyRequest = 0;

    function resetCopyStatus() {
      copyRequest += 1;
      if (copyStatus) copyStatus.textContent = '';
      if (copyButton) copyButton.disabled = false;
    }

    function isOutsideDialog(event) {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
    }

    document.querySelectorAll('.js-enroll').forEach(button => {
      button.addEventListener('click', event => {
        event.preventDefault();
        setMenu(false);
        if (typeof dialog.showModal !== 'function') {
          const contact = document.querySelector('.faq a[href^="https://ig.me/"]');
          const fallback = contact || document.getElementById('enroll');
          fallback?.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
          contact?.focus({ preventScroll: true });
          return;
        }
        if (dialog.open) return;
        lastTrigger = button;
        resetCopyStatus();
        dialog.showModal();
        document.body.classList.add('dialog-open');
      });
    });

    dialog.querySelectorAll('.dialog-close').forEach(button => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('pointerdown', event => {
      pointerStartedOutside = event.target === dialog && isOutsideDialog(event);
    });
    dialog.addEventListener('click', event => {
      const shouldClose = pointerStartedOutside && event.target === dialog && isOutsideDialog(event);
      pointerStartedOutside = false;
      if (shouldClose) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
      resetCopyStatus();
      if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
    });

    if (copyButton && copyStatus) {
      copyStatus.setAttribute('aria-live', 'polite');
      copyStatus.setAttribute('role', 'status');
      copyButton.addEventListener('click', async () => {
        const request = ++copyRequest;
        copyStatus.textContent = '';
        copyButton.disabled = true;
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText('КУРС');
          if (request === copyRequest && dialog.open) {
            copyStatus.textContent = 'Слово «КУРС» скопировано.';
          }
        } catch {
          if (request === copyRequest && dialog.open) {
            copyStatus.textContent = 'Не удалось скопировать. Напишите слово «КУРС» вручную.';
          }
        } finally {
          if (request === copyRequest) copyButton.disabled = false;
        }
      });
    }
  }

  // Content remains visible even when animation or observation is unavailable.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const animations = new Set();
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        if (reducedMotion.matches || typeof entry.target.animate !== 'function') return;
        const animation = entry.target.animate(
          [{ opacity: 0.6, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 450, easing: 'cubic-bezier(.2,.65,.3,1)' }
        );
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation)).catch(() => animations.delete(animation));
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      revealObserver.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
    });
  }

  const mobileBar = document.querySelector('.mobile-enroll');
  const hero = document.getElementById('course');
  const enrollment = document.getElementById('enroll');
  if (mobileBar && hero && enrollment && 'IntersectionObserver' in window) {
    let heroVisible = true;
    let enrollmentVisible = false;
    let enrollmentPassed = false;

    function syncMobileBar() {
      const visible = mobile.matches && !heroVisible && !enrollmentVisible && !enrollmentPassed;
      mobileBar.classList.toggle('is-visible', visible);
      mobileBar.inert = !visible;
      mobileBar.setAttribute('aria-hidden', String(!visible));
    }

    syncMobileBar();
    const barObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        if (entry.target === enrollment) {
          enrollmentVisible = entry.isIntersecting;
          enrollmentPassed = entry.boundingClientRect.bottom < 0;
        }
      });
      syncMobileBar();
    }, { threshold: 0 });
    barObserver.observe(hero);
    barObserver.observe(enrollment);
    mobile.addEventListener('change', syncMobileBar);
  }
})();
