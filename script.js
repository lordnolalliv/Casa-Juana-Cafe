const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.focus();
  }
});

const carousel = document.querySelector(".hero-carousel");
const carouselSlides = Array.from(document.querySelectorAll(".hero-photo"));
const carouselDots = Array.from(document.querySelectorAll(".carousel-dot"));
const carouselToggle = document.querySelector("[data-carousel-toggle]");
const heroOverlay = document.querySelector(".hero-overlay");
const heroCaption = document.querySelector("#hero-caption");
const heroHeading = document.querySelector("#hero-heading");
const heroCopy = document.querySelector("#hero-copy");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const heroCaptions = [
  {
    heading: "Good food.<br><em>Good company.</em>",
    copy: "A little taste of home, made for sharing. Join us for a cafe meal, celebrate with your people, or let us bring the feast to you."
  },
  {
    heading: "Gather 'round.<br><em>Celebrate together.</em>",
    copy: "From party trays to generous buffet spreads, make room for your favorite people and a table worth gathering around."
  },
  {
    heading: "Make room for<br><em>a little getaway.</em>",
    copy: "Spend the day poolside, enjoy a pickleball game, or settle in for an overnight stay in Alburquerque, Bohol."
  }
];

if (carousel && carouselSlides.length > 1 && carouselToggle) {
  let activeSlide = 0;
  let timer;
  let userPaused = false;
  let captionTimer;
  let exitTimer;
  let fadeTimer;

  function updateHeroCaption() {
    const caption = heroCaptions[activeSlide];
    if (!caption || !heroCaption || !heroHeading || !heroCopy) return;

    window.clearTimeout(captionTimer);
    heroCaption.classList.add("is-changing");
    captionTimer = window.setTimeout(() => {
      heroHeading.innerHTML = caption.heading;
      heroCopy.textContent = caption.copy;
      window.requestAnimationFrame(() => heroCaption.classList.remove("is-changing"));
    }, reducedMotion.matches ? 0 : 250);
  }

  function updateCarousel(previousSlide = -1) {
    window.clearTimeout(exitTimer);
    window.clearTimeout(fadeTimer);

    carouselSlides.forEach((slide, index) => {
      const isActive = index === activeSlide;
      const isExiting = index === previousSlide && previousSlide !== activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-exiting", isExiting);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    if (previousSlide !== -1 && previousSlide !== activeSlide) {
      if (heroOverlay && !reducedMotion.matches) {
        heroOverlay.classList.add("is-fading");
        fadeTimer = window.setTimeout(() => heroOverlay.classList.remove("is-fading"), 450);
      }
      exitTimer = window.setTimeout(() => {
        carouselSlides.forEach((slide) => slide.classList.remove("is-exiting"));
      }, 1450);
    }

    carouselDots.forEach((dot, index) => {
      const isActive = index === activeSlide;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-pressed", String(isActive));
    });

    updateHeroCaption();
  }

  function showSlide(index) {
    const previousSlide = activeSlide;
    activeSlide = (index + carouselSlides.length) % carouselSlides.length;
    updateCarousel(previousSlide);
  }

  function updateAutoplay() {
    window.clearInterval(timer);
    if (!userPaused && !document.hidden) {
      timer = window.setInterval(() => showSlide(activeSlide + 1), 4000);
    }

    carouselToggle.textContent = userPaused ? "▶" : "Ⅱ";
    carouselToggle.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
    carouselToggle.setAttribute("aria-pressed", String(userPaused));
  }

  document.querySelector("[data-carousel-prev]").addEventListener("click", () => {
    showSlide(activeSlide - 1);
    updateAutoplay();
  });
  document.querySelector("[data-carousel-next]").addEventListener("click", () => {
    showSlide(activeSlide + 1);
    updateAutoplay();
  });
  carouselDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      updateAutoplay();
    });
  });
  carouselToggle.addEventListener("click", () => {
    userPaused = !userPaused;
    updateAutoplay();
  });
  document.addEventListener("visibilitychange", updateAutoplay);

  updateAutoplay();
}

