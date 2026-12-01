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
  let userPaused = reducedMotion.matches;
  let pointerInside = false;
  let focusInside = false;
  let captionTimer;

  function updateHeroCaption() {
    const caption = heroCaptions[activeSlide];
    if (!caption || !heroCaption || !heroHeading || !heroCopy) return;

    window.clearTimeout(captionTimer);
    heroCaption.classList.add("is-changing");
    captionTimer = window.setTimeout(() => {
      heroHeading.innerHTML = caption.heading;
      heroCopy.textContent = caption.copy;
      window.requestAnimationFrame(() => heroCaption.classList.remove("is-changing"));
    }, reducedMotion.matches ? 0 : 180);
  }

  function updateCarousel() {
    carouselSlides.forEach((slide, index) => {
      const isActive = index === activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    carouselDots.forEach((dot, index) => {
      const isActive = index === activeSlide;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-pressed", String(isActive));
    });

    updateHeroCaption();
  }

  function showSlide(index) {
    activeSlide = (index + carouselSlides.length) % carouselSlides.length;
    updateCarousel();
  }

  function updateAutoplay() {
    window.clearInterval(timer);
    if (!userPaused && !pointerInside && !focusInside && !document.hidden) {
      timer = window.setInterval(() => showSlide(activeSlide + 1), 6000);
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
  carousel.addEventListener("pointerenter", () => {
    pointerInside = true;
    updateAutoplay();
  });
  carousel.addEventListener("pointerleave", () => {
    pointerInside = false;
    updateAutoplay();
  });
  carousel.addEventListener("focusin", () => {
    focusInside = true;
    updateAutoplay();
  });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      focusInside = false;
      updateAutoplay();
    }
  });
  document.addEventListener("visibilitychange", updateAutoplay);
  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        userPaused = true;
        updateAutoplay();
      }
    });
  }

  updateAutoplay();
}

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
const bookingDisclaimer = document.querySelector("#booking-disclaimer");
const consentCopy = bookingForm.querySelector(".consent-row span");
const BOOKING_ENDPOINT = "";
const PHP_BOOKING_ENDPOINT = bookingForm.dataset.bookingEndpoint || "";
const BUSINESS_EMAIL = "lordvillalon@gmail.com";
const localToday = new Date();
const dateOffset = localToday.getTimezoneOffset() * 60000;
bookingDate.min = new Date(localToday.getTime() - dateOffset).toISOString().slice(0, 10);

if (BOOKING_ENDPOINT) {
  submitButton.firstChild.textContent = "Send booking request ";
  consentCopy.textContent = "I agree Casa Juana may store my details in its private booking sheet and contact me about this request. My request is not confirmed until the cafe replies.";
  bookingDisclaimer.textContent = "Your request is emailed to the cafe and stored in its private booking sheet. Rates vary by date, guest count, and package.";
}

if (PHP_BOOKING_ENDPOINT) {
  submitButton.firstChild.textContent = "Send booking request ";
  consentCopy.textContent = "I agree Casa Juana may store my details and contact me about this request. My request is not confirmed until the cafe replies.";
  bookingDisclaimer.textContent = "Your request is saved for the cafe to review. Rates vary by date, guest count, and package.";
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
    bookingMessage.textContent = "Sending your booking request...";
    try {
      const response = await fetch(PHP_BOOKING_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
        body: new URLSearchParams(new FormData(bookingForm)),
        signal: AbortSignal.timeout(20000)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save your request.");
      bookingMessage.textContent = `${result.message} Reference: ${result.id}`;
    } catch (error) {
      bookingMessage.textContent = error.name === "TimeoutError" || error instanceof TypeError || error instanceof SyntaxError
        ? "We couldn't verify whether your request was saved. Retry with the same details, or call +63 960 385 0662."
        : error.message;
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
    bookingMessage.textContent = "Sending your request securely. A receipt will open in a new tab.";
    bookingForm.submit();
    return;
  }

  event.preventDefault();

  const booking = new FormData(bookingForm);
  const date = new Date(`${booking.get("date")}T12:00:00`);
  const formattedDate = new Intl.DateTimeFormat("en-PH", { dateStyle: "full" }).format(date);
  const message = [
    "Hello Casa Juana Cafe,",
    "I'd like to make a booking inquiry.",
    "",
    `Booking: ${booking.get("bookingType")}`,
    `Preferred date: ${formattedDate}`,
    `Preferred time: ${booking.get("time")}`,
    `Guests: ${booking.get("guests")}`,
    booking.get("occasion") ? `Occasion: ${booking.get("occasion")}` : "",
    `Name: ${booking.get("name")}`,
    `Contact: ${booking.get("contact")}`,
    booking.get("notes") ? `Details: ${booking.get("notes")}` : ""
  ].filter(Boolean).join("\n");

  const gmailUrl = new URL("https://mail.google.com/mail/");
  gmailUrl.searchParams.set("view", "cm");
  gmailUrl.searchParams.set("fs", "1");
  gmailUrl.searchParams.set("to", BUSINESS_EMAIL);
  gmailUrl.searchParams.set("su", `Casa Juana booking inquiry: ${booking.get("bookingType")}`);
  gmailUrl.searchParams.set("body", message);
  window.open(gmailUrl.toString(), "_blank", "noopener,noreferrer");
  bookingMessage.textContent = `Your inquiry is ready in Gmail. Press Send to contact the cafe at ${BUSINESS_EMAIL}. Your booking is not confirmed until the cafe replies.`;
});
