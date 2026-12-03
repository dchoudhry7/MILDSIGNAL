(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile nav ---------- */
  const burger = document.getElementById("burger");
  const links = document.getElementById("navLinks");
  const closeMenu = () => {
    links.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  };
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Hero workflow: agent status + output highlights ---------- */
  const agentStep = document.getElementById("agentStep");
  const outputs = [...document.querySelectorAll(".node--out")];
  const steps = [
    { text: "Reading request…", out: -1 },
    { text: "Qualifying lead…", out: 0 },
    { text: "Drafting reply…", out: 1 },
    { text: "Booking a slot…", out: 2 },
    { text: "Done · 38 seconds", out: -1 },
  ];
  if (!reduceMotion && agentStep) {
    let i = 0;
    setInterval(() => {
      i = (i + 1) % steps.length;
      agentStep.textContent = steps[i].text;
      outputs.forEach((n, k) => n.classList.toggle("flash", k === steps[i].out));
    }, 1600);
  }

  /* ---------- Card hover glow follows the cursor ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- "What we build" tabs ---------- */
  const tabs = [...document.querySelectorAll(".tab")];
  const panels = [...document.querySelectorAll(".panel")];
  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      const on = p.dataset.panel === tab.dataset.tab;
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });
  };
  tabs.forEach((tab, idx) => {
    tab.tabIndex = tab.classList.contains("is-active") ? 0 : -1;
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      activate(next);
    });
  });

  /* ---------- Contact form (front-end only; connect to a form service later) ---------- */
  const form = document.getElementById("contactForm");
  const ok = form.querySelector(".form__ok");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name;
    const email = form.elements.email;
    let valid = true;
    [name, email].forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) valid = false;
    });
    if (!valid) {
      ok.textContent = "Please add your name and a valid work email.";
      ok.style.color = "#ff8a7a";
      return;
    }
    ok.style.color = "";
    ok.textContent = `Thanks, ${name.value.trim().split(" ")[0]}! We'll reply within one business day to book your audit.`;
    form.reset();
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