carouselSlides.forEach((slide) => {
  slide.addEventListener("error", () => slide.classList.add("is-broken"));
});

const bookingDate = document.querySelector("#booking-date");
const bookingTime = document.querySelector("#booking-time");
const bookingType = document.querySelector("#booking-type");
const bookingGuidance = document.querySelector("#booking-guidance");
const bookingDateLabel = document.querySelector("#booking-date-label");
const bookingTimeLabel = document.querySelector("#booking-time-label");
const guestCountLabel = document.querySelector("#guest-count-label");
const customerContact = document.querySelector("#customer-contact");
const bookingForm = document.querySelector("#booking-form");
const bookingMessage = document.querySelector("#form-message");
const submitButton = bookingForm.querySelector('button[type="submit"]');
const formStep = bookingForm.querySelector(".form-step");
const bookingDisclaimer = document.querySelector("#booking-disclaimer");
const formFallback = document.querySelector("#form-fallback");
const mailtoFallback = document.querySelector("#mailto-fallback");
const faqBookingAnswer = document.querySelector("#faq-booking-answer");
const consentCopy = bookingForm.querySelector(".consent-row span");
const BOOKING_ENDPOINT = "";
const PHP_BOOKING_ENDPOINT = bookingForm.dataset.bookingEndpoint || "";
const BUSINESS_EMAIL = "lordvillalon@gmail.com";
const localToday = new Date();
const dateOffset = localToday.getTimezoneOffset() * 60000;
bookingDate.min = new Date(localToday.getTime() - dateOffset).toISOString().slice(0, 10);

function setFormMessage(text, type = "") {
  bookingMessage.textContent = text;
  bookingMessage.classList.toggle("is-success", type === "success");
  bookingMessage.classList.toggle("is-error", type === "error");
}

function configureDirectSubmission(disclaimerText, consentText) {
  submitButton.firstChild.textContent = "Send booking request ";
  if (formStep) formStep.textContent = "DIRECT REQUEST";
  if (formFallback) formFallback.hidden = true;
  if (faqBookingAnswer) {
    faqBookingAnswer.textContent =
      "No. Submitting sends a booking request for the cafe to review. Your booking is only confirmed once Casa Juana replies with availability and rates.";
  }
  consentCopy.textContent = consentText;
  bookingDisclaimer.textContent = disclaimerText;
}

if (BOOKING_ENDPOINT) {
  configureDirectSubmission(
    "Your request is emailed to the cafe and stored in its private booking sheet. Rates vary by date, guest count, and package.",
    "I agree Casa Juana may store my details in its private booking sheet and contact me about this request. My request is not confirmed until the cafe replies."
  );
}

if (PHP_BOOKING_ENDPOINT) {
  configureDirectSubmission(
    "Your request is saved for the cafe to review. Rates vary by date, guest count, and package.",
    "I agree Casa Juana may store my details and contact me about this request. My request is not confirmed until the cafe replies."
  );
  const manilaParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const part = (type) => manilaParts.find((item) => item.type === type).value;
  bookingDate.min = `${part("year")}-${part("month")}-${part("day")}`;
}

