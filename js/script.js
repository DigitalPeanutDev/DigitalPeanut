/* =====================================================
   DIGITAL PEANUT | INTERACTIVE EXPERIENCE
   Vanilla JavaScript — no libraries required
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.querySelector(".header");
    const progressBar = document.querySelector(".scroll-progress span");
    const backToTop = document.querySelector(".back-to-top");
    const nav = document.querySelector(".nav-links");
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

    // Smooth navigation, including closing the mobile menu.
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const targetId = link.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const target = document.querySelector(targetId);
            if (!target) return;
            event.preventDefault();
            closeMobileMenu();
            target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        });
    });

    function closeMobileMenu() {
        if (!nav || !menuToggle) return;
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
            nav.classList.toggle("open", !isOpen);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMobileMenu();
        });
        document.addEventListener("click", event => {
            if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
        });
    }

    // Reveal sections as they enter the viewport.
    const revealElements = document.querySelectorAll(
        ".service-card, .solution-item, .section-heading, .services-intro, .service-experience, .about-content, .contact-info, .contact-form-card, .process-heading, .process-step, .process-note"
    );
    revealElements.forEach(element => element.classList.add("reveal"));

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
        revealElements.forEach(element => revealObserver.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("visible"));
    }

    // Service showcase: the text, interface and progress indicator move together.
    const serviceExperience = document.getElementById("service-experience");
    if (serviceExperience) {
        const tabs = Array.from(serviceExperience.querySelectorAll("[data-service]"));
        const copyPanels = Array.from(serviceExperience.querySelectorAll("[data-copy]"));
        const scenes = Array.from(serviceExperience.querySelectorAll("[data-scene]"));
        const counter = serviceExperience.querySelector(".visual-counter");
        let activeIndex = 0;

        const activateService = index => {
            if (index < 0 || index >= tabs.length || index === activeIndex) return;
            activeIndex = index;
            serviceExperience.dataset.active = String(index);
            tabs.forEach((tab, tabIndex) => {
                const active = tabIndex === index;
                tab.classList.toggle("is-active", active);
                tab.setAttribute("aria-selected", String(active));
                tab.setAttribute("tabindex", active ? "0" : "-1");
            });
            copyPanels.forEach((panel, panelIndex) => panel.classList.toggle("is-active", panelIndex === index));
            scenes.forEach((scene, sceneIndex) => scene.classList.toggle("is-active", sceneIndex === index));
            if (counter) counter.textContent = `0${index + 1} — 04`;
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => activateService(index));
            tab.addEventListener("keydown", event => {
                if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                let next = index;
                if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
                if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = tabs.length - 1;
                activateService(next);
                tabs[next].focus();
            });
        });
    }

    // Scroll state: sticky header, reading progress, back-to-top and active section.
    const pageSections = Array.from(document.querySelectorAll("main section[id]"));
    let scrollTicking = false;
    const updateScrollUI = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (header) header.classList.toggle("scrolled", scrollTop > 30);
        if (backToTop) backToTop.classList.toggle("visible", scrollTop > 650);

        let currentId = "home";
        pageSections.forEach(section => {
            if (section.getBoundingClientRect().top <= 150) currentId = section.id;
        });
        navLinks.forEach(link => {
            const active = link.getAttribute("href") === `#${currentId}`;
            link.classList.toggle("active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        });
        scrollTicking = false;
    };
    window.addEventListener("scroll", () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateScrollUI);
            scrollTicking = true;
        }
    }, { passive: true });
    updateScrollUI();

    if (backToTop) {
        backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
    }

    // Gentle cursor glow and hero tilt on fine-pointer devices only.
    const cursorGlow = document.querySelector(".cursor-glow");
    const heroVisual = document.querySelector(".hero-visual");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (finePointer && !reducedMotion) {
        if (cursorGlow) {
            document.addEventListener("pointermove", event => {
                cursorGlow.style.left = `${event.clientX}px`;
                cursorGlow.style.top = `${event.clientY}px`;
                cursorGlow.style.opacity = "1";
            }, { passive: true });
            document.addEventListener("pointerleave", () => cursorGlow.style.opacity = "0");
        }
        if (heroVisual) {
            heroVisual.addEventListener("pointermove", event => {
                const rect = heroVisual.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                heroVisual.style.transform = `perspective(1000px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg)`;
            });
            heroVisual.addEventListener("pointerleave", () => heroVisual.style.transform = "");
        }
    }

    // Footer year stays current automatically.
    const copyright = document.querySelector(".copyright");
    if (copyright) copyright.textContent = `© ${new Date().getFullYear()} Digital Peanut. All rights reserved.`;

    // Contact form: retain the existing Formspree endpoint and inline feedback.
    const contactForm = document.getElementById("project-form");
    const submitButton = document.getElementById("submit-button");
    const formStatus = document.getElementById("form-status");
    if (contactForm && submitButton && formStatus) {
        contactForm.addEventListener("submit", async event => {
            event.preventDefault();
            if (!contactForm.reportValidity()) return;

            const spamField = contactForm.querySelector('input[name="_gotcha"]');
            if (spamField && spamField.value.trim() !== "") {
                contactForm.reset();
                formStatus.className = "form-status success";
                formStatus.textContent = "Thank you. Your enquiry has been received.";
                return;
            }

            const originalButtonContent = submitButton.innerHTML;
            submitButton.disabled = true;
            submitButton.classList.add("is-sending");
            submitButton.textContent = "Sending enquiry...";
            formStatus.className = "form-status";
            formStatus.textContent = "";

            try {
                const response = await fetch(contactForm.action, {
                    method: "POST",
                    body: new FormData(contactForm),
                    headers: { Accept: "application/json" }
                });
                let result = {};
                try { result = await response.json(); } catch (_) { result = {}; }

                if (response.ok) {
                    formStatus.className = "form-status success";
                    formStatus.textContent = "Thanks for reaching out! Your enquiry has been sent to Digital Peanut. We'll be in touch soon.";
                    contactForm.reset();
                } else {
                    const message = result.errors?.length
                        ? result.errors.map(item => item.message).join(" ")
                        : "We couldn't send your enquiry. Please try again or email us directly.";
                    formStatus.className = "form-status error";
                    formStatus.textContent = message;
                }
            } catch (_) {
                formStatus.className = "form-status error";
                formStatus.textContent = "A connection error occurred. Please try again or email devdigitalpeanut@gmail.com.";
            } finally {
                submitButton.disabled = false;
                submitButton.classList.remove("is-sending");
                submitButton.innerHTML = originalButtonContent;
            }
        });
    }
});
