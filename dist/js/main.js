import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { WebGLManager } from './webgl/WebGLManager.js';
import { setupHeroScene } from './webgl/scenes/HeroScene.js';
import { setupWebDevScene, setupWebAppScene, setupMobileDevScene, setupAIScene, setupMarketingScene } from './webgl/scenes/ServicesScene.js';
import { setupWhyUsScene } from './webgl/scenes/WhyUsScene.js';
import { setupEcosystemScene } from './webgl/scenes/EcosystemScene.js';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
    smoothWheel: true,
    touchMultiplier: 1.5
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  const navBar = document.querySelector('.nav-bar');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 40) {
      navBar.classList.add('nav-scrolled');
    } else {
      navBar.classList.remove('nav-scrolled');
    }

    if (currentScrollY > lastScrollY && currentScrollY > 120) {
      navBar.classList.add('nav-hidden');
    } else {
      navBar.classList.remove('nav-hidden');
    }

    lastScrollY = currentScrollY;
  });

  const webgl = new WebGLManager();

  webgl.registerScene('hero', setupHeroScene);
  webgl.registerScene('service-web', setupWebDevScene);
  webgl.registerScene('service-webapp', setupWebAppScene);
  webgl.registerScene('service-mobile', setupMobileDevScene);
  webgl.registerScene('service-ai', setupAIScene);
  webgl.registerScene('service-marketing', setupMarketingScene);
  webgl.registerScene('why-us', setupWhyUsScene);
  webgl.registerScene('ecosystem', setupEcosystemScene);

  let lastTime = 0;
  function animate(now) {
    const time = now * 0.001;
    webgl.update(time);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  const customCursor = document.getElementById('custom-cursor');

  window.addEventListener('mousemove', (e) => {

    gsap.to(customCursor, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.1,
      overwrite: 'auto'
    });

    const mx = (e.clientX / window.innerWidth) - 0.5;
    const my = (e.clientY / window.innerHeight) - 0.5;

    gsap.to('.floating-ui, .floating-badge', {
      x: (i, target) => {
        const speed = parseFloat(target.getAttribute('data-parallax')) || 0.1;
        return mx * 100 * speed;
      },
      y: (i, target) => {
        const speed = parseFloat(target.getAttribute('data-parallax')) || 0.1;
        return my * 100 * speed;
      },
      duration: 1.2,
      overwrite: 'auto',
      ease: 'power2.out'
    });
  });

  const hoverTargets = document.querySelectorAll('.ecosystem-showcase');
  hoverTargets.forEach(target => {
    target.addEventListener('mouseenter', () => {
      customCursor.textContent = 'EXPLORE';
      gsap.to(customCursor, {
        scale: 1,
        opacity: 1,
        duration: 0.3,
        ease: 'back.out(1.7)'
      });
    });
    target.addEventListener('mouseleave', () => {
      gsap.to(customCursor, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in'
      });
    });
  });

  gsap.to({}, {
    scrollTrigger: {
      trigger: '#why-us',
      start: 'top bottom-=100',
      end: 'bottom top+=100',
      scrub: true,
      onUpdate: (self) => {
        if (window.setWhyUsProgress) {
          window.setWhyUsProgress(self.progress);
        }
      }
    }
  });

  const textReveals = document.querySelectorAll('[data-animate="reveal"]');
  textReveals.forEach(el => {
    gsap.from(el, {
      y: 60,
      opacity: 0,
      duration: 1.4,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom-=80',
        toggleActions: 'play none none none'
      }
    });
  });

  const headers = document.querySelectorAll('.section-header');
  headers.forEach(header => {
    gsap.from(header, {
      y: 50,
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: header,
        start: 'top bottom-=100'
      }
    });
  });

  const contactForm = document.querySelector('.glass-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const phone = document.getElementById('phone').value;
      const projectType = document.getElementById('project-type').value;
      const message = document.getElementById('message').value;

      const waMessage = `*New Inquiry*\n\n` +
                        ` *Name*: ${name}\n\n` +
                        ` *Email*: ${email}\n\n` +
                        ` *Contact*: ${phone}\n\n` +
                        ` *Project Category*: ${projectType}\n\n` +
                        ` *Message*: ${message}`;

      const waNumber = '919226296383'; 
      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

      window.open(waUrl, '_blank');
    });
  }
});