function updateBookingConstraints() {
  const isCafeTable = bookingType.value === "Table reservation";
  const bookingCopy = {
    "Table reservation": ["Preferred date", "Preferred time", "Number of guests", "For a cafe table, choose a Monday to Saturday date and a time between 8:00 AM and 5:00 PM."],
    "Catering or packed meals": ["Event or delivery date", "Preferred delivery time", "How many people should we prepare for?", "Tell us the date, preferred delivery time, and approximate number of servings."],
    "Private event or venue": ["Preferred event date", "Preferred start time", "Expected number of guests", "Share your preferred event date and start time. Add package or setup questions in the notes."],
    "Pickleball court booking": ["Preferred court date", "Preferred start time", "Number of players", "Tell us your preferred date and start time, and how many players are in your group. Add session length or equipment questions in the notes."],
    "Pool day-use": ["Preferred visit date", "Preferred arrival time", "Number of guests", "Let us know your preferred visit date and group size. The cafe will confirm availability and details."],
    "Overnight stay": ["Preferred check-in date", "Approximate arrival time", "Number of guests", "Share your check-in date and approximate arrival time. Add the number of nights in the notes."]
  };
  const details = bookingCopy[bookingType.value];
  if (details) {
    bookingDateLabel.textContent = details[0];
    bookingTimeLabel.textContent = details[1];
    guestCountLabel.textContent = details[2];
    bookingGuidance.textContent = details[3] + " Your request is only confirmed when the cafe replies.";
  }
  bookingTime.min = isCafeTable ? "08:00" : "";
  bookingTime.max = isCafeTable ? "17:00" : "";

  const selectedDate = bookingDate.value
    ? new Date(`${bookingDate.value}T12:00:00`)
    : null;
  bookingDate.setCustomValidity(
    isCafeTable && selectedDate && selectedDate.getDay() === 0
      ? "Cafe table reservations are available Monday through Saturday. For Sunday events, choose another booking type."
      : ""
  );

  const timeIsOutsideCafeHours = isCafeTable && bookingTime.value &&
    (bookingTime.value < "08:00" || bookingTime.value > "17:00");
  bookingTime.setCustomValidity(
    timeIsOutsideCafeHours ? "Cafe table reservations are available from 8:00 AM to 5:00 PM." : ""
  );
}

bookingType.addEventListener("change", updateBookingConstraints);
bookingDate.addEventListener("input", updateBookingConstraints);
bookingTime.addEventListener("input", updateBookingConstraints);
updateBookingConstraints();

document.querySelectorAll("[data-booking-select]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const selected = trigger.dataset.bookingSelect;
    const hasOption = Array.from(bookingType.options).some((opt) => opt.value === selected);
    if (hasOption) {
      bookingType.value = selected;
      updateBookingConstraints();
    }
  });
});

function buildInquiryDetails() {
  const booking = new FormData(bookingForm);
  const rawDate = booking.get("date");
  const formattedDate = rawDate
    ? new Intl.DateTimeFormat("en-PH", { dateStyle: "full" }).format(new Date(`${rawDate}T12:00:00`))
    : "";
  const type = booking.get("bookingType") || "General inquiry";
  const body = [
    "Hello Casa Juana Cafe,",
    "I'd like to make a booking inquiry.",
    "",
    booking.get("bookingType") ? `Booking: ${booking.get("bookingType")}` : "",
    formattedDate ? `Preferred date: ${formattedDate}` : "",
    booking.get("time") ? `Preferred time: ${booking.get("time")}` : "",
    booking.get("guests") ? `Guests: ${booking.get("guests")}` : "",
    booking.get("occasion") ? `Occasion: ${booking.get("occasion")}` : "",
    booking.get("name") ? `Name: ${booking.get("name")}` : "",
    booking.get("contact") ? `Contact: ${booking.get("contact")}` : "",
    booking.get("notes") ? `Details: ${booking.get("notes")}` : ""
  ].filter(Boolean).join("\n");

  return { subject: `Casa Juana booking inquiry: ${type}`, body };
}

