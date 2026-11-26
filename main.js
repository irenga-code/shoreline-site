/* Page behaviour. Business details live in config.js. */
(function () {
  const C = window.SHORELINE || {};
  const $ = (s) => document.querySelector(s);
  const all = (s, fn) => document.querySelectorAll(s).forEach(fn);
  const digits = (v) => (v || "").replace(/\D/g, "");
  const wa = digits(C.whatsapp);
  const waLink = (text) => "https://wa.me/" + wa + "?text=" + encodeURIComponent(text);
  const hello = "Hello Shoreline, I would like to book a pickup.";

  // Fill placeholders only where a value has been provided
  if (digits(C.phone)) all("[data-phone]", (el) => {
    el.textContent = C.phone;
    el.href = "tel:+" + digits(C.phone);
  });
  if (wa) all("[data-whatsapp]", (el) => {
    el.textContent = C.whatsapp;
    el.href = waLink(hello);
  });
  if (wa) all("[data-ask]", (el) => {
    el.href = waLink("Hello Shoreline, what is the price for " + el.dataset.ask + "?");
  });
  all("[data-photo]", (el) => {
    const src = C.photos && C.photos[el.dataset.photo];
    if (!src) return;
    const img = new Image();
    img.alt = el.dataset.alt;
    img.onload = () => { el.replaceChildren(img); el.classList.add("has-image"); };
    img.src = src;
  });

  // Pop the pictures up in turn each time the row comes into view
  const row = $(".floaters");
  if ("IntersectionObserver" in window) {
    row.classList.add("ready");
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.3) row.classList.add("show");
      else if (!entry.isIntersecting) row.classList.remove("show");
    }, { threshold: [0, 0.3] }).observe(row);
  }

  // Top frame: show the pictures one after another
  const slides = document.querySelectorAll(".slides img");
  let current = 0;
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      if (document.body.classList.contains("paused")) return;
      const next = (current + 1) % slides.length;
      if (!slides[next].naturalWidth) return;
      slides.forEach((s) => s.classList.remove("was"));
      slides[current].classList.replace("on", "was");
      slides[next].classList.add("on");
      current = next;
    }, 3000);
  }

  $("#motion").addEventListener("click", (e) => {
    const on = document.body.classList.toggle("paused");
    e.target.setAttribute("aria-pressed", on);
    e.target.textContent = on ? "Play motion" : "Pause motion";
  });

  // Book Pickup dialog
  const dialog = $("#book-dialog");
  const goToForm = () => {
    $("#contact").scrollIntoView();
    $("#pickup-form input").focus({ preventScroll: true });
  };
  if (wa) {
    $("#book-text").textContent = "Message us on WhatsApp, or fill in the pickup form.";
    $("#book-whatsapp").href = waLink(hello);
    $("#book-whatsapp").hidden = false;
  }
  all("[data-book]", (b) => b.addEventListener("click", () => {
    if (dialog.showModal) dialog.showModal(); else goToForm();
  }));
  $("#book-close").addEventListener("click", () => dialog.close());
  $("#book-form").addEventListener("click", () => { dialog.close(); goToForm(); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  // Pickup form: builds a message. Nothing is sent or stored by this page.
  const form = $("#pickup-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const message = [
      hello,
      "Name: " + d.get("name"),
      "Phone: " + d.get("phone"),
      "Pickup area: " + d.get("area"),
      "Service: " + d.get("service"),
      "Time and notes: " + (d.get("notes") || "None")
    ].join("\n");
    $("#result-text").textContent = message;
    $("#result-status").textContent = wa
      ? "Your request is ready. It is not sent until you send it in WhatsApp."
      : "Not sent yet: our WhatsApp number is still to be added. You can copy your message for now.";
    $("#result-send").hidden = !wa;
    if (wa) $("#result-send").href = waLink(message);
    $("#result-copy").textContent = "Copy message";
    $("#result").hidden = false;
  });
  form.addEventListener("input", () => ($("#result").hidden = true));
  $("#result-copy").addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText($("#result-text").textContent);
      e.target.textContent = "Message copied";
    } catch (err) {
      e.target.textContent = "Select the text above to copy it";
    }
  });
})();
