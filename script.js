(() => {
  /* ---------- Mobile menu ---------- */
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

  /* ---------- Hero: someone flips the owner to "Human"; the agent run finishes ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const opts = document.querySelectorAll(".toolbar__opt");
  const steps = document.querySelectorAll(".run__steps li");
  const runStatus = document.getElementById("runStatus");
  const setOwner = (who) => opts.forEach((o) => o.classList.toggle("is-on", o.dataset.opt === who));
  const finish = () => { runStatus.textContent = "All done"; runStatus.classList.add("done"); };

  if (reduceMotion) {
    setOwner("human");
    steps.forEach((li) => li.classList.add("done"));
    finish();
  } else {
    setTimeout(() => setOwner("human"), 1400);
    steps.forEach((li, i) => setTimeout(() => li.classList.add("done"), 900 + i * 800));
    setTimeout(finish, 900 + steps.length * 800);
  }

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

  /* ---------- Contact form (front-end only; connect a form service later) ---------- */
  const form = document.getElementById("contactForm");
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { name, email } = form.elements;
    let ok = true;
    [name, email].forEach((field) => {
      const bad = !field.value.trim() ||
        (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
      field.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      status.style.color = "#f08a7a";
      status.textContent = "Please add your name and a valid work email.";
      return;
    }
    status.style.color = "";
    status.textContent = `Thanks, ${name.value.trim().split(" ")[0]}. We'll reply within a day.`;
    form.reset();
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