if (mailtoFallback) {
  mailtoFallback.addEventListener("click", (event) => {
    event.preventDefault();
    const { subject, body } = buildInquiryDetails();
    const mailtoUrl = `mailto:${BUSINESS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  });
}

function validateContact() {
  const value = customerContact.value.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const phone = value.replace(/[^\d+]/g, "");
  const isPhone = /^\+?\d{7,15}$/.test(phone);
  customerContact.setCustomValidity(
    isEmail || isPhone ? "" : "Enter a valid email address or phone number."
  );
}

customerContact.addEventListener("input", validateContact);

bookingForm.addEventListener("submit", async (event) => {
  if (submitButton.hidden) {
    event.preventDefault();
    reviewInquiry();
    return;
  }
  updateBookingConstraints();
  validateContact();
  if (!bookingForm.reportValidity()) {
    event.preventDefault();
    return;
  }

  if (PHP_BOOKING_ENDPOINT) {
    event.preventDefault();
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    bookingForm.setAttribute("aria-busy", "true");
    setFormMessage("Sending your booking request...");
    try {
      const response = await fetch(PHP_BOOKING_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
        body: new URLSearchParams(new FormData(bookingForm)),
        signal: AbortSignal.timeout(20000)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save your request.");
      setFormMessage(`${result.message} Reference: ${result.id}`, "success");
      bookingForm.reset();
      updateBookingConstraints();
    } catch (error) {
      const message = error.name === "TimeoutError" || error instanceof TypeError || error instanceof SyntaxError
        ? "We couldn't verify whether your request was saved. Retry with the same details, or call +63 960 385 0662."
        : error.message;
      setFormMessage(message, "error");
    } finally {
      submitButton.disabled = false;
      bookingForm.removeAttribute("aria-busy");
    }
    return;
  }

  if (BOOKING_ENDPOINT) {
    event.preventDefault();
    bookingForm.action = BOOKING_ENDPOINT;
    bookingForm.method = "post";
    bookingForm.target = "_blank";
    setFormMessage("Sending your request securely. A receipt will open in a new tab.", "success");
    bookingForm.submit();
    return;
  }

  event.preventDefault();

  const { subject, body } = buildInquiryDetails();
  const gmailUrl = new URL("https://mail.google.com/mail/");
  gmailUrl.searchParams.set("view", "cm");
  gmailUrl.searchParams.set("fs", "1");
  gmailUrl.searchParams.set("to", BUSINESS_EMAIL);
  gmailUrl.searchParams.set("su", subject);
  gmailUrl.searchParams.set("body", body);
  window.open(gmailUrl.toString(), "_blank", "noopener,noreferrer");
  setFormMessage(`Your inquiry is ready in Gmail. Press Send to contact the cafe at ${BUSINESS_EMAIL}. Your booking is not confirmed until the cafe replies.`, "success");
});

const revealGroups = [
  ".intro-copy, .intro-description",
  ".intro-facts > div",
  ".section-heading",
  ".offering-card",
  ".menu-photo, .menu-copy",
  ".booking-copy, .booking-form",
  ".faq-intro",
  ".faq-item",
  ".visit-heading, .visit-directions, .visit-map"
];

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealTargets = [];
  revealGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.classList.add("fade-reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index * 90, 270)}ms`);
      revealTargets.push(element);
    });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  revealTargets.forEach((element) => revealObserver.observe(element));
}

const fields = document.querySelector("#inquiry-fields");
const summary = document.querySelector("#summary");
function setReview(active) {
  fields.hidden = active;
  summary.hidden = submitButton.hidden = !active;
  (active ? summary.querySelector("h3") : bookingType).focus();
}
function reviewInquiry() {
  updateBookingConstraints();
  validateContact();
  if (!bookingForm.reportValidity()) return;
  summary.querySelector("p").textContent = buildInquiryDetails().body;
  setReview(true);
}
document.querySelector("#review").onclick = reviewInquiry;
document.querySelector("#edit").onclick = () => setReview(false);
bookingForm.addEventListener("reset", () => setReview(false));
bookingForm.addEventListener("invalid", () => {
  if (fields.hidden) setReview(false);
}, true);

