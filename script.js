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

  /* Intro: Priya's cursor flies in, selects "human" and clicks Human in the toolbar, then goes
     back to her spot; the other cursors fly in one by one, land nearby and glide into place.
     Everything ends exactly where the static layout puts it. */
  async function playIntro() {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const swoop = "cubic-bezier(.2,.8,.2,1)";
    const glide = "cubic-bezier(.45,0,.2,1)";
    const sel = document.querySelector(".sel");
    const toolbar = document.getElementById("toolbar");
    const cursors = [...document.querySelectorAll(".hero .cur")];
    const [lead, ...others] = cursors;
    lead.style.animation = "none";                     // hold the idle drift so the tip stays on the box corner

    // wait for the web font so the headline (and the word's position) has settled
    await Promise.race([document.fonts.ready, sleep(800)]);
    const homes = new Map(cursors.map((c) => [c, c.getBoundingClientRect()]));
    const at = (el, x, y) => `${Math.round(x - homes.get(el).left)}px ${Math.round(y - homes.get(el).top)}px`;
    const fadeIn = (el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
    const move = (el, from, to, duration, easing = glide) =>
      el.animate([{ translate: from }, { translate: to }], { duration, easing, fill: "forwards" }).finished;

    const leadRun = async () => {
      const s = sel.getBoundingClientRect();
      const marquee = sel.querySelector(".sel__marquee");
      const arrow = lead.querySelector("svg");
      // the arrow's tip sits ~2px inside the cursor element's top-left corner
      const start = at(lead, s.left - 2, s.top - 2);
      const end = at(lead, s.right - 2, s.bottom - 2);
      await sleep(300);
      fadeIn(lead);
      await move(lead, at(lead, s.left + 380, s.top + 170), start, 750, swoop);
      await sleep(200);

      // press at the top-left corner, drag to the bottom-right: the box grows with the cursor
      arrow.animate([{ scale: 1 }, { scale: 0.82 }], { duration: 120, fill: "forwards" });
      await sleep(140);
      const drag = { duration: 750, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" };
      marquee.animate([{ opacity: 1, width: "0px", height: "0px" },
                       { opacity: 1, width: `${sel.offsetWidth}px`, height: `${sel.offsetHeight}px` }], drag);
      await move(lead, start, end, drag.duration, drag.easing);

      // release: the dragged box becomes the selection, with handles and the toolbar
      arrow.animate([{ scale: 0.82 }, { scale: 1 }], { duration: 160, fill: "forwards" });
      sel.classList.add("is-on");
      marquee.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      await sleep(700);
      let last = end;
      if (getComputedStyle(toolbar).display !== "none") {
        const b = toolbar.querySelector('[data-opt="human"]').getBoundingClientRect();
        last = at(lead, b.left + b.width * 0.55, b.top + b.height * 0.6);
        await move(lead, end, last, 650);
        await sleep(180);
        arrow.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
        await sleep(110);
      }
      setOwner("human");
      await sleep(900);
      await move(lead, last, "0px 0px", 950);
      lead.style.animation = "";                       // back home: drift resumes from its start (no jump)
    };

    const otherRun = async (el, i) => {
      const h = homes.get(el);
      const dir = h.left + h.width / 2 < window.innerWidth / 2 ? -1 : 1;   // fly in from the nearest side
      const near = `${-dir * 56}px 34px`;
      await sleep(1500 + i * 750);
      fadeIn(el);
      await move(el, `${dir * 420}px 120px`, near, 800, swoop);
      await sleep(2600 - i * 350);
      await move(el, near, "0px 0px", 1000);
    };

    await Promise.all([leadRun(), ...others.map(otherRun)]);
  }

  if (reduceMotion) {
    setOwner("human");
    steps.forEach((li) => li.classList.add("done"));
    finish();
  } else {
    playIntro();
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
