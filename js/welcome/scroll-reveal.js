// Feature: Scroll Spy Navigation Highlight, Back-to-Top Button & Card Reveal
(function () {
    "use strict";

    function initScrollSpy() {
        var backTopBtn = document.getElementById("welcomeBackToTopBtn");
        var featureSec = document.getElementById("features");
        var pricingSec = document.getElementById("pricing");
        var navSectionLinks = Array.from(
            document.querySelectorAll('.navbar-controls a[href^="#"], .welcome-mobile-subbar a[href^="#"]')
        );

        function updateScrollSpy() {
            var y = window.scrollY || window.pageYOffset || 0;
            if (backTopBtn) backTopBtn.classList.toggle("visible", y > 220);

            var headerOffset = typeof window.rxGetStickyHeaderOffset === "function"
                ? window.rxGetStickyHeaderOffset()
                : 74;
            var spyOffset = headerOffset + 80;

            var currentHash = "#welcomeHeroTop";
            if (pricingSec && y + spyOffset >= pricingSec.offsetTop) {
                currentHash = "#pricing";
            } else if (featureSec && y + spyOffset >= featureSec.offsetTop) {
                currentHash = "#features";
            }

            navSectionLinks.forEach(function (link) {
                var href = link.getAttribute("href");
                link.classList.toggle("rx-nav-active", href === currentHash && currentHash !== "#welcomeHeroTop");
            });
        }

        window.addEventListener("scroll", updateScrollSpy, { passive: true });
        updateScrollSpy();
    }

    function initRevealAnimations() {
        var revealTargets = document.querySelectorAll(
            "#features .section-header, #features .feature-card, #pricing .section-header, #pricing .pricing-card, .stats-bar .stat-item"
        );

        var supportsObserver = "IntersectionObserver" in window;
        var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!supportsObserver || reducedMotion) return;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

        revealTargets.forEach(function (el, idx) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) return;
            el.classList.add("rx-reveal");
            el.style.transitionDelay = ((idx % 3) * 70) + "ms";
            observer.observe(el);
        });
    }

    window.addEventListener("DOMContentLoaded", function () {
        initScrollSpy();
        initRevealAnimations();
    });
})();
