/* ============================================================
   ROOTED & RADIANT — Site Behaviour & REST API Integration
   ============================================================ */

const FALLBACK_SERVICES = [
  {
    id: "knotless", name: "The Signature Knotless Braid Experience", category: "braids", weekday: false, consult_only: false,
    blurb: "Sleek, lightweight knotless braids, refined to the fullness and length you prefer — a polished finish without a knot in sight.",
    base_price: 950, deposit_rate: 0.3,
    size_options: [{ label: "Fine", add: 300 }, { label: "Classic", add: 150 }, { label: "Full", add: 0 }],
    length_options: [{ label: "Shoulder", add: 0 }, { label: "Bra-strap", add: 150 }, { label: "Mid-back", add: 300 }, { label: "Waist & beyond", add: 450 }]
  },
  {
    id: "box-braids", name: "The Box Braid Retreat", category: "braids", weekday: false, consult_only: false,
    blurb: "Timeless, versatile box braids, tailored to your preferred fullness and length for an effortlessly polished result.",
    base_price: 900, deposit_rate: 0.3,
    size_options: [{ label: "Fine", add: 300 }, { label: "Classic", add: 150 }, { label: "Full", add: 0 }],
    length_options: [{ label: "Shoulder", add: 0 }, { label: "Bra-strap", add: 150 }, { label: "Mid-back", add: 300 }, { label: "Waist & beyond", add: 450 }]
  },
  {
    id: "faux-locs", name: "The Faux Locs Immersion", category: "braids", weekday: false, consult_only: false,
    blurb: "Soft, natural-looking faux locs finished from root to tip — a low-maintenance style built for full weeks.",
    base_price: 1000, deposit_rate: 0.3,
    size_options: [{ label: "Fine", add: 250 }, { label: "Classic", add: 100 }, { label: "Full", add: 0 }],
    length_options: [{ label: "Short", add: 0 }, { label: "Medium", add: 150 }, { label: "Long", add: 300 }, { label: "Extra long", add: 450 }]
  },
  {
    id: "cornrows", name: "The Sculpted Cornrow Experience", category: "braids", weekday: true, consult_only: false,
    blurb: "Clean, precise cornrows styled to suit you — ready in a fraction of the time, ideal between larger appointments.",
    base_price: 400, deposit_rate: 0.3,
    size_options: null,
    length_options: [{ label: "Short", add: 0 }, { label: "Medium", add: 80 }, { label: "Long", add: 160 }, { label: "Extra long", add: 240 }]
  },
  {
    id: "weave", name: "The Luxe Weave Install", category: "weaves", weekday: true, consult_only: false,
    blurb: "A flawless, natural-looking weave install using premium techniques for a seamless, long-wearing finish.",
    base_price: 850, deposit_rate: 0.3,
    size_options: null,
    length_options: [{ label: "Short", add: 0 }, { label: "Medium", add: 120 }, { label: "Long", add: 240 }, { label: "Extra long", add: 360 }]
  },
  {
    id: "silk-press", name: "The Signature Silk Press", category: "maintenance", weekday: true, consult_only: false,
    blurb: "A salon-quality silk press with a deep-conditioning treatment beforehand — smooth, healthy hair with lasting movement.",
    base_price: 450, deposit_rate: 0.3, size_options: null, length_options: null
  },
  {
    id: "maintenance", name: "The Healthy Hair Maintenance Experience", category: "maintenance", weekday: true, consult_only: false,
    blurb: "A restorative wash, deep-condition and trim, designed to keep your natural hair strong and thriving between styles.",
    base_price: 500, deposit_rate: 0.3, size_options: null, length_options: null
  },
  {
    id: "executive-refresh", name: "The Executive Refresh", category: "maintenance", weekday: true, consult_only: false,
    blurb: "A quick, polished wash and style — built for the woman with limited time and somewhere important to be.",
    base_price: 350, deposit_rate: 0.3, size_options: null, length_options: null
  },
  {
    id: "bridal", name: "The Bridal Home Experience", category: "bridal", weekday: true, consult_only: true,
    blurb: "A private trial and wedding-day styling experience, held entirely at your home, so the morning stays calm and unhurried. Final pricing is confirmed after a short consultation; the amount below reserves your consultation.",
    base_price: 500, deposit_rate: 1, size_options: null, length_options: null
  },
];

