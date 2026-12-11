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

const choiceForm = document.querySelector("[data-choice-form]");

if (choiceForm) {
  const choiceTitle = choiceForm.querySelector("[data-choice-title]");
  const choiceKicker = choiceForm.querySelector("[data-choice-kicker]");
  const choiceLead = choiceForm.querySelector("[data-choice-lead]");
  const choiceBody = choiceForm.querySelector("[data-choice-body]");
  const choiceComposed = choiceForm.querySelector("[data-choice-composed]");
  const choiceCopy = choiceForm.querySelector("[data-choice-copy]");
  const phoneLabel = choiceForm.querySelector("[data-phone-label]");
  const phoneInput = choiceForm.querySelector("[name=phone]");
  const whereInput = choiceForm.querySelector("[name=where]");
  const organisationInput = choiceForm.querySelector("[name=organisation]");
  const noteInput = choiceForm.querySelector("[name=note]");
  const confirmLine = "The foundation will confirm what the gift covers before any account detail is shared.";
  const visitLine = "The foundation decides who goes. A visit happens only when the foundation has asked for it, and has said who will go.";
  const partnerLine = "A partnership leaves the foundation independent of your organisation.";
  const leads = {
    Household: `This gift is for food and essentials in a widow’s home. ${confirmLine}`,
    School: `This gift is for fees, uniform, and books for an agreed term. ${confirmLine}`,
    Stability: `This gift is for help with rent, or a small set of tools so a household can earn again. ${confirmLine}`,
    "Where the need is": "",
    "Household follow-up": `You are offering return visits after a gift, to record what changed and what is still needed. ${visitLine}`,
    "School checks": `You are offering to confirm attendance, and that fees paid by the foundation reached the school. ${visitLine}`,
    "Professional help": `You are offering bookkeeping, legal advice on registration, translation, or logistics. ${visitLine}`,
    "A local introducer": `You are offering to present a household, and then step back while the foundation confirms the need. ${partnerLine}`,
    "A specialist": `You are offering to receive a payment for a named household. ${partnerLine}`,
    "A funder": `You are offering a grant tied to one of the three areas of care. ${partnerLine}`,
  };
  const kinds = {
    gift: {
      kicker: "Give",
      offering: "A gift",
      phone: "optional",
      where: false,
      organisation: false,
      note: "optional",
      placeholder: "Anything you want the foundation to know.",
    },
    time: {
      kicker: "Volunteer",
      offering: "Time",
      phone: "required",
      where: true,
      organisation: false,
      note: "optional",
      placeholder: "What you can do, if you want to add it.",
    },
    partner: {
      kicker: "Partner",
      offering: "A partnership",
      phone: "required",
      where: false,
      organisation: true,
      note: "required",
      placeholder: "What the organisation can actually do.",
    },
  };
  let currentKind = "";
  let currentChoice = "";

  function setMode(input, mode) {
    const label = input.closest("label");
    const show = mode !== "off";
    label.hidden = !show;
    if (show && mode === "required") input.setAttribute("data-required", "");
    else input.removeAttribute("data-required");
    if (!show) input.value = "";
  }

  function clearChoiceErrors() {
    choiceForm.querySelectorAll(".is-invalid").forEach((field) => field.classList.remove("is-invalid"));
    choiceForm.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    choiceComposed.classList.remove("is-visible");
    if (choiceCopy) choiceCopy.textContent = "Copy message";
  }

  document.querySelectorAll(".choice").forEach((button) => {
    button.addEventListener("click", () => {
      const kind = button.dataset.kind;
      const choice = button.dataset.choice;
      const spec = kinds[kind];
      if (!spec) return;

      document.querySelectorAll(".choice").forEach((other) => {
        other.classList.toggle("is-chosen", other === button);
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });

      if (kind !== currentKind) {
        whereInput.value = "";
        organisationInput.value = "";
        noteInput.value = "";
      }
      currentKind = kind;
      currentChoice = choice;

      choiceKicker.textContent = spec.kicker;
      choiceTitle.textContent = choice;
      if (choice === "Where the need is" && kind === "gift") {
        choiceLead.textContent = `This is an unrestricted gift, for the most immediate confirmed request. ${confirmLine}`;
      } else if (choice === "Where the need is" && kind === "time") {
        choiceLead.textContent = `You are offering time that fits none of the three tasks. ${visitLine}`;
      } else {
        choiceLead.textContent = leads[choice] || "";
      }

      phoneLabel.innerHTML = spec.phone === "optional"
        ? 'Phone <span class="optional">(optional)</span>'
        : "Phone";
      setMode(phoneInput, spec.phone);
      setMode(whereInput, spec.where ? "required" : "off");
      setMode(organisationInput, spec.organisation ? "required" : "off");
      setMode(noteInput, spec.note);
      noteInput.placeholder = spec.placeholder;
      clearChoiceErrors();

      button.closest("section").append(choiceForm);
      choiceForm.hidden = false;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      choiceForm.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      choiceTitle.focus({ preventScroll: true });
    });
  });

  choiceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const spec = kinds[currentKind];
    if (!spec) return;
    const data = new FormData(choiceForm);
    let valid = true;

    choiceForm.querySelectorAll("[data-required]").forEach((field) => {
      if (field.closest("[hidden]")) return;
      const value = String(data.get(field.name) || "").trim();
      const error = field.parentElement.querySelector(".field-error");
      let message = "";
      if (!value) message = "This field is required.";
      else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "Enter a valid email address.";
      }
      field.classList.toggle("is-invalid", Boolean(message));
      if (error) error.textContent = message;
      if (message) valid = false;
    });

    if (!valid) return;

    const lines = [
      "Chinyere Udoma Foundation",
      "",
      `Name: ${String(data.get("name")).trim()}`,
      `Email: ${String(data.get("email")).trim()}`,
      `Phone: ${String(data.get("phone") || "").trim() || "Not given"}`,
      `Offering: ${spec.offering} — ${currentChoice}`,
    ];
    const where = String(data.get("where") || "").trim();
    const organisation = String(data.get("organisation") || "").trim();
    const note = String(data.get("note") || "").trim();
    if (where) lines.push(`Where: ${where}`);
    if (organisation) lines.push(`Organisation: ${organisation}`);
    if (note) lines.push("", note);
    choiceBody.textContent = lines.join("\n");
    choiceComposed.classList.add("is-visible");
    choiceComposed.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest",
    });
  });

  if (choiceCopy) {
    choiceCopy.addEventListener("click", async () => {
      const text = choiceBody.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        choiceCopy.textContent = "Copied";
      } catch {
        choiceCopy.textContent = "Select the message and copy it";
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