const header = document.querySelector(".site-header");
const links = [...mainNav.querySelectorAll("a")];
function markSection() {
  document.body.classList.toggle("past-top", scrollY > 45);
  let current;
  for (const link of links) {
    const top = document.querySelector(link.hash).getBoundingClientRect().top;
    if (top <= header.offsetHeight + 60 && (!current || top > current.top)) current = {link, top};
  }
  for (const link of links) {
    if (current?.link === link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", markSection, {passive:true});
markSection();

const services = [
  ["Cafe", "1547592180-85f173990554", "Stop in for a meal or ask about packed lunches and local delivery.", 1],
  ["Catering", "1555244162-803834f70033", "Tell us your occasion, guest count and whether you prefer trays, packed meals or a buffet.", 2],
  ["Private events", "1519167758481-83f550bb49b3", "Planning a reunion or celebration? Ask about seating, setup and catering for your group.", 3],
  ["Pickleball", "1595435934249-5df7ed86e1c0", "Share your preferred court time and number of players. Ask about equipment before visiting.", 4],
  ["Pool day", "1576013551627-0cc20b96c2a7", "Plan a swim with friends. Check day-use hours, group rates and pool rules with the cafe.", 5],
  ["Overnight stays", "1611892440504-42a792e24d32", "Include your arrival date, number of nights and party size to ask about rooms.", 6]
];
const dishes = [
  ["Garlic fried rice", "1603133872878-684f208fb84b", "Toasted garlic, scallions and fluffy rice.", "Mains", "₱120", true],
  ["Grilled chicken", "1532550907401-a500c9a57435", "Citrus-marinated chicken with a smoky finish.", "Mains", "₱220"],
  ["Pancakes", "1528207776546-365bb710ee93", "A warm stack with butter and syrup.", "Sweets", "₱160"],
  ["Chocolate cake", "1578985545062-69928b1d9587", "Rich chocolate layers with soft frosting.", "Sweets", "₱140"],
  ["Iced coffee", "1461023058943-07fcbe16d735", "Coffee poured over ice with milk.", "Drinks", "₱110", true],
  ["Calamansi cooler", "1621263764928-df1444c5e859", "A bright citrus drink served over ice.", "Drinks", "₱90"]
];
const gallery = services.map(([name,id],i) => [name,id,"Sample photograph",["Dining","Dining","Events","Leisure","Leisure","Stays"][i]]);
const preview = document.querySelector("#preview");
const pager = preview.querySelector(".pager");
const plan = preview.querySelector("a");
const photo = (id,width) => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&q=82&w=" + width;
preview.querySelector(".dismiss").onclick = () => preview.close();
preview.onkeydown = event => {
  if (pager.hidden) return;
  if (event.key === "ArrowLeft") pager.firstElementChild.click();
  if (event.key === "ArrowRight") pager.lastElementChild.click();
};
function collection(selector, items) {
  const section = document.querySelector(selector);
  const tiles = section.querySelector(".tiles");
  const filters = section.querySelector(".filters");
  const isGallery = items === gallery;
  let visible = items;
  function show(index) {
    const [name,id,description,type,price] = visible[index];
    const img = preview.querySelector("img");
    img.src = photo(id,1500);
    img.alt = "Sample photo for " + name;
    preview.querySelector("h3").textContent = name;
    preview.querySelector("p").textContent = description + (price ? " Sample price " + price : "");
    pager.hidden = !isGallery;
    plan.hidden = isGallery;
    plan.onclick = () => {
      preview.close();
      bookingType.selectedIndex = price ? 1 : type;
      bookingType.dispatchEvent(new Event("change"));
      if (fields.hidden) setReview(false);
    };
    pager.firstElementChild.onclick = () => show((index + visible.length - 1) % visible.length);
    pager.lastElementChild.onclick = () => show((index + 1) % visible.length);
    if (!preview.open) preview.showModal();
  }
  function render(category) {
    visible = items.filter(item => category === "All" || item[3] === category);
    tiles.replaceChildren();
    visible.forEach(([name,id,description,type,price,featured], index) => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.innerHTML = '<img loading="lazy" alt="" src="' + photo(id,760) + '">' +
        '<span>' + name + '<small>' + (price || "↗") + '</small></span>' +
        (price ? '<p>' + description + '</p>' : '') +
        (featured ? '<b>Sample bestseller</b>' : '');
      tile.onclick = () => show(index);
      tiles.append(tile);
    });
    filters?.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", String(button.textContent === category)));
  }
  if (filters) for (const category of ["All", ...new Set(items.map(item => item[3]))]) {
    const button = document.createElement("button");
    button.textContent = category;
    button.onclick = () => render(category);
    filters.append(button);
  }
  render("All");
}
collection("#venue", services);
collection("#menu", dishes);
collection("#gallery", gallery);
document.querySelector(".mobile-book").onclick = () => {
  if (mainNav.classList.contains("is-open")) menuToggle.click();
};
