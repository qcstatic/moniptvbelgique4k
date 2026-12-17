(() => {
  "use strict";

  // Base64-encoded WhatsApp destination (kept out of static HTML markup)
  const _0xwa = "MjEyNzcwMjM3MDgy";
  const DEFAULT_WA_MSG = "Bonjour, je souhaite obtenir des informations sur votre abonnement IPTV Belgique.";

  /**
   * 1. Stealth WhatsApp CTA Handler
   * Decodes destination dynamically on user click and opens in a safe new tab.
   */
  const initWhatsAppCtas = () => {
    const ctas = document.querySelectorAll(".js-wa-cta");
    ctas.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        const msg = btn.getAttribute("data-msg") || DEFAULT_WA_MSG;
        const target = `https://wa.me/${atob(_0xwa)}?text=${encodeURIComponent(msg)}`;
        const link = document.createElement("a");
        link.href = target;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
    });
  };

  /**
   * 2. Mobile Navigation Drawer
   */
  const initMobileMenu = () => {
    const toggle = document.querySelector(".menu-toggle");
    const menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      menu.hidden = true;
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
      menu.hidden = isOpen;
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        closeMenu();
        toggle.focus();
      }
    });
  };

  /**
   * 3. Catalogue Chaînes & Sports Filter Tabs
   */
  const initChannelTabs = () => {
    const tabList = document.querySelector(".tabs-bar");
    if (!tabList) return;

    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    const activateTab = (tab) => {
      const targetId = tab.getAttribute("aria-controls");
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.classList.toggle("is-active", selected);
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        const match = panel.id === targetId;
        panel.hidden = !match;
        panel.classList.toggle("is-active", match);
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          activateTab(next);
          next.focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          activateTab(prev);
          prev.focus();
        }
      });
    });
  };

  /**
   * 4. Accessible FAQ Accordion
   */
  const initFaqAccordion = () => {
    const items = Array.from(document.querySelectorAll(".faq-item"));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      const panel = item.querySelector(".faq-panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", () => {
        const isOpen = trigger.getAttribute("aria-expanded") === "true";

        items.forEach((other) => {
          const otherTrigger = other.querySelector(".faq-trigger");
          const otherPanel = other.querySelector(".faq-panel");
          if (otherTrigger && otherPanel) {
            otherTrigger.setAttribute("aria-expanded", "false");
            otherPanel.hidden = true;
            other.classList.remove("is-open");
          }
        });

        if (!isOpen) {
          trigger.setAttribute("aria-expanded", "true");
          panel.hidden = false;
          item.classList.add("is-open");
        }
      });
    });
  };

  /**
   * 5. Dynamic Current-Week Badge (using new Date() in fr-BE locale)
   */
  const initCurrentWeekBadge = () => {
    const badges = document.querySelectorAll(".js-current-week-badge");
    if (!badges.length) return;

    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

    const fmtDayMonth = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short" });
    const fmtFull = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short", year: "numeric" });

    let label;
    if (monday.getMonth() === sunday.getMonth() && monday.getFullYear() === sunday.getFullYear()) {
      label = `Semaine du ${monday.getDate()} au ${fmtFull.format(sunday)}`;
    } else if (monday.getFullYear() === sunday.getFullYear()) {
      label = `Semaine du ${fmtDayMonth.format(monday)} au ${fmtFull.format(sunday)}`;
    } else {
      label = `Semaine du ${fmtFull.format(monday)} au ${fmtFull.format(sunday)}`;
    }

    badges.forEach((el) => {
      el.textContent = label;
    });
  };

  /**
   * 6. Copy-to-Clipboard Buttons (e.g. Downloader code 4257940)
   */
  const initCopyCodeButtons = () => {
    const buttons = document.querySelectorAll(".js-copy-code");
    if (!buttons.length) return;

    const fallbackCopy = (text) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } finally {
        ta.remove();
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-copy");
        if (!value) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            fallbackCopy(value);
          }
        } catch {
          fallbackCopy(value);
        }

        const label = btn.querySelector(".js-copy-label");
        const originalText = label ? label.textContent : "";
        if (label) {
          label.textContent = `Code ${value} copié ✓`;
        }

        const card = btn.closest(".guide-step-card");
        const feedback = card ? card.querySelector(".copy-feedback") : null;
        if (feedback) {
          feedback.textContent = `Le code ${value} a été copié dans votre presse-papiers.`;
        }

        window.setTimeout(() => {
          if (label && originalText) {
            label.textContent = originalText;
          }
          if (feedback) {
            feedback.textContent = "";
          }
        }, 2800);
      });
    });
  };

  /**
   * 7. Footer Year Sync
   */
  const initFooterYear = () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    initWhatsAppCtas();
    initMobileMenu();
    initChannelTabs();
    initFaqAccordion();
    initCurrentWeekBadge();
    initCopyCodeButtons();
    initFooterYear();
  });
})();
