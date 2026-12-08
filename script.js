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

  /* ---------- Contact form: sends to Web3Forms, which emails the submission ---------- */
  const form = document.getElementById("contactForm");
  const status = form.querySelector(".form__status");
  const button = form.querySelector("button[type=submit]");
  const showError = (msg) => {
    status.style.color = "#f08a7a";
    status.textContent = msg;
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { name, phone, email } = form.elements;
    // Indian mobile: accept "98765 43210", "+91 98765-43210", "098765..." and keep the 10 digits
    const digits = phone.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    const checks = [
      [name, name.value.trim() !== "", "Please add your name."],
      [phone, /^[6-9]\d{9}$/.test(digits), "Please add a valid 10-digit mobile number."],
      [email, !email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), "That email doesn't look right."],
    ];
    checks.forEach(([field, ok]) => field.classList.toggle("invalid", !ok));
    const failed = checks.find(([, ok]) => !ok);
    if (failed) return showError(failed[2]);

    const body = new FormData(form);
    body.set("phone", `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`);
    if (!email.value.trim()) body.delete("email");

    const firstName = name.value.trim().split(" ")[0];
    button.disabled = true;
    status.style.color = "";
    status.textContent = "Sending…";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      status.textContent = `Thanks, ${firstName}. We'll call or WhatsApp you within a day.`;
      form.reset();
    } catch (err) {
      console.error("Contact form failed:", err);
      showError("Sorry, that didn't send. Please check your connection and try again.");
    } finally {
      button.disabled = false;
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
