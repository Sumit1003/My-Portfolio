// ============================================
// DOM Elements
// ============================================
const cursor = document.getElementById("cursor");
const cursorFollower = document.getElementById("cursor-follower");
const cursorTooltip = document.getElementById("cursor-tooltip");
const navbar = document.getElementById("navbar");
const navMenu = document.getElementById("nav-menu");
const hamburger = document.getElementById("hamburger");
const themeToggle = document.getElementById("theme-toggle");
const navLinks = document.querySelectorAll(".nav-link");
const typingText = document.getElementById("typing-text");
const backToTop = document.getElementById("back-to-top");
const contactForm = document.getElementById("contact-form");
const particles = document.getElementById("particles");

// ============================================
// API Configuration
// ============================================
// const API_BASE_URL = window.location.hostname === "localhost" ? "http://localhost:5000/api" : "/api"
const API_BASE_URL = "http://localhost:5000/api";

// ============================================
// Theme Management
// ============================================
function initTheme() {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
  } else if (prefersDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
}

themeToggle.addEventListener("click", toggleTheme);
initTheme();

// ============================================
// Custom Cursor
// ============================================
let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

function updateCursor(e) {
  mouseX = e.clientX;
  mouseY = e.clientY;
}

function animateCursor() {
  const dx = mouseX - cursorX;
  const dy = mouseY - cursorY;

  cursorX += dx * 0.15;
  cursorY += dy * 0.15;

  if (cursor && cursorFollower) {
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
    cursorFollower.style.left = cursorX + "px";
    cursorFollower.style.top = cursorY + "px";
  }

  requestAnimationFrame(animateCursor);
}

function initCursor() {
  if (window.innerWidth <= 768) return;

  document.addEventListener("mousemove", updateCursor);
  animateCursor();

  // Hover effects
  const hoverElements = document.querySelectorAll(
    "a, button, .skill-card, .project-card, [data-tooltip]"
  );

  hoverElements.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursorFollower.classList.add("hover");

      // Show tooltip if exists
      const tooltip = el.getAttribute("data-tooltip");
      if (tooltip && cursorTooltip) {
        cursorTooltip.textContent = tooltip;
        cursorTooltip.classList.add("visible");
      }
    });

    el.addEventListener("mouseleave", () => {
      cursorFollower.classList.remove("hover");
      if (cursorTooltip) {
        cursorTooltip.classList.remove("visible");
      }
    });
  });

  // Update tooltip position
  document.addEventListener("mousemove", (e) => {
    if (cursorTooltip) {
      cursorTooltip.style.left = e.clientX + "px";
      cursorTooltip.style.top = e.clientY - 10 + "px";
    }
  });
}

initCursor();

// ============================================
// Navbar Functionality
// ============================================
let lastScrollY = window.scrollY;
let ticking = false;

function updateNavbar() {
  const currentScrollY = window.scrollY;

  // Add/remove scrolled class
  if (currentScrollY > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  // Hide/show on scroll direction
  if (currentScrollY > lastScrollY && currentScrollY > 100) {
    navbar.classList.add("hidden");
  } else {
    navbar.classList.remove("hidden");
  }

  lastScrollY = currentScrollY;
  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(updateNavbar);
    ticking = true;
  }
});

// Mobile menu toggle
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navMenu.classList.toggle("active");
  document.body.style.overflow = navMenu.classList.contains("active")
    ? "hidden"
    : "";
});

// Close mobile menu on link click
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
    document.body.style.overflow = "";
  });
});

