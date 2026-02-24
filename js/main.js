/**
 * ============================================================
 *  Astha Makeover And Academy - Main JavaScript
 *  Pure vanilla JS, zero external dependencies.
 *
 *  Features:
 *    1. Sticky Navbar (hide on scroll-down, show on scroll-up)
 *    2. Mobile Menu Toggle
 *    3. Smooth Scroll
 *    4. Booking Modal (open / close / service pre-selection)
 *    5. Booking Form -> WhatsApp redirect
 *    6. Active Nav Link Highlight
 *    7. Enhanced Scroll Reveal (staggered, multi-direction)
 *    8. Counter Animation (stats section)
 *    9. Parallax Hero Image
 *   10. WhatsApp Float Button Smooth Appear
 * ============================================================
 */

document.addEventListener("DOMContentLoaded", function () {

  /* =========================================================
   *  1. STICKY NAVBAR  -  Hide on scroll-down, show on scroll-up
   *  Uses requestAnimationFrame for optimal scroll performance.
   *  Adds "scrolled" class after 50px for shadow / bg changes.
   * ========================================================= */
  var navbar = document.querySelector(".navbar");
  var lastScrollY = window.scrollY;
  var ticking = false;

  // Set up a smooth CSS transition for the hide/show effect
  if (navbar) {
    navbar.style.transition = "transform 0.3s ease, background 0.3s ease, box-shadow 0.3s ease";
  }

  function updateNavbar() {
    var currentScrollY = window.scrollY;
    if (!navbar) { ticking = false; return; }

    // Don't hide navbar if mobile menu is open
    var mobileMenuOpen = navLinks && navLinks.classList.contains("active");

    // Hide navbar when scrolling down past 300px, show when scrolling up
    // Only hide if scroll delta is significant (prevents jitter on mobile touch)
    var delta = currentScrollY - lastScrollY;
    if (!mobileMenuOpen && delta > 10 && currentScrollY > 300) {
      navbar.style.transform = "translateY(-100%)";
    } else if (delta < -5 || mobileMenuOpen) {
      navbar.style.transform = "translateY(0)";
    }

    // Add "scrolled" class for box-shadow / background change
    if (currentScrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  });

  // Run once on load in case the page is already scrolled
  updateNavbar();


  /* =========================================================
   *  2. MOBILE MENU TOGGLE
   *  - Toggles .active on .nav-links when .menu-toggle is clicked
   *  - Closes when a nav link is clicked
   *  - Closes when clicking anywhere outside the menu
   * ========================================================= */
  var menuToggle = document.querySelector(".menu-toggle");
  var navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    function openMobileMenu() {
      navLinks.classList.add("active");
      menuToggle.classList.add("active");
      document.body.style.overflow = "hidden";
      // Reset navbar position when menu is open
      if (navbar) navbar.style.transform = "translateY(0)";
    }

    function closeMobileMenu() {
      navLinks.classList.remove("active");
      menuToggle.classList.remove("active");
      document.body.style.overflow = "";
    }

    // Toggle menu open / close
    menuToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (navLinks.classList.contains("active")) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close menu when any nav link inside it is clicked
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMobileMenu();
      });
    });

    // Close menu when clicking outside of it
    document.addEventListener("click", function (e) {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }


  /* =========================================================
   *  3. SMOOTH SCROLL
   *  Every anchor link whose href starts with "#" will
   *  smoothly scroll to its target section.
   * ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = this.getAttribute("href");

      // Ignore bare "#" links
      if (targetId === "#") return;

      var targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });


  /* =========================================================
   *  4. BOOKING MODAL  (open / close / service pre-selection)
   *  Triggers: .btn-book  or  [data-booking="true"]
   *  Modal wrapper: .modal-overlay
   *  Close button:  .modal-close
   * ========================================================= */
  var modalOverlay = document.querySelector(".modal-overlay");
  var modalClose = document.querySelector(".modal-close");
  var modalCard = document.querySelector(".modal-card");
  var bookingForm = document.getElementById("bookingForm");
  var serviceDropdown = bookingForm
    ? bookingForm.querySelector('[name="service"]')
    : null;

  /**
   * Open the booking modal.
   * @param {string|null} preselectedService - value to pre-select in the
   *   service dropdown (from data-service attribute).
   */
  function openModal(preselectedService) {
    if (!modalOverlay) return;
    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden"; // prevent background scroll

    // Service pre-selection
    if (preselectedService && serviceDropdown) {
      var options = serviceDropdown.options;
      for (var i = 0; i < options.length; i++) {
        if (
          options[i].value.toLowerCase() ===
          preselectedService.toLowerCase()
        ) {
          serviceDropdown.selectedIndex = i;
          break;
        }
      }
    }
  }

  /** Close the booking modal and reset the form. */
  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("active");
    document.body.style.overflow = ""; // restore scrolling

    // Reset form fields when closing
    if (bookingForm) {
      bookingForm.reset();
    }
  }

  // Attach open-modal to every .btn-book and [data-booking="true"] element
  document
    .querySelectorAll('.btn-book, [data-booking="true"]')
    .forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        // Check for a data-service attribute for pre-selection
        var service = this.getAttribute("data-service") || null;
        openModal(service);
      });
    });

  // Close modal via the close button
  if (modalClose) {
    modalClose.addEventListener("click", function () {
      closeModal();
    });
  }

  // Close modal when clicking on the overlay (outside the card)
  if (modalOverlay && modalCard) {
    modalOverlay.addEventListener("click", function (e) {
      // Only close if the click landed on the overlay itself,
      // not on the modal card or its children.
      if (!modalCard.contains(e.target)) {
        closeModal();
      }
    });
  }

  // Close modal on Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
    }
  });


  /* =========================================================
   *  5. BOOKING FORM SUBMISSION  ->  WhatsApp redirect
   * ========================================================= */
  if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // Gather field values
      var name = (bookingForm.querySelector('[name="name"]')?.value || "").trim();
      var phone = (bookingForm.querySelector('[name="phone"]')?.value || "").trim();
      var service = (bookingForm.querySelector('[name="service"]')?.value || "").trim();
      var date = (bookingForm.querySelector('[name="date"]')?.value || "").trim();
      var time = (bookingForm.querySelector('[name="time"]')?.value || "").trim();

      // Validate - every field must be filled
      if (!name || !phone || !service || !date || !time) {
        alert("Please fill in all fields before booking.");
        return;
      }

      // Build the WhatsApp message
      var message =
        "Hi Astha Makeover And Academy, I want to book " +
        service +
        " on " +
        date +
        " at " +
        time +
        ". My name is " +
        name +
        ", phone: " +
        phone +
        ".";

      // URL-encode and redirect
      var encoded = encodeURIComponent(message);
      var whatsappURL = "https://wa.me/916353107949?text=" + encoded;

      // Close the modal first, then redirect
      closeModal();
      window.open(whatsappURL, "_blank");
    });
  }


  /* =========================================================
   *  6. ACTIVE NAV LINK HIGHLIGHT
   *  Compares the current page URL with each nav link href
   *  and adds an "active" class to the matching link.
   * ========================================================= */
  var currentPath = window.location.pathname;
  var currentHash = window.location.hash;
  var currentHref = window.location.href;

  document.querySelectorAll(".nav-links a").forEach(function (link) {
    var linkHref = link.getAttribute("href");
    if (!linkHref) return;

    // Exact match on full href (covers absolute links)
    if (linkHref === currentHref) {
      link.classList.add("active");
      return;
    }

    // Match by pathname (e.g. "/about.html" === "/about.html")
    // Create a temporary anchor to resolve relative hrefs
    var tmp = document.createElement("a");
    tmp.href = linkHref;

    if (tmp.pathname === currentPath && tmp.hash === currentHash) {
      link.classList.add("active");
    }
  });


  /* =========================================================
   *  7. ENHANCED SCROLL REVEAL  (Intersection Observer)
   *
   *  Supports multiple animation directions:
   *    .reveal-on-scroll  -  fade up from below
   *    .reveal-left       -  slide in from left
   *    .reveal-right      -  slide in from right
   *    .reveal-scale      -  scale up from 90%
   *
   *  Sibling elements with reveal classes get a staggered
   *  delay (100ms between each) for a cascading effect.
   * ========================================================= */

  // CSS handles reveal styles (in style.css) including mobile overrides.
  // Collect all revealable elements
  var revealElements = document.querySelectorAll(
    ".reveal-on-scroll, .reveal-left, .reveal-right, .reveal-scale"
  );

  if (revealElements.length > 0 && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger siblings: find the index of this element among its
            // sibling reveal elements, then delay by index * 100ms
            var parent = entry.target.parentElement;
            var siblings = parent
              ? Array.from(parent.children).filter(function (c) {
                  return (
                    c.classList.contains("reveal-on-scroll") ||
                    c.classList.contains("reveal-left") ||
                    c.classList.contains("reveal-right") ||
                    c.classList.contains("reveal-scale")
                  );
                })
              : [];
            var index = siblings.indexOf(entry.target);
            var delay = index >= 0 ? index * 100 : 0; // 100ms stagger

            setTimeout(function () {
              entry.target.classList.add("revealed");
            }, delay);

            // Stop observing once revealed (animate only once)
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: if IntersectionObserver is not supported, reveal everything
    revealElements.forEach(function (el) {
      el.classList.add("revealed");
    });
  }


  /* =========================================================
   *  8. COUNTER ANIMATION  (for stats / numbers section)
   *
   *  Usage in HTML:
   *    <span data-count="500" data-suffix="+">0+</span>
   *
   *  The counter will animate from 0 to the target value
   *  with an ease-out cubic curve over 2 seconds when the
   *  element scrolls into view.
   * ========================================================= */

  /**
   * Animate a single counter element from 0 to its data-count value.
   * @param {HTMLElement} el - Element with data-count attribute
   */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "+";
    var duration = 2000;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);

      // Ease-out cubic for a satisfying deceleration
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  var counterElements = document.querySelectorAll("[data-count]");

  if (counterElements.length > 0 && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    counterElements.forEach(function (el) {
      counterObserver.observe(el);
    });
  }


  /* =========================================================
   *  9. PARALLAX EFFECT on hero section (subtle)
   *  The hero image card drifts slightly as the user scrolls,
   *  creating a depth illusion. Only active in the first 800px
   *  of scroll to avoid unnecessary calculations further down.
   * ========================================================= */
  // Parallax only on desktop (> 768px) to avoid mobile swipe issues
  // and avoid conflicting with the CSS heroFloat animation
  var heroImage = document.querySelector(".hero-image-card");

  if (heroImage && window.innerWidth > 768) {
    // Disable the CSS float animation when parallax is active
    heroImage.style.animation = "none";
    window.addEventListener("scroll", function () {
      var scrollY = window.scrollY;
      if (scrollY < 800) {
        heroImage.style.transform = "translateY(" + (scrollY * 0.06) + "px)";
      }
    });
  }


  /* =========================================================
   *  10. WHATSAPP FLOAT BUTTON  -  Smooth Appear
   *  The floating WhatsApp button fades in and scales up
   *  after the user has scrolled past 300px, keeping the
   *  hero section clean and distraction-free on first load.
   * ========================================================= */
  var whatsappBtn = document.querySelector(".whatsapp-float");

  if (whatsappBtn) {
    if (window.innerWidth <= 768) {
      // On mobile, always show the WhatsApp button
      whatsappBtn.style.opacity = "1";
      whatsappBtn.style.transform = "scale(1)";
    } else {
      // On desktop, fade in after scrolling 300px
      whatsappBtn.style.opacity = "0";
      whatsappBtn.style.transform = "scale(0.5)";
      whatsappBtn.style.transition = "opacity 0.4s ease, transform 0.4s ease, box-shadow 0.3s ease";

      window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
          whatsappBtn.style.opacity = "1";
          whatsappBtn.style.transform = "scale(1)";
        } else {
          whatsappBtn.style.opacity = "0";
          whatsappBtn.style.transform = "scale(0.5)";
        }
      });
    }
  }

});
