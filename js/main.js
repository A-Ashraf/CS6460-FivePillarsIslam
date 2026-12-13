/* =============================================
   MAIN JS — main.js

   PSEUDOCODE OVERVIEW:
   1. Toggle hamburger menu on mobile
   2. Scroll-triggered animations (fade in elements
      when they enter the viewport)
   3. Active nav link highlighting based on current page
   ============================================= */


/* ─────────────────────────────────────────────
   STEP 1: HAMBURGER MENU TOGGLE (Mobile)
   PSEUDOCODE:
   - When user clicks the hamburger icon:
     - Toggle the .open class on #nav-links
     - IF .open is added: links slide down and become visible
     - IF .open is removed: links hide again
   ───────────────────────────────────────────── */
function toggleMenu() {
  const navLinks = document.getElementById('nav-links');
  if (navLinks) {
    navLinks.classList.toggle('open');
  }
}


/* ─────────────────────────────────────────────
   STEP 2: SCROLL-TRIGGERED ANIMATIONS
   PSEUDOCODE:
   - Find all elements with class .animate-in
   - Create an IntersectionObserver that watches
     when elements enter the viewport
   - When an element is 10% visible:
     → Add .visible class (triggers CSS animation)
     → Stop observing it (only animate once)
   ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  /* Find all elements that should animate on scroll */
  const animatedElements = document.querySelectorAll('.animate-in');

  /* Create observer: fires when 10% of element is visible */
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        /* Element entered viewport → trigger animation */
        entry.target.style.animationPlayState = 'running';
        /* Stop watching this element (only animate once) */
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1  /* Trigger when 10% of element is visible */
  });

  /* Start observing each animated element */
  animatedElements.forEach(function(el) {
    observer.observe(el);
  });
});


/* ─────────────────────────────────────────────
   STEP 3: ACTIVE NAV LINK HIGHLIGHTING
   PSEUDOCODE:
   - Get the current page filename from the URL
   - Loop through all nav links
   - IF a link's href matches the current page:
     → Add .active class (gold highlight)
   - ELSE: remove .active class
   ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  /* Extract just the filename from the full URL path */
  const currentPath = window.location.pathname;
  const currentPage = currentPath.substring(currentPath.lastIndexOf('/') + 1);

  /* Find all nav links */
  const navLinks = document.querySelectorAll('.nav-links a');

  navLinks.forEach(function(link) {
    /* Extract the filename from the link's href */
    const linkHref = link.getAttribute('href');
    const linkPage = linkHref.substring(linkHref.lastIndexOf('/') + 1);

    /* Compare: if this link points to the current page, mark active */
    if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});
