/**
 * Frosted sticky header with dynamic tracking highlight capsule (scroll-spy + hover)
 * and accessible full-screen mobile navigation drawer.
 */

import { createSlidingIndicator } from "./sliding-indicator.js";

export function initNav() {
  const header = document.getElementById("site-header");
  const toggleBtn = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const navTrack = document.getElementById("site-nav-track");

  if (header) {
    const updateScrolled = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
  }

  // Dynamic tracking highlight capsule on desktop navbar (scroll-spy + smooth hover preview)
  const navLinks = Array.from(document.querySelectorAll("#site-nav-track .nav-link[href^='#']"));
  if (navTrack && navLinks.length > 0) {
    const sliding = createSlidingIndicator(navTrack);
    const indicatorEl = navTrack.querySelector(".segmented-control__indicator");
    let activeLink = null;
    let isHovering = false;

    function hideIndicator() {
      if (indicatorEl) indicatorEl.classList.remove("is-ready");
    }

    function syncIndicator(instant = false) {
      if (isHovering) return;
      if (activeLink) {
        sliding.moveTo(activeLink, instant);
      } else {
        hideIndicator();
      }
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
        activeLink = link;
        navLinks.forEach((l) => {
          const isCurrent = l === link;
          l.classList.toggle("is-active", isCurrent);
          if (isCurrent) l.setAttribute("aria-current", "location");
          else l.removeAttribute("aria-current");
        });
        sliding.moveTo(link, false);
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

    if ("IntersectionObserver" in window) {
      const sections = navLinks
        .map((link) => {
          const id = link.getAttribute("href")?.slice(1);
          const section = id ? document.getElementById(id) : null;
          return section ? { link, section } : null;
        })
        .filter(Boolean);

      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = sections.find(({ section }) => section === entry.target);
            if (!match) return;
            activeLink = match.link;
            sections.forEach(({ link }) => {
              const active = link === activeLink;
              link.classList.toggle("is-active", active);
              if (active) link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            });
            syncIndicator(false);
          });
        },
        { rootMargin: "-32% 0px -56% 0px", threshold: 0 }
      );

      sections.forEach(({ section }) => spy.observe(section));

      // Clear active pill when back at top of Hero
      window.addEventListener(
        "scroll",
        () => {
          if (window.scrollY < 260 && activeLink) {
            activeLink = null;
            navLinks.forEach((l) => {
              l.classList.remove("is-active");
              l.removeAttribute("aria-current");
            });
            syncIndicator(false);
          }
        },
        { passive: true }
      );
    }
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
    if (isOpen && window.innerWidth > 860) {
      setMenuState(false, false);
    }
  });
}