// Active nav link on scroll
function updateActiveNavLink() {
  const sections = document.querySelectorAll("section[id]");
  const scrollY = window.scrollY + 100;

  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionId = section.getAttribute("id");

    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      navLinks.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${sectionId}`) {
          link.classList.add("active");
        }
      });
    }
  });
}

window.addEventListener("scroll", updateActiveNavLink);

// ============================================
// Smooth Scrolling
// ============================================
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

// ============================================
// Typing Animation
// ============================================
const roles = [
  "MERN Stack Developer",
  "React.js Developer",
  "Node.js Developer",
  "Full Stack Developer",
  "JavaScript Developer",
];

let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;

function typeText() {
  const currentRole = roles[roleIndex];

  if (isDeleting) {
    typingText.textContent = currentRole.substring(0, charIndex - 1);
    charIndex--;
    typingSpeed = 50;
  } else {
    typingText.textContent = currentRole.substring(0, charIndex + 1);
    charIndex++;
    typingSpeed = 100;
  }

  if (!isDeleting && charIndex === currentRole.length) {
    isDeleting = true;
    typingSpeed = 2000; // Pause at end
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    typingSpeed = 500; // Pause before typing new word
  }

  setTimeout(typeText, typingSpeed);
}

typeText();

// ============================================
// Particles Animation
// ============================================
function createParticles() {
  if (!particles) return;

  const particleCount = window.innerWidth < 768 ? 20 : 40;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 15 + "s";
    particle.style.animationDuration = Math.random() * 10 + 10 + "s";
    particle.style.opacity = Math.random() * 0.5 + 0.2;
    particle.style.width = Math.random() * 4 + 2 + "px";
    particle.style.height = particle.style.width;
    particles.appendChild(particle);
  }
}

createParticles();

// ============================================
// Intersection Observer for Reveal Animations
// ============================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");

        // Animate skill progress bars
        if (entry.target.classList.contains("skill-category")) {
          const skillCards = entry.target.querySelectorAll(".skill-card");
          skillCards.forEach((card, index) => {
            setTimeout(() => {
              card.classList.add("animated");
              const progress = card.querySelector(".skill-progress");
              if (progress) {
                const progressValue = progress.getAttribute("data-progress");
                progress.style.setProperty(
                  "--progress-width",
                  progressValue + "%"
                );
              }
            }, index * 100);
          });
        }
      }
    });
  },
  {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  }
);

document.querySelectorAll(".reveal").forEach((el) => {
  revealObserver.observe(el);
});

// ============================================
// Lazy Loading Images
// ============================================
const imageObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.getAttribute("data-src");

        if (src) {
          img.src = src;
          img.onload = () => {
            img.classList.add("loaded");
            const skeleton =
              img.parentElement.querySelector(".skeleton-loader");
            if (skeleton) {
              skeleton.style.display = "none";
            }
          };
        }

        imageObserver.unobserve(img);
      }
    });
  },
  {
    threshold: 0.1,
    rootMargin: "50px",
  }
);

document.querySelectorAll("img[data-src]").forEach((img) => {
  imageObserver.observe(img);
});

// ============================================
// 3D Tilt Effect for About Image
// ============================================
const tiltImage = document.getElementById("tilt-image");

if (tiltImage) {
  tiltImage.addEventListener("mousemove", (e) => {
    const rect = tiltImage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;

    tiltImage.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });

  tiltImage.addEventListener("mouseleave", () => {
    tiltImage.style.transform =
      "perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)";
  });
}

// ============================================
// Project Card Tilt Effect
// ============================================
document.querySelectorAll(".project-card[data-tilt]").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform =
      "perspective(1000px) rotateX(0) rotateY(0) translateY(0)";
  });
});

// ============================================
// Counter Animation
// ============================================
function animateCounter(element) {
  const target = Number.parseInt(element.getAttribute("data-count"));
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;

  const updateCounter = () => {
    current += step;
    if (current < target) {
      element.textContent = Math.floor(current);
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target;
    }
  };

  updateCounter();
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const counters = entry.target.querySelectorAll(".stat-number");
        counters.forEach((counter) => animateCounter(counter));
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

const heroStats = document.querySelector(".hero-stats");
if (heroStats) {
  counterObserver.observe(heroStats);
}

// ============================================
// Back to Top Button
// ============================================
function updateBackToTop() {
  if (window.scrollY > 500) {
    backToTop.classList.add("visible");
  } else {
    backToTop.classList.remove("visible");
  }
}

window.addEventListener("scroll", updateBackToTop);

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

// ============================================
// Session Management
// ============================================
function getSessionId() {
  let sessionId = localStorage.getItem("portfolio_session_id");
  if (!sessionId) {
    sessionId =
      "sess_" +
      Math.random().toString(36).substr(2, 9) +
      Date.now().toString(36);
    localStorage.setItem("portfolio_session_id", sessionId);
  }
  return sessionId;
}

// ============================================
// Visitor Tracking
// ============================================
async function trackVisitor(page = window.location.pathname) {
  try {
    const response = await fetch(`${API_BASE_URL}/visitors/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId: getSessionId(),
        page,
        timeSpent: 0,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log("📊 Visitor tracked");
    }
  } catch (error) {
    console.log("Visitor tracking skipped (server might be offline)");
  }
}

// Track visitor on page load
trackVisitor();

// Track time spent on page
const pageLoadTime = Date.now();
window.addEventListener("beforeunload", () => {
  const timeSpent = Math.round((Date.now() - pageLoadTime) / 1000);
  navigator.sendBeacon(
    `${API_BASE_URL}/visitors/track`,
    JSON.stringify({
      sessionId: getSessionId(),
      page: window.location.pathname,
      timeSpent,
    })
  );
});

