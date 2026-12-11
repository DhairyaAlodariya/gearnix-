import { useEffect } from 'react';
import initHeroCarousel from '../lib/interactions/heroCarousel.js';
import initSlideshowParallax from '../lib/interactions/slideshowParallax.js';
import initMobileNav from '../lib/interactions/mobileNav.js';
import initUtilityPanel from '../lib/interactions/utilityPanel.js';
import initCountdown from '../lib/interactions/countdown.js';
import initVideoSection from '../lib/interactions/videoSection.js';
import initImageSplit from '../lib/interactions/imageSplit.js';

export default function useStorefrontInteractions() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    initSlideshowParallax(signal);
    initUtilityPanel(signal);
    initCountdown(signal);
    initVideoSection(signal);
    initImageSplit(signal);

    const initializeRouteControls = () => {
      const heroCarousel = document.getElementById('heroCarousel');
      if (heroCarousel && !heroCarousel.dataset.interactionsInitialized) {
        initHeroCarousel(signal);
        heroCarousel.dataset.interactionsInitialized = 'true';
      }

      const mobileNav = document.getElementById('mobileNav');
      if (
        mobileNav &&
        document.querySelector('.menu-toggle-btn') &&
        !mobileNav.dataset.interactionsInitialized
      ) {
        initMobileNav(signal);
        mobileNav.dataset.interactionsInitialized = 'true';
      }
    };
    const observer = new MutationObserver(initializeRouteControls);
    observer.observe(document.body, { childList: true, subtree: true });
    initializeRouteControls();

    document
      .querySelectorAll('.top-rated-action[href="#"],.arrival-card__action[href="#"]')
      .forEach((link) => {
        link.addEventListener('click', (event) => event.preventDefault(), { signal });
      });

    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    return () => controller.abort();
  }, []);
}