const WEEKEND_SLOTS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const WEEKDAY_SLOTS = ["07:00", "08:00", "17:00", "18:00", "19:00"];
const fmtR = (n) => "R" + Math.round(n).toLocaleString("en-ZA");

async function loadServices() {
  try {
    const res = await fetch(`${CONFIG.API_BASE_URL}/services`);
    if (!res.ok) throw new Error("Failed to load services");
    const data = await res.json();
    return data.services || FALLBACK_SERVICES;
  } catch {
    return FALLBACK_SERVICES;
  }
}

/* ---------- 1. NAV ---------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );
}

/* ---------- 2. SCROLL REVEAL ---------- */
document.querySelectorAll(".section, .hero, .page-hero").forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("in");
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---------- 3. SERVICES PAGE ---------- */
async function initServicesPage() {
  const servicesGrid = document.getElementById("servicesGrid");
  if (!servicesGrid) return;
  const services = await loadServices();
  servicesGrid.innerHTML = "";
  services.forEach((s) => {
    const card = document.createElement("div");
    card.className = "service-card";
    const customNote =
      s.size_options || s.length_options
        ? '<div class="service-custom-note">Fullness and length are refined with you when you reserve.</div>'
        : s.consult_only
        ? '<div class="service-custom-note">Reserves your private consultation — final pricing follows.</div>'
        : "";
    card.innerHTML = `
      <div class="service-top">
        <h3>${s.name}</h3>
      </div>
      <p style="color:var(--brown-soft); font-size:.92rem; margin:0;">${s.blurb}</p>
      ${customNote}
      <div class="service-price">
        <span class="amount">${s.consult_only ? fmtR(s.base_price) : "From " + fmtR(s.base_price)}</span>
        ${s.consult_only ? '<span class="dep">reservation fee</span>' : '<span class="dep">deposit from ' + fmtR(s.base_price * s.deposit_rate) + "</span>"}
      </div>
      <a href="book.html?style=${s.id}" class="btn btn-ghost">Reserve this experience</a>
    `;
    servicesGrid.appendChild(card);
  });
}
initServicesPage();

/* ---------- 4. GALLERY / PORTFOLIO ---------- */
const galleryGrid = document.getElementById("galleryGrid");
const GALLERY_KEY = "rr_gallery_v1";

function getGallery() {
  try {
    return JSON.parse(localStorage.getItem(GALLERY_KEY)) || [];
  } catch {
    return [];
  }
}
function saveGallery(items) {
  localStorage.setItem(GALLERY_KEY, JSON.stringify(items));
}

function renderGallery(filter = "all") {
  if (!galleryGrid) return;
  const items = getGallery();
  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);
  galleryGrid.innerHTML = "";

  if (shown.length === 0) {
    galleryGrid.innerHTML = `
      <div class="gallery-empty">
        <strong>The portfolio is being prepared</strong>
        Add photos of finished work using "Add photo to portfolio" above — each one is tagged and displayed here.
      </div>`;
    return;
  }
  shown.forEach((item) => {
    const el = document.createElement("div");
    el.className = "gallery-item";
    el.innerHTML = `
      <img src="${item.src}" alt="${item.label || "Work by Rooted & Radiant"}">
      <span class="tag">${item.label || item.category}</span>
      <button type="button" class="remove" aria-label="Remove photo">✕</button>
    `;
    el.querySelector("img").addEventListener("click", () => openLightbox(item.src));
    el.querySelector(".remove").addEventListener("click", (ev) => {
      ev.stopPropagation();
      saveGallery(getGallery().filter((g) => g.id !== item.id));
      renderGallery(document.querySelector(".filter-chip.active").dataset.filter);
    });
    galleryGrid.appendChild(el);
  });
}