// ============================================
// Contact Form - Updated to use backend API
// ============================================
if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector(".btn-submit");
    const originalBtnText = submitBtn.innerHTML;

    // Show loading state
    submitBtn.innerHTML = `
      <span>Sending...</span>
      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"></circle>
      </svg>
    `;
    submitBtn.disabled = true;

    const formData = new FormData(contactForm);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        // Success state
        submitBtn.innerHTML = `
          <span>Message Sent!</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 6L9 17l-5-5"></path>
          </svg>
        `;
        submitBtn.classList.add("success");
        contactForm.reset();

        // Show success notification
        showNotification(
          "Message sent successfully! I'll get back to you soon.",
          "success"
        );

        // Reset button after delay
        setTimeout(() => {
          submitBtn.innerHTML = originalBtnText;
          submitBtn.classList.remove("success");
          submitBtn.disabled = false;
        }, 3000);
      } else {
        throw new Error(result.message || "Failed to send message");
      }
    } catch (error) {
      console.error("Contact form error:", error);

      // Error state
      submitBtn.innerHTML = `
        <span>Failed to Send</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      `;
      submitBtn.classList.add("error");

      // Show error notification
      showNotification(
        error.message || "Failed to send message. Please try again.",
        "error"
      );

      // Fallback to mailto if server is unavailable
      if (!navigator.onLine || error.message.includes("fetch")) {
        const mailtoLink = `mailto:sk6306210@gmail.com?subject=Portfolio Contact from ${
          data.name
        }&body=${encodeURIComponent(
          `Name: ${data.name}\nEmail: ${data.email}\n\nMessage:\n${data.message}`
        )}`;
        window.location.href = mailtoLink;
      }

      // Reset button after delay
      setTimeout(() => {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.classList.remove("error");
        submitBtn.disabled = false;
      }, 3000);
    }
  });
}

// ============================================
// Notification System
// ============================================
function showNotification(message, type = "info") {
  // Remove existing notification
  const existingNotification = document.querySelector(".notification");
  if (existingNotification) {
    existingNotification.remove();
  }

  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-icon">
        ${type === "success" ? "✓" : type === "error" ? "✕" : "ℹ"}
      </span>
      <span class="notification-message">${message}</span>
    </div>
    <button class="notification-close" onclick="this.parentElement.remove()">×</button>
  `;

  document.body.appendChild(notification);

  // Trigger animation
  requestAnimationFrame(() => {
    notification.classList.add("show");
  });

  // Auto remove after 5 seconds
  setTimeout(() => {
    notification.classList.remove("show");
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

// ============================================
// Fetch Projects from API (Optional - for dynamic loading)
// ============================================
async function fetchProjects() {
  try {
    const response = await fetch(`${API_BASE_URL}/projects`);
    const result = await response.json();

    if (result.success) {
      console.log("📦 Projects loaded from API:", result.data.length);
      return result.data;
    }
  } catch (error) {
    console.log("Projects API unavailable, using static content");
  }
  return null;
}

// ============================================
// Form Input Animations
// ============================================
document.querySelectorAll(".form-input").forEach((input) => {
  input.addEventListener("focus", () => {
    input.parentElement.classList.add("focused");
  });

  input.addEventListener("blur", () => {
    if (!input.value) {
      input.parentElement.classList.remove("focused");
    }
  });
});

// ============================================
// Parallax Effect on Scroll
// ============================================
function parallaxEffect() {
  const scrolled = window.scrollY;

  document.querySelectorAll(".gradient-orb").forEach((orb, index) => {
    const speed = 0.1 + index * 0.05;
    orb.style.transform = `translateY(${scrolled * speed}px)`;
  });
}

window.addEventListener("scroll", () => {
  requestAnimationFrame(parallaxEffect);
});

// ============================================
// Preloader (Optional Enhancement)
// ============================================
window.addEventListener("load", () => {
  document.body.classList.add("loaded");

  // Trigger initial animations
  setTimeout(() => {
    document.querySelectorAll(".hero .reveal").forEach((el, index) => {
      setTimeout(() => {
        el.classList.add("active");
      }, index * 150);
    });
  }, 300);
});

// ============================================
// Resize Handler
// ============================================
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    // Reinitialize cursor on resize
    if (window.innerWidth > 768) {
      initCursor();
    }
  }, 250);
});

// ============================================
// Keyboard Navigation
// ============================================
document.addEventListener("keydown", (e) => {
  // Close mobile menu on Escape
  if (e.key === "Escape" && navMenu.classList.contains("active")) {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
    document.body.style.overflow = "";
  }
});

// ============================================
// Performance Optimization
// ============================================
// Debounce function for scroll events
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for frequent events
function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Apply throttle to scroll-heavy functions
const throttledParallax = throttle(parallaxEffect, 16);
window.addEventListener("scroll", throttledParallax);

console.log("🚀 Portfolio loaded successfully!");
