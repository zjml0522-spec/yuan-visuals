/**
 * Floating frosted-glass navigation capsules with deterministic scroll-spy
 * active-pill alignment (using exact offsetLeft/offsetWidth) and accessible
 * full-screen mobile navigation drawer.
 */

import { createSlidingIndicator } from "./sliding-indicator.js?v=20261227real2";

export function initNav() {
  const header = document.getElementById("site-header");
  const toggleBtn = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const navTrack = document.getElementById("site-nav-track");

  const navLinks = Array.from(document.querySelectorAll("#site-nav-track .nav-link[href^='#']"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (navTrack && navLinks.length > 0) {
    const sliding = createSlidingIndicator(navTrack);
    let activeLink = null;
    let isHovering = false;
    let lockedUntil = 0;

    function setActiveLink(nextLink, instant = false) {
      if (nextLink === activeLink) {
        if (!isHovering && activeLink) sliding.moveTo(activeLink, instant);
        return;
      }

      activeLink = nextLink;
      navLinks.forEach((link) => {
        const isCurrent = link === activeLink;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });

      if (!isHovering) {
        if (activeLink) sliding.moveTo(activeLink, instant);
        else sliding.hide();
      }
    }

    function syncIndicator(instant = false) {
      if (isHovering) return;
      if (activeLink) sliding.moveTo(activeLink, instant);
      else sliding.hide();
    }

    navLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => {
        isHovering = true;
        sliding.moveTo(link, false);
      });
      link.addEventListener("focus", () => {
        isHovering = true;
        sliding.moveTo(link, false);
      });
      link.addEventListener("click", () => {
        // Prevent intermediate sections from flickering the active pill during smooth scroll
        lockedUntil = performance.now() + 900;
        isHovering = false;
        setActiveLink(link, false);
      });
    });

    navTrack.addEventListener("mouseleave", () => {
      isHovering = false;
      syncIndicator(false);
    });

    navTrack.addEventListener("focusout", (event) => {
      if (!navTrack.contains(event.relatedTarget)) {
        isHovering = false;
        syncIndicator(false);
      }
    });

    // Deterministic scroll-spy: accurately tracks Hero, Transform, Products, Works & Commissions
    let spyRaf = 0;
    function updateScrollState() {
      spyRaf = 0;
      const scrollY = window.scrollY;
      if (header) {
        header.classList.toggle("is-scrolled", scrollY > 18);
      }

      if (performance.now() < lockedUntil) return;
      if (sections.length === 0) return;

      const docHeight = document.documentElement.scrollHeight;
      const viewH = window.innerHeight;
      const firstTop = sections[0].section.getBoundingClientRect().top + scrollY;

      // In Hero above first section: clear active pill
      if (scrollY + viewH * 0.28 < firstTop) {
        setActiveLink(null);
        return;
      }

      // Near bottom of document: reliably activate final section (Commissions)
      if (scrollY + viewH >= docHeight - 64) {
        setActiveLink(sections[sections.length - 1].link);
        return;
      }

      const probeY = scrollY + Math.min(viewH * 0.34, 300);
      let currentMatch = sections[0].link;
      for (const item of sections) {
        const top = item.section.getBoundingClientRect().top + scrollY;
        if (probeY >= top - 24) {
          currentMatch = item.link;
        }
      }
      setActiveLink(currentMatch);
    }

    function scheduleSpy() {
      if (!spyRaf) spyRaf = requestAnimationFrame(updateScrollState);
    }

    updateScrollState();
    window.addEventListener("scroll", scheduleSpy, { passive: true });
    window.addEventListener("resize", () => {
      scheduleSpy();
      sliding.refresh();
    }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(() => sliding.refresh()));
    }
  } else if (header) {
    const updateScrolled = () => header.classList.toggle("is-scrolled", window.scrollY > 18);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
  }

  if (!toggleBtn || !mobileMenu) return;

  let isOpen = false;

  function setMenuState(open, restoreFocus = false) {
    isOpen = open;
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("is-scroll-locked", open);

    if (window.__studioLenis) {
      if (open) window.__studioLenis.stop();
      else window.__studioLenis.start();
    }

    if (open) {
      const firstLink = mobileMenu.querySelector("a");
      if (firstLink instanceof HTMLElement) {
        window.setTimeout(() => firstLink.focus(), 60);
      }
    } else if (restoreFocus) {
      toggleBtn.focus();
    }
  }

  toggleBtn.addEventListener("click", () => {
    setMenuState(!isOpen, isOpen);
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuState(false, false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setMenuState(false, true);
    }
  });

  window.addEventListener("resize", () => {
    if (isOpen && window.innerWidth > 920) {
      setMenuState(false, false);
    }
  });
}
