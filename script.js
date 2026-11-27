(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const header = document.querySelector(".site-header");
  const year = document.getElementById("year");

  const stored = localStorage.getItem("hh-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = stored || (prefersDark ? "dark" : "light");
  setTheme(initial);

  if (year) year.textContent = String(new Date().getFullYear());

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("hh-theme", next);
  });

  menuToggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(Boolean(open)));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
      menuToggle?.setAttribute("aria-label", "Open menu");
    });
  });

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 20);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 70}ms`;
      observer.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    const dark = theme === "dark";
    themeToggle?.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");
  const dateInput = document.getElementById("preferredDate");

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  bookingForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = ["fullName", "phone", "treatment", "duration", "preferredDate", "preferredTime"];
    let valid = true;

    fields.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const empty = !String(el.value || "").trim();
      el.classList.toggle("is-invalid", empty);
      if (empty) valid = false;
    });

    if (!valid) {
      showStatus("Please complete all required fields.", true);
      return;
    }

    const name = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const treatment = document.getElementById("treatment").value;
    const duration = document.getElementById("duration").value;
    const preferredDate = document.getElementById("preferredDate").value;
    const preferredTime = document.getElementById("preferredTime").value;
    const notes = document.getElementById("notes").value.trim();

    const message = [
      "Hi Healing Haven, I'd like to book a treatment.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Treatment: ${treatment}`,
      `Duration: ${duration}`,
      `Preferred date: ${preferredDate}`,
      `Preferred time: ${preferredTime}`,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const url = `https://wa.me/27844091677?text=${encodeURIComponent(message)}`;
    showStatus("Opening WhatsApp with your booking request…", false);
    window.open(url, "_blank", "noopener,noreferrer");
  });

  bookingForm?.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("input", () => {
      el.classList.remove("is-invalid");
      if (formStatus && !formStatus.hidden) {
        formStatus.hidden = true;
      }
    });
  });

  function showStatus(text, isError) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.textContent = text;
    formStatus.classList.toggle("is-error", Boolean(isError));
  }

  const spaceSlider = document.getElementById("spaceSlider");
  if (spaceSlider) {
    const slides = [...spaceSlider.querySelectorAll(".space-slide")];
    const dots = [...spaceSlider.querySelectorAll(".space-dot")];
    let index = 0;
    let timer = null;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const showSlide = (next) => {
      slides[index]?.classList.remove("is-active");
      dots[index]?.classList.remove("is-active");
      dots[index]?.setAttribute("aria-selected", "false");

      index = (next + slides.length) % slides.length;

      slides[index]?.classList.add("is-active");
      dots[index]?.classList.add("is-active");
      dots[index]?.setAttribute("aria-selected", "true");
    };

    const start = () => {
      if (reduceMotion || slides.length < 2) return;
      stop();
      timer = window.setInterval(() => showSlide(index + 1), 2000);
    };

    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        showSlide(i);
        start();
      });
    });

    spaceSlider.addEventListener("mouseenter", stop);
    spaceSlider.addEventListener("mouseleave", start);
    spaceSlider.addEventListener("focusin", stop);
    spaceSlider.addEventListener("focusout", start);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    start();
  }
})();