const galleryUpload = document.getElementById("galleryUpload");
if (galleryUpload) {
  galleryUpload.addEventListener("change", (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const category = (prompt("Tag this upload — type one of: braids, weaves, maintenance, bridal", "braids") || "braids").trim().toLowerCase();
    const label = prompt("Optional short label for this photo (e.g. 'Signature Silk Press')", "") || "";
    let pending = files.length;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const items = getGallery();
        items.push({ id: "g" + Date.now() + Math.random().toString(16).slice(2), src: ev.target.result, category, label });
        saveGallery(items);
        pending--;
        if (pending === 0) renderGallery(document.querySelector(".filter-chip.active").dataset.filter);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  });
}

const filterRow = document.getElementById("filterRow");
if (filterRow) {
  filterRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    renderGallery(btn.dataset.filter);
  });
}

const lightbox = document.getElementById("lightbox");
if (lightbox) {
  const lightboxImg = document.getElementById("lightboxImg");
  window.openLightbox = (src) => {
    lightboxImg.src = src;
    lightbox.classList.add("open");
  };
  document.getElementById("lightboxClose").addEventListener("click", () => lightbox.classList.remove("open"));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.remove("open");
  });
}
function openLightbox(src) {
  if (window.openLightbox) window.openLightbox(src);
}
renderGallery("all");

