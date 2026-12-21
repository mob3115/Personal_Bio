/* ==========================================================================
   Mark O'Brien personal site behavior.
   Vanilla JS, no dependencies, no cookies, no localStorage.
   ========================================================================== */
(function () {
  "use strict";

  /* ── Configuration ──────────────────────────────────────────────────────
     Neither value is a secret: a Web3Forms access key is designed to be
     public, and a GoatCounter code is just a site name. Leave a value empty
     to switch that feature off (the form then falls back to the visitor's
     email app, and no analytics script is loaded). */
  const CONFIG = {
    web3formsAccessKey: "", // https://web3forms.com → free access key
    goatcounterCode: "", // https://www.goatcounter.com → e.g. "markobrien"
    contactEmail: "mob.j29@gmail.com",
  };

  const MIN_FILL_MS = 4000; // a real person needs a few seconds to write a message
  const REQUEST_TIMEOUT_MS = 15000;

  /* ── Helpers ────────────────────────────────────────────────────────── */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ── Footer year ────────────────────────────────────────────────────── */
  const year = $("#yr");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Nav: frosted background after scrolling ────────────────────────── */
  const nav = $("#nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ── Mobile menu ────────────────────────────────────────────────────── */
  const hamburger = $("#hamburger");
  const mobileMenu = $("#mobileMenu");

  if (hamburger && mobileMenu) {
    const setMenu = (open) => {
      hamburger.setAttribute("aria-expanded", String(open));
      hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileMenu.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
    };

    hamburger.addEventListener("click", () => {
      setMenu(hamburger.getAttribute("aria-expanded") !== "true");
    });

    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        setMenu(false);
        hamburger.focus();
      }
    });

    window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ── Scroll reveal ──────────────────────────────────────────────────── */
  const revealEls = $$(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
    // Hero content should never wait on the observer.
    requestAnimationFrame(() => {
      $$(".hero .reveal, .notfound .reveal").forEach((el) => el.classList.add("visible"));
    });
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ── Portrait: show a neutral placeholder if the photo is missing ───── */
  const portrait = $("#portrait");
  const portraitFallback = $("#portraitFallback");

  if (portrait && portraitFallback) {
    const showFallback = () => {
      portrait.hidden = true;
      portraitFallback.hidden = false;
    };
    portrait.addEventListener("error", showFallback);
    if (portrait.complete && portrait.naturalWidth === 0) showFallback();
  }

  /* ── Analytics (GoatCounter: cookie-free, no personal data) ─────────── */
  const doNotTrack = navigator.doNotTrack === "1" || window.doNotTrack === "1";

  if (/^[a-z0-9-]+$/i.test(CONFIG.goatcounterCode) && !doNotTrack) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.dataset.goatcounter = "https://" + CONFIG.goatcounterCode + ".goatcounter.com/count";
    document.head.appendChild(script);
  }

  /* ── Contact form ───────────────────────────────────────────────────── */
  const form = $("#contact-form");

  if (form) {
    const status = $(".form-status", form);
    const submitButton = $('button[type="submit"]', form);
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      name: (value) => (value.trim().length >= 2 ? "" : "Please enter your name."),
      email: (value) =>
        EMAIL_PATTERN.test(value.trim()) ? "" : "Please enter a valid email address.",
      topic: (value) => (value ? "" : "Please choose a topic."),
      message: (value) => {
        const length = value.trim().length;
        if (length < 10) return "Please write at least 10 characters.";
        if (length > 2000) return "Please keep your message under 2,000 characters.";
        return "";
      },
    };

    const validateField = (field) => {
      const rule = rules[field.name];
      if (!rule) return true;
      const error = rule(field.value);
      const wrapper = field.closest(".field");
      const errorEl = $(".field-error", wrapper);
      errorEl.textContent = error;
      wrapper.dataset.invalid = error ? "true" : "false";
      field.setAttribute("aria-invalid", error ? "true" : "false");
      return !error;
    };

    const control = (name) => form.elements.namedItem(name);
    const fields = Object.keys(rules).map(control);

    fields.forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
    });

    const setStatus = (message, state) => {
      status.textContent = message;
      status.dataset.state = state || "info";
      if (message) status.focus();
    };

    // Spam defence 1: remember when the visitor first touched the form.
    let firstTouch = 0;
    form.addEventListener("focusin", () => {
      if (!firstTouch) firstTouch = Date.now();
    });

    const sendWithService = async (data) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: CONFIG.web3formsAccessKey,
            subject: "Website inquiry: " + data.topic,
            from_name: data.name,
            name: data.name,
            email: data.email,
            topic: data.topic,
            message: data.message,
            botcheck: "", // Web3Forms' server-side honeypot
          }),
          signal: controller.signal,
        });
        const result = await response.json();
        return Boolean(result.success);
      } finally {
        clearTimeout(timer);
      }
    };

    const openEmailApp = (data) => {
      const subject = "Website inquiry: " + data.topic;
      const body = data.message + "\n\nThanks, " + data.name + " (" + data.email + ")";
      window.location.href =
        "mailto:" + CONFIG.contactEmail +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus("", "info");

      const results = fields.map(validateField);
      if (results.includes(false)) {
        fields[results.indexOf(false)].focus();
        return;
      }

      // Spam defence 2: honeypot. Real people never see or fill this field.
      // Spam defence 3: nobody types a message without ever focusing the form.
      // Bots get a convincing "success" and nothing is sent.
      if (control("hp-url").value !== "" || firstTouch === 0) {
        form.reset();
        setStatus("Thanks! Your message is on its way.", "info");
        return;
      }

      if (Date.now() - firstTouch < MIN_FILL_MS) {
        setStatus("Almost there. Please review your message and press send again.", "error");
        return;
      }

      const data = {
        name: control("name").value.trim(),
        email: control("email").value.trim(),
        topic: control("topic").value,
        message: control("message").value.trim(),
      };

      if (!CONFIG.web3formsAccessKey) {
        openEmailApp(data);
        setStatus(
          "Opening your email app. If nothing happens, write to " + CONFIG.contactEmail + ".",
          "info"
        );
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending…";

      try {
        const ok = await sendWithService(data);
        if (!ok) throw new Error("service rejected the message");
        form.reset();
        firstTouch = 0;
        fields.forEach((field) => {
          field.setAttribute("aria-invalid", "false");
          field.closest(".field").dataset.invalid = "false";
        });
        setStatus("Thanks! Your message was sent. I'll get back to you soon.", "info");
      } catch (error) {
        setStatus(
          "Sorry, that didn't go through. Please try again or email " + CONFIG.contactEmail + ".",
          "error"
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
      }
    });
  }
})();
