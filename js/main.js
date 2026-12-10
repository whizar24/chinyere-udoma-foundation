const FOUNDATION_EMAIL = "";

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const form = document.querySelector("[data-contact-form]");

if (form) {
  const requestedRole = new URLSearchParams(window.location.search).get("as");
  const roleField = form.querySelector("[name=role]");
  if (roleField && requestedRole === "volunteer") {
    roleField.value = "A volunteer";
  }
}

if (form) {
  const composed = document.querySelector("[data-composed]");
  const composedBody = document.querySelector("[data-composed-body]");
  const copyButton = document.querySelector("[data-copy]");
  const mailLink = document.querySelector("[data-mail-link]");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    let valid = true;

    form.querySelectorAll("[data-required]").forEach((field) => {
      const value = String(data.get(field.name) || "").trim();
      const error = field.parentElement.querySelector(".field-error");
      let message = "";

      if (!value) message = "This field is required.";
      else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "Enter a valid email address.";
      } else if (field.name === "message" && value.length < 12) {
        message = "Please add a little more detail.";
      }

      field.classList.toggle("is-invalid", Boolean(message));
      if (error) error.textContent = message;
      if (message) valid = false;
    });

    if (!valid) return;

    const lines = [
      "Chinyere Udoma Foundation",
      "",
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Phone: ${data.get("phone") || "Not given"}`,
      `Writing as: ${data.get("role")}`,
      "",
      String(data.get("message")).trim(),
    ];
    const body = lines.join("\n");
    composedBody.textContent = body;
    composed.classList.add("is-visible");

    if (FOUNDATION_EMAIL && mailLink) {
      mailLink.hidden = false;
      mailLink.href = `mailto:${FOUNDATION_EMAIL}?subject=${encodeURIComponent(
        "Message for the Chinyere Udoma Foundation"
      )}&body=${encodeURIComponent(body)}`;
    }

    composed.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const text = composedBody.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        copyButton.textContent = "Copied";
      } catch {
        copyButton.textContent = "Select the message and copy it";
      }
    });
  }
}

const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (motionOk && !document.body.classList.contains("home") && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".page-hero:not(.work-hero), .section, .split, .chapter, .contact-layout, .sticky-intro"
  );
  let stagger = 0;
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (stagger < 3) {
          entry.target.style.animationDelay = `${stagger * 0.08}s`;
          stagger += 1;
        }
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
  );
  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}