/* ---------- 5. BOOKING FLOW (CONNECTED TO REST API) ---------- */
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  let SERVICES = [];
  let booking = {
    style: null,
    sizeIdx: null,
    lengthIdx: null,
    date: "",
    time: "",
    location: "",
    lat: null,
    lng: null,
    hairpiece: "Londie London (standard)",
    notes: "",
  };

  const styleGrid = document.getElementById("styleGrid");
  const customizePanel = document.getElementById("customizePanel");
  const customizeTitle = document.getElementById("customizeTitle");
  const sizeWrap = document.getElementById("sizeOptionsWrap");
  const sizeRow = document.getElementById("sizeOptionsRow");
  const lengthWrap = document.getElementById("lengthOptionsWrap");
  const lengthRow = document.getElementById("lengthOptionsRow");
  const livePrice = document.getElementById("livePrice");
  const liveDeposit = document.getElementById("liveDeposit");

  function selectStyle(id) {
    booking.style = SERVICES.find((s) => s.id === id);
    if (!booking.style) return;
    booking.sizeIdx = booking.style.size_options ? booking.style.size_options.length - 1 : null;
    booking.lengthIdx = booking.style.length_options ? 0 : null;
    document.querySelectorAll(".style-option").forEach((o) => o.classList.toggle("selected", o.dataset.id === id));
    renderCustomizePanel();
    renderDayNoteAndSlots();
  }

  function renderCustomizePanel() {
    const s = booking.style;
    if (!s) {
      customizePanel.style.display = "none";
      return;
    }
    customizePanel.style.display = "block";
    customizeTitle.textContent = `Refine your ${s.name.replace(/^The /, "")}`;

    if (s.size_options) {
      sizeWrap.style.display = "block";
      sizeRow.innerHTML = "";
      s.size_options.forEach((opt, idx) => {
        const pill = document.createElement("div");
        pill.className = "option-pill" + (idx === booking.sizeIdx ? " selected" : "");
        pill.innerHTML = `${opt.label}<span class="op-price">${opt.add > 0 ? "+" + fmtR(opt.add) : "included"}</span>`;
        pill.addEventListener("click", () => {
          booking.sizeIdx = idx;
          renderCustomizePanel();
        });
        sizeRow.appendChild(pill);
      });
    } else {
      sizeWrap.style.display = "none";
    }

    if (s.length_options) {
      lengthWrap.style.display = "block";
      lengthRow.innerHTML = "";
      s.length_options.forEach((opt, idx) => {
        const pill = document.createElement("div");
        pill.className = "option-pill" + (idx === booking.lengthIdx ? " selected" : "");
        pill.innerHTML = `${opt.label}<span class="op-price">${opt.add > 0 ? "+" + fmtR(opt.add) : "included"}</span>`;
        pill.addEventListener("click", () => {
          booking.lengthIdx = idx;
          renderCustomizePanel();
        });
        lengthRow.appendChild(pill);
      });
    } else {
      lengthWrap.style.display = "none";
    }

    const { total, deposit } = computeTotals();
    livePrice.textContent = fmtR(total);
    liveDeposit.textContent = s.consult_only ? "paid in full to reserve" : `deposit due now: ${fmtR(deposit)}`;
  }

  function computeTotals() {
    const s = booking.style;
    if (!s) return { total: 0, deposit: 0 };
    let total = s.base_price;
    if (s.size_options && booking.sizeIdx !== null) total += s.size_options[booking.sizeIdx].add;
    if (s.length_options && booking.lengthIdx !== null) total += s.length_options[booking.lengthIdx].add;
    const deposit = s.consult_only ? total : Math.round((total * s.deposit_rate) / 10) * 10;
    return { total, deposit };
  }

  const stepLabels = { 1: "lbl1", 2: "lbl2", 3: "lbl3", 4: "lbl4" };
  function goToStep(n) {
    document.querySelectorAll(".step-panel").forEach((p) => p.classList.toggle("active", +p.dataset.step === n));
    [1, 2, 3, 4].forEach((i) => {
      document.getElementById("segFill" + i).style.width = i <= n ? "100%" : "0%";
      document.getElementById(stepLabels[i]).classList.toggle("active", i === n);
    });
    if (n === 4) buildSummary();
    document.querySelector(".booking-card").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  document.getElementById("toStep2").addEventListener("click", () => {
    if (!booking.style) {
      alert("Please choose an experience first.");
      return;
    }
    booking.notes = document.getElementById("styleNotes").value;
    goToStep(2);
  });
  document.getElementById("toStep3").addEventListener("click", () => {
    if (!booking.date || !booking.time) {
      alert("Please choose an available date and time.");
      return;
    }
    goToStep(3);
  });
  document.getElementById("toStep4").addEventListener("click", () => {
    if (!booking.location) {
      alert("Please enter your address.");
      return;
    }
    goToStep(4);
  });
  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(+btn.dataset.back));
  });

  const dateInput = document.getElementById("bookingDate");
  const dayNote = document.getElementById("dayNote");
  const timeGrid = document.getElementById("timeGrid");
  const today = new Date();
  dateInput.min = today.toISOString().split("T")[0];

  dateInput.addEventListener("change", () => {
    booking.date = dateInput.value;
    booking.time = "";
    renderDayNoteAndSlots();
  });

  async function renderDayNoteAndSlots() {
    timeGrid.innerHTML = "";
    if (!booking.style) {
      dayNote.textContent = "Choose your experience first to see available days.";
      dayNote.classList.remove("warn");
      return;
    }
    if (!booking.date) {
      dayNote.textContent = `${booking.style.name} — choose a date to see available times.`;
      dayNote.classList.remove("warn");
      return;
    }

    const day = new Date(booking.date + "T00:00:00").getDay();
    const isWeekend = day === 0 || day === 6;

    if (!isWeekend && !booking.style.weekday) {
      dayNote.textContent = "This experience is reserved for weekends, so there's no need to rush. Please choose a Saturday or Sunday.";
      dayNote.classList.add("warn");
      return;
    }

    dayNote.classList.remove("warn");
    dayNote.textContent = "Checking live slot availability…";

    const baseSlots = isWeekend ? WEEKEND_SLOTS : WEEKDAY_SLOTS;
    let availableSet = new Set(baseSlots);
    let bookedSet = new Set();

    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}/availability?date=${encodeURIComponent(booking.date)}&service_id=${encodeURIComponent(booking.style.id)}`);
      if (res.ok) {
        const data = await res.json();
        availableSet = new Set(data.available_slots || []);
        bookedSet = new Set(data.booked_slots || []);
      }
    } catch {
      const isToday = booking.date === today.toISOString().split("T")[0];
      const nowHour = today.getHours();
      availableSet = new Set(baseSlots.filter((t) => !(isToday && +t.split(":")[0] <= nowHour)));
    }

    dayNote.textContent = isWeekend
      ? "Weekend availability shown below (already booked or past times are blocked)."
      : "Early-morning and evening availability shown below, suited to a working week.";

    baseSlots.forEach((t) => {
      const disabled = !availableSet.has(t) || bookedSet.has(t);
      const el = document.createElement("div");
      el.className = "time-slot" + (disabled ? " disabled" : "");
      el.textContent = t;
      if (!disabled) {
        el.addEventListener("click", () => {
          booking.time = t;
          document.querySelectorAll(".time-slot").forEach((s) => s.classList.remove("selected"));
          el.classList.add("selected");
        });
      }
      timeGrid.appendChild(el);
    });
  }

  document.querySelectorAll('input[name="hairpiece"]').forEach((r) => {
    r.addEventListener("change", () => {
      booking.hairpiece = r.value;
      document.getElementById("hpLondiePill").classList.toggle("selected", r.value.startsWith("Londie"));
      document.getElementById("hpOwnPill").classList.toggle("selected", !r.value.startsWith("Londie"));
    });
  });

  const locationInput = document.getElementById("locationInput");
  const mapBox = document.getElementById("mapBox");
  locationInput.addEventListener("input", () => {
    booking.location = locationInput.value;
  });

  function initMapsFallback() {
    mapBox.innerHTML = "Live map preview uses <code>GOOGLE_MAPS_API_KEY</code> in <code>.env</code>. Your address still works as plain text above.";
  }

  window.CONFIG_READY.then(() => {
    if (!CONFIG.GOOGLE_MAPS_API_KEY) {
      initMapsFallback();
      return;
    }
    window.initAutocomplete = function () {
      mapBox.innerHTML = '<div id="map-canvas"></div>';
      const map = new google.maps.Map(document.getElementById("map-canvas"), {
        center: { lat: -25.7479, lng: 28.2293 },
        zoom: 11,
        disableDefaultUI: true,
        styles: [{ elementType: "geometry", stylers: [{ color: "#F4EFE4" }] }],
      });
      const marker = new google.maps.Marker({ map });
      const autocomplete = new google.maps.places.Autocomplete(locationInput, {
        componentRestrictions: { country: "za" },
        fields: ["formatted_address", "geometry", "name"],
      });
      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        if (!place.geometry) return;
        map.setCenter(place.geometry.location);
        map.setZoom(15);
        marker.setPosition(place.geometry.location);
        booking.location = place.formatted_address || locationInput.value;
        booking.lat = place.geometry.location.lat();
        booking.lng = place.geometry.location.lng();
      });
    };
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${CONFIG.GOOGLE_MAPS_API_KEY}&libraries=places&callback=initAutocomplete`;
    script.async = true;
    script.onerror = initMapsFallback;
    document.head.appendChild(script);
  });

  function buildSummary() {
    const box = document.getElementById("summaryBox");
    const s = booking.style;
    const { deposit } = computeTotals();
    const parts = [];
    if (s.size_options) parts.push(s.size_options[booking.sizeIdx].label);
    if (s.length_options) parts.push(s.length_options[booking.lengthIdx].label);
    box.innerHTML = `
      <div class="summary-row"><span>Experience</span><span>${s ? s.name : "—"}</span></div>
      ${parts.length ? `<div class="summary-row"><span>Preference</span><span>${parts.join(" · ")}</span></div>` : ""}
      <div class="summary-row"><span>Date</span><span>${booking.date || "—"}</span></div>
      <div class="summary-row"><span>Time</span><span>${booking.time || "—"}</span></div>
      <div class="summary-row"><span>Location</span><span>${booking.location || "—"}</span></div>
      <div class="summary-row"><span>Hairpiece</span><span>${booking.hairpiece}</span></div>
      <div class="summary-row"><span>${s && s.consult_only ? "Reservation fee due now" : "Deposit due now"}</span><span>${fmtR(deposit)}</span></div>
    `;
  }

  const formMsg = document.getElementById("formMsg");
  const payBtn = document.getElementById("payBtn");

  function showMsg(text, type) {
    formMsg.textContent = text;
    formMsg.className = "form-msg show " + type;
  }

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const email = document.getElementById("clientEmail").value.trim();

    if (!booking.style || !booking.date || !booking.time || !booking.location) {
      showMsg("Please complete every step before securing your deposit.", "error");
      return;
    }
    if (!name || !phone || !email) {
      showMsg("Please fill in your name, cell number and email.", "error");
      return;
    }

    const s = booking.style;
    const fullness = s.size_options ? s.size_options[booking.sizeIdx].label : null;
    const length = s.length_options ? s.length_options[booking.lengthIdx].label : null;

    payBtn.disabled = true;
    showMsg("Locking in your slot with the booking API…", "loading");

    try {
      const apiRes = await fetch(`${CONFIG.API_BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: s.id,
          fullness,
          length,
          date: booking.date,
          time: booking.time,
          location: booking.location,
          hairpiece: booking.hairpiece,
          notes: booking.notes,
          client_name: name,
          client_phone: phone,
          client_email: email,
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        showMsg(apiData.error || "Could not create booking.", "error");
        payBtn.disabled = false;
        return;
      }

      const saved = apiData.booking;
      showMsg(`Reserved (${saved.reference})! Redirecting you to PayFast to settle your deposit…`, "ok");

      if (CONFIG.PAYFAST_MERCHANT_ID && CONFIG.PAYFAST_MERCHANT_KEY) {
        setTimeout(() => redirectToPayfast(saved), 900);
      } else {
        payBtn.disabled = false;
      }
    } catch (err) {
      showMsg("Network error connecting to the booking API.", "error");
      payBtn.disabled = false;
    }
  });

  function redirectToPayfast(savedBooking) {
    const s = booking.style;
    const action =
      CONFIG.PAYFAST_MODE === "live"
        ? "https://www.payfast.co.za/eng/process"
        : "https://sandbox.payfast.co.za/eng/process";

    const fields = {
      merchant_id: CONFIG.PAYFAST_MERCHANT_ID,
      merchant_key: CONFIG.PAYFAST_MERCHANT_KEY,
      return_url: CONFIG.PAYFAST_RETURN_URL,
      cancel_url: CONFIG.PAYFAST_CANCEL_URL,
      notify_url: CONFIG.PAYFAST_NOTIFY_URL,
      name_first: savedBooking.client_name,
      email_address: savedBooking.client_email,
      m_payment_id: savedBooking.reference,
      amount: Number(savedBooking.deposit_amount).toFixed(2),
      item_name: `${s.consult_only ? "Reservation fee" : "Deposit"} — ${s.name}`,
      item_description: `Appointment on ${savedBooking.booking_date} at ${savedBooking.booking_time}, ${savedBooking.location}`,
      custom_str1: savedBooking.booking_date,
      custom_str2: savedBooking.booking_time,
      custom_str3: savedBooking.location,
    };

    const payfastForm = document.getElementById("payfastForm");
    payfastForm.innerHTML = "";
    payfastForm.action = action;
    Object.entries(fields).forEach(([k, v]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = v;
      payfastForm.appendChild(input);
    });
    payfastForm.submit();
  }

  (async function initBookingPage() {
    SERVICES = await loadServices();
    styleGrid.innerHTML = "";
    SERVICES.forEach((s) => {
      const opt = document.createElement("div");
      opt.className = "style-option";
      opt.dataset.id = s.id;
      opt.innerHTML = `<div class="nm">${s.name}</div><div class="meta">${s.consult_only ? fmtR(s.base_price) + " reservation fee" : "From " + fmtR(s.base_price)}</div>`;
      opt.addEventListener("click", () => selectStyle(s.id));
      styleGrid.appendChild(opt);
    });
    const params = new URLSearchParams(window.location.search);
    const styleId = params.get("style");
    if (styleId && SERVICES.some((s) => s.id === styleId)) {
      selectStyle(styleId);
    }
  })();
}
