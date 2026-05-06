const revealElements = document.querySelectorAll(
  ".hero-copy, .profile-panel, .info-card, .work-item, .experience-item, .review-card, .booking-panel, .booking-form, .contact-section, .section-heading, .about-copy, .hire-content, .design-preview-card, .portfolio-piece, .portfolio-hero, .portfolio-contact-strip"
);
const progressBar = document.querySelector(".scroll-progress");
const siteHeader = document.querySelector(".site-header");
const cursorRing = document.querySelector(".cursor-ring");
const backToTop = document.querySelector(".back-to-top");
const themeToggle = document.querySelector(".theme-toggle");
const portraitImage = document.querySelector(".portrait-image img");
const interactiveCards = document.querySelectorAll(
  ".info-card, .work-item, .experience-item, .review-card, .booking-panel, .booking-form, .contact-section, .hire-section, .design-preview-card, .portfolio-piece"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canUseCustomCursor = window.matchMedia("(pointer: fine)").matches && !reduceMotion;

document.body.classList.add("is-loaded");

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark" || savedTheme === "light") {
  document.documentElement.dataset.theme = savedTheme;
}

const updateThemeButton = () => {
  if (!themeToggle) {
    return;
  }

  const isDark = document.documentElement.dataset.theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.innerHTML = isDark
    ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>'
    : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path></svg>';
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
  themeToggle.dataset.tooltip = label;
};

updateThemeButton();

const splitTextReveal = () => {
  document.querySelectorAll("h1, h2").forEach((heading) => {
    if (heading.dataset.textReveal === "ready") {
      return;
    }

    const words = heading.textContent.trim().split(/\s+/);
    heading.textContent = "";
    heading.dataset.textReveal = "ready";

    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "word";
      span.style.setProperty("--word-index", index);
      span.textContent = word;
      heading.appendChild(span);

      if (index < words.length - 1) {
        heading.append(" ");
      }
    });
  });
};

splitTextReveal();

const textRevealElements = document.querySelectorAll("[data-text-reveal]");

revealElements.forEach((element, index) => {
  element.setAttribute("data-reveal", "");
  element.style.transitionDelay = `${Math.min(index * 75, 360)}ms`;
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -32px 0px",
    }
  );

  revealElements.forEach((element) => observer.observe(element));

  const textObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          textObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.28,
      rootMargin: "0px 0px -42px 0px",
    }
  );

  textRevealElements.forEach((element) => textObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
  textRevealElements.forEach((element) => element.classList.add("is-visible"));
}

const updateScrollEffects = () => {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;

  if (progressBar) {
    progressBar.style.transform = `scaleX(${progress})`;
  }

  document.documentElement.style.setProperty("--scroll-progress", progress);
  document.documentElement.style.setProperty("--scroll-angle", `${progress * 360}deg`);

  if (siteHeader) {
    const headerProgress = Math.min(scrollTop / 220, 1);
    siteHeader.style.setProperty("--header-magic-progress", headerProgress.toFixed(3));
    siteHeader.classList.toggle("is-scrolled", scrollTop > 24);
  }

  if (backToTop) {
    backToTop.classList.toggle("is-visible", scrollTop > 520);
  }

  if (portraitImage && !reduceMotion) {
    const shift = Math.min(scrollTop * 0.035, 26);
    portraitImage.style.setProperty("--portrait-shift", `${shift}px`);
  }
};

let ticking = false;

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollEffects();
        ticking = false;
      });
      ticking = true;
    }
  },
  { passive: true }
);

interactiveCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    card.style.setProperty("--spot-x", `${x}%`);
    card.style.setProperty("--spot-y", `${y}%`);
  });
});

if (cursorRing && canUseCustomCursor) {
  document.body.classList.add("has-pointer");

  window.addEventListener(
    "pointermove",
    (event) => {
      cursorRing.style.left = `${event.clientX}px`;
      cursorRing.style.top = `${event.clientY}px`;
    },
    { passive: true }
  );

  document.querySelectorAll("a, button, .info-card, .work-item, .experience-item, .review-card, .booking-panel, .booking-form, .contact-section, .hire-section, .design-preview-card, .portfolio-piece, .filter-button").forEach((element) => {
    element.addEventListener("pointerenter", () => document.body.classList.add("cursor-active"));
    element.addEventListener("pointerleave", () => document.body.classList.remove("cursor-active"));
  });

  document.querySelectorAll("h1, h2, h3, .marquee-track span, .hire-marquee span, .design-preview-card, .portfolio-piece").forEach((element) => {
    element.addEventListener("pointerenter", () => document.body.classList.add("cursor-text"));
    element.addEventListener("pointerleave", () => document.body.classList.remove("cursor-text"));
  });
}

document.querySelectorAll(".filter-row").forEach((row) => {
  const buttons = row.querySelectorAll(".filter-button");
  const section = row.closest("section");
  const items = section ? section.querySelectorAll("[data-category]") : [];

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const activeFilter = button.dataset.filter;

      buttons.forEach((item) => item.classList.toggle("is-active", item === button));
      items.forEach((item) => {
        const isVisible = activeFilter === "all" || item.dataset.category === activeFilter;
        item.classList.toggle("is-hidden", !isVisible);
      });
    });
  });
});

const lightboxTriggers = document.querySelectorAll("[data-lightbox-src]");

if (lightboxTriggers.length) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Portfolio image preview");
  lightbox.innerHTML = `
    <div class="lightbox-inner">
      <button class="lightbox-close" type="button" aria-label="Close preview">x</button>
      <img src="" alt="">
      <p class="lightbox-caption"></p>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector(".lightbox-caption");
  const lightboxClose = lightbox.querySelector(".lightbox-close");
  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    document.body.classList.remove("cursor-active", "cursor-text");
  };

  lightboxTriggers.forEach((trigger) => {
    if (trigger.tagName !== "BUTTON" && trigger.tagName !== "A") {
      trigger.tabIndex = 0;
      trigger.setAttribute("role", "button");
    }

    trigger.addEventListener("click", () => {
      lightboxImage.src = trigger.dataset.lightboxSrc;
      lightboxImage.alt = trigger.querySelector("img")?.alt || trigger.dataset.lightboxTitle || "Portfolio image preview";
      lightboxCaption.textContent = trigger.dataset.lightboxTitle || "";
      lightbox.classList.add("is-open");
      document.body.classList.add("lightbox-open");
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        trigger.click();
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxClose.addEventListener("pointerenter", () => document.body.classList.add("cursor-active"));
  lightboxClose.addEventListener("pointerleave", () => document.body.classList.remove("cursor-active"));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

updateScrollEffects();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
    updateThemeButton();
  });
}
