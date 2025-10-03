/******************** HEADER: load + active link + hamburger ********************/
document.addEventListener('DOMContentLoaded', function () {
  const headerTarget = document.getElementById('dynamic-header');
  if (headerTarget) {
    fetch('header.html')
      .then(r => r.text())
      .then(html => {
        headerTarget.innerHTML = html;

        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        headerTarget.querySelectorAll('#menu a').forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === currentPage);
        });

        const toggleBtn = headerTarget.querySelector('.hamburger');
        const menu = headerTarget.querySelector('#menu');
        if (toggleBtn && menu) toggleBtn.addEventListener('click', () => menu.classList.toggle('active'));
      });
  }
});

/************************ FORM ENDPOINT (FORMSPREE) ****************************/
const FORMSPREE_URL = "https://formspree.io/f/mgvzrjzz";

/** Universal sender to Formspree (supports optional file). */
async function submitToFormspree(dataObj, file) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(dataObj)) fd.append(k, v ?? "");
  if (file) fd.append("attachment", file, file.name);

  const res = await fetch(FORMSPREE_URL, {
    method: "POST",
    body: fd,
    headers: { Accept: "application/json" }
  });
  if (!res.ok) {
    let msg = "";
    try { msg = await res.text(); } catch {}
    throw new Error(`Formspree error: ${res.status} ${msg}`);
  }
}

/**************************** UX HELPERS ***************************************/
function disableButton(btn, on) {
  if (!btn) return;
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  btn.disabled = on;
  btn.textContent = on ? 'Submitting…' : btn.dataset.label;
}

/*************************** VALIDATION HELPERS ********************************/
function isValidMobile(m)  { return /^[0-9]{10}$/.test(m); }
function isValidPincode(p) { return /^[0-9]{6}$/.test(p); }
function isValidDateRange(startDate, endDate) {
  const start = new Date(startDate);
  const end   = new Date(endDate);
  const min   = new Date("2025-01-01");
  if (isNaN(start) || isNaN(end)) return { valid: false, message: "Please choose valid dates." };
  if (start < min)               return { valid: false, message: "Start date must be from 01 Jan 2025 onwards." };
  if (end <= start)              return { valid: false, message: "Completion date must be after the start date." };
  return { valid: true };
}
function isValidFileType(file) {
  const allowed = ["application/pdf", "image/jpeg", "image/png"];
  return !file || allowed.includes(file.type);
}
function limitWords(textarea, maxWords, counterId) {
  const words = textarea.value.trim().split(/\s+/).filter(Boolean);
  if (words.length > maxWords) textarea.value = words.slice(0, maxWords).join(" ");
  const counter = document.getElementById(counterId);
  if (counter) counter.textContent = `Words: ${Math.min(words.length, maxWords)} / ${maxWords}`;
}
function limitCharacters(textarea, maxChars, counterId) {
  if (textarea.value.length > maxChars) textarea.value = textarea.value.slice(0, maxChars);
  const counter = document.getElementById(counterId);
  if (counter) counter.textContent = `Characters: ${textarea.value.length} / ${maxChars}`;
}

/**************************** POPUP (QUOTE) ************************************/
function openPopup() {
  document.getElementById("quote-popup").style.display = "flex";
}
function closePopup() {
  document.getElementById("quote-popup").style.display = "none";
}

/** QUOTE form validate + send */
async function validateQuoteForm(event) {
  event.preventDefault();
  const btn = event.submitter; disableButton(btn, true);

  const name    = document.getElementById("name")?.value.trim()    || "";
  const email   = document.getElementById("email")?.value.trim()   || "";
  const mobile  = document.getElementById("mobile")?.value.trim()  || "";
  const message = document.getElementById("message")?.value.trim() || "";

  if (!name || !email || !mobile || !message) { alert("Please fill in all required fields."); return disableButton(btn,false), false; }
  if (!isValidMobile(mobile)) { alert("Mobile number must be exactly 10 digits."); return disableButton(btn,false), false; }
  const wordCount = message.split(/\s+/).filter(Boolean).length;
  if (wordCount > 50) { alert("Message cannot exceed 50 words."); return disableButton(btn,false), false; }

  try {
    await submitToFormspree({
      form: "Quote",
      name,
      email,
      mobile,
      message,
      _replyto: email,
      _subject: "New Quote Request from Website"
    });
    alert("✅ Your quote request has been submitted successfully!");
    closePopup();
  } catch (e) {
    console.error(e);
    alert("❌ Submission failed. Please try again.");
  } finally {
    disableButton(btn, false);
  }
  return true;
}

/************************ CIVIL FORM: validate + send **************************/
async function submitCivil(event) {
  const btn = event.submitter; disableButton(btn, true);
  const payload = {
    form: 'Civil',
    fullName:   document.getElementById("fullName")?.value.trim() || "",
    email:      document.getElementById("email")?.value.trim()    || "",
    mobile:     document.getElementById("mobile")?.value.trim()   || "",
    state:      document.getElementById("state")?.value.trim()    || "",
    city:       document.getElementById("city")?.value.trim()     || "",
    pincode:    document.getElementById("pincode")?.value.trim()  || "",
    workType:   document.getElementById("workType")?.value.trim() || "",
    budget:     document.getElementById("budget")?.value.trim()   || "",
    startDate:  document.getElementById("startDate")?.value       || "",
    endDate:    document.getElementById("endDate")?.value         || "",
    projectType:document.getElementById("projectType")?.value.trim() || "",
    message:    document.getElementById("message")?.value.trim()  || "",
    _replyto:   document.getElementById("email")?.value.trim()    || "",
    _subject:   "New Civil Enquiry"
  };
  const file = document.getElementById("document")?.files?.[0];

  try {
    await submitToFormspree(payload, file);
    alert("✅ Civil enquiry submitted successfully!");
    document.getElementById("civilForm")?.reset();
    const cc = document.getElementById("charCounter"); if (cc) cc.textContent = `Characters: 0 / 500`;
  } catch (e) {
    console.error(e);
    alert("❌ Submission failed. Please try again.");
  } finally {
    disableButton(btn, false);
  }
  return true;
}
function validateCivilForm(event) {
  event.preventDefault();
  const mobile   = document.getElementById("mobile")?.value.trim()  || "";
  const pincode  = document.getElementById("pincode")?.value.trim() || "";
  const startDate= document.getElementById("startDate")?.value      || "";
  const endDate  = document.getElementById("endDate")?.value        || "";
  const documentFile = document.getElementById("document")?.files?.[0] || null;
  const message  = document.getElementById("message")?.value.trim() || "";

  const required = ["fullName","mobile","email","state","city","pincode","workType","budget","startDate","endDate","projectType"];
  for (const id of required) {
    const el = document.getElementById(id);
    const v = el ? (el.value || "").trim() : "";
    if (!v) { alert(`Please fill out the field: ${id}`); return false; }
  }
  if (!isValidMobile(mobile))  { alert("Mobile number must be exactly 10 digits."); return false; }
  if (!isValidPincode(pincode)){ alert("Pincode must be exactly 6 digits.");     return false; }
  const dateCheck = isValidDateRange(startDate, endDate);
  if (!dateCheck.valid) { alert(dateCheck.message); return false; }
  if (!isValidFileType(documentFile)) { alert("Only PDF, JPG, or PNG files are allowed."); return false; }
  if (message.length > 500) { alert("Message must not exceed 500 characters."); return false; }

  return submitCivil(event);
}

/********************** ELECTRICAL FORM: validate + send ***********************/
async function submitElectrical(event) {
  const btn = event.submitter; disableButton(btn, true);
  const payload = {
    form: 'Electrical',
    fullName: document.getElementById("elec-fullName")?.value.trim() || "",
    email:    document.getElementById("elec-email")?.value.trim()    || "",
    mobile:   document.getElementById("elec-mobile")?.value.trim()   || "",
    state:    document.getElementById("elec-state")?.value.trim()    || "",
    city:     document.getElementById("elec-city")?.value.trim()     || "",
    pincode:  document.getElementById("elec-pincode")?.value.trim()  || "",
    workType: document.getElementById("elec-workType")?.value.trim() || "",
    budget:   document.getElementById("elec-budget")?.value.trim()   || "",
    startDate:document.getElementById("elec-startDate")?.value       || "",
    endDate:  document.getElementById("elec-endDate")?.value         || "",
    projectType: document.getElementById("elec-projectType")?.value.trim() || "",
    message:  document.getElementById("elec-message")?.value.trim()  || "",
    _replyto: document.getElementById("elec-email")?.value.trim()    || "",
    _subject: "New Electrical Enquiry"
  };
  const file = document.getElementById("elec-document")?.files?.[0];

  try {
    await submitToFormspree(payload, file);
    alert("✅ Electrical enquiry submitted successfully!");
    document.getElementById("electricalForm")?.reset();
    const cc = document.getElementById("charCounterElectrical"); if (cc) cc.textContent = `Characters: 0 / 500`;
  } catch (e) {
    console.error(e);
    alert("❌ Submission failed. Please try again.");
  } finally {
    disableButton(btn, false);
  }
  return true;
}
function validateElectricalForm(event) {
  event.preventDefault();
  const required = [
    { id: "elec-fullName" , name: "Full Name" },
    { id: "elec-mobile"   , name: "Mobile Number", regex: /^[0-9]{10}$/ },
    { id: "elec-email"    , name: "Email Address" },
    { id: "elec-state"    , name: "State" },
    { id: "elec-city"     , name: "City" },
    { id: "elec-pincode"  , name: "Pincode", regex: /^[0-9]{6}$/ },
    { id: "elec-workType" , name: "Type of Work" },
    { id: "elec-budget"   , name: "Estimated Budget" },
    { id: "elec-startDate", name: "Start Date" },
    { id: "elec-endDate"  , name: "End Date" },
    { id: "elec-projectType", name: "Project Type" }
  ];
  for (const f of required) {
    const v = document.getElementById(f.id)?.value.trim() || "";
    if (!v || (f.regex && !f.regex.test(v))) { alert(`Please enter a valid ${f.name}.`); return false; }
  }
  const startDate = document.getElementById("elec-startDate")?.value || "";
  const endDate   = document.getElementById("elec-endDate")?.value   || "";
  const file      = document.getElementById("elec-document")?.files?.[0] || null;
  const message   = document.getElementById("elec-message")?.value.trim() || "";

  const dateCheck = isValidDateRange(startDate, endDate);
  if (!dateCheck.valid) { alert(dateCheck.message); return false; }
  if (!isValidFileType(file)) { alert("Only PDF, JPG, or PNG files are allowed."); return false; }
  if (message.length > 500) { alert("Description must not exceed 500 characters."); return false; }

  return submitElectrical(event);
}

/********************* FABRICATION FORM: validate + send ***********************/
async function submitFabrication(event) {
  const btn = event.submitter; disableButton(btn, true);
  const payload = {
    form: 'Fabrication',
    fullName: document.getElementById("fab-fullName")?.value.trim() || "",
    email:    document.getElementById("fab-email")?.value.trim()    || "",
    mobile:   document.getElementById("fab-mobile")?.value.trim()   || "",
    state:    document.getElementById("fab-state")?.value.trim()    || "",
    city:     document.getElementById("fab-city")?.value.trim()     || "",
    pincode:  document.getElementById("fab-pincode")?.value.trim()  || "",
    workType: document.getElementById("fab-workType")?.value.trim() || "",
    budget:   document.getElementById("fab-budget")?.value.trim()   || "",
    startDate:document.getElementById("fab-startDate")?.value       || "",
    endDate:  document.getElementById("fab-endDate")?.value         || "",
    projectType: document.getElementById("fab-projectType")?.value.trim() || "",
    message:  document.getElementById("fab-message")?.value.trim()  || "",
    _replyto: document.getElementById("fab-email")?.value.trim()    || "",
    _subject: "New Fabrication Enquiry"
  };
  const file = document.getElementById("fab-document")?.files?.[0];

  try {
    await submitToFormspree(payload, file);
    alert("✅ Fabrication enquiry submitted successfully!");
    document.getElementById("fabricationForm")?.reset();
    const cc = document.getElementById("charCounterFabrication"); if (cc) cc.textContent = `Characters: 0 / 500`;
  } catch (e) {
    console.error(e);
    alert("❌ Submission failed. Please try again.");
  } finally {
    disableButton(btn, false);
  }
  return true;
}
function validateFabricationForm(event) {
  event.preventDefault();
  const required = [
    { id: "fab-fullName", name: "Full Name" },
    { id: "fab-mobile",   name: "Mobile Number", regex: /^[0-9]{10}$/ },
    { id: "fab-email",    name: "Email Address" },
    { id: "fab-state",    name: "State" },
    { id: "fab-city",     name: "City" },
    { id: "fab-pincode",  name: "Pincode", regex: /^[0-9]{6}$/ },
    { id: "fab-workType", name: "Type of Work" },
    { id: "fab-budget",   name: "Estimated Budget" },
    { id: "fab-startDate",name: "Start Date" },
    { id: "fab-endDate",  name: "Completion Date" },
    { id: "fab-projectType", name: "Project Category" }
  ];
  for (const f of required) {
    const v = document.getElementById(f.id)?.value.trim() || "";
    if (!v || (f.regex && !f.regex.test(v))) { alert(`Please enter a valid ${f.name}.`); return false; }
  }
  const startDate = document.getElementById("fab-startDate")?.value || "";
  const endDate   = document.getElementById("fab-endDate")?.value   || "";
  const file      = document.getElementById("fab-document")?.files?.[0] || null;
  const message   = document.getElementById("fab-message")?.value.trim() || "";

  const dateCheck = isValidDateRange(startDate, endDate);
  if (!dateCheck.valid) { alert(dateCheck.message); return false; }
  if (!isValidFileType(file)) { alert("Only PDF, JPG, or PNG files are allowed."); return false; }
  if (message.length > 500) { alert("Description must not exceed 500 characters."); return false; }

  return submitFabrication(event);
}

/*********************** LOGISTICS FORM: validate + send ***********************/
async function submitLogistics(event) {
  const btn = event.submitter; disableButton(btn, true);
  const payload = {
    form: 'Logistics',
    fullName: document.getElementById("log-fullName")?.value.trim() || "",
    email:    document.getElementById("log-email")?.value.trim()    || "",
    mobile:   document.getElementById("log-mobile")?.value.trim()   || "",
    state:    document.getElementById("log-state")?.value.trim()    || "",
    city:     document.getElementById("log-city")?.value.trim()     || "",
    pincode:  document.getElementById("log-pincode")?.value.trim()  || "",
    workType: document.getElementById("log-workType")?.value.trim() || "",
    budget:   document.getElementById("log-budget")?.value.trim()   || "",
    startDate:document.getElementById("log-startDate")?.value       || "",
    endDate:  document.getElementById("log-endDate")?.value         || "",
    projectType: document.getElementById("log-projectType")?.value?.trim() || "",
    message:  document.getElementById("log-message")?.value.trim()  || "",
    goodsDesc:      document.getElementById("log-goodsDesc")?.value.trim() || "",
    weightCategory: document.getElementById("log-weightCategory")?.value || "",
    packages:       document.getElementById("log-packages")?.value || "",
    transportMode:  document.getElementById("log-transportMode")?.value || "",
    vehicleType:    document.getElementById("log-vehicleType")?.value || "",
    _replyto: document.getElementById("log-email")?.value.trim() || "",
    _subject: "New Logistics/Warehousing Enquiry"
  };
  const file = document.getElementById("log-document")?.files?.[0];

  try {
    await submitToFormspree(payload, file);
    alert("✅ Logistics enquiry submitted successfully!");
    document.getElementById("logisticsForm")?.reset();
    const cc = document.getElementById("charCounterLogistics"); if (cc) cc.textContent = `Characters: 0 / 500`;
  } catch (e) {
    console.error(e);
    alert("❌ Submission failed. Please try again.");
  } finally {
    disableButton(btn, false);
  }
  return true;
}
function validateLogisticsForm(event) {
  event.preventDefault();
  const required = [
    { id: "log-fullName",  name: "Full Name" },
    { id: "log-mobile",    name: "Mobile Number", regex: /^[0-9]{10}$/ },
    { id: "log-email",     name: "Email Address" },
    { id: "log-state",     name: "State" },
    { id: "log-city",      name: "City" },
    { id: "log-pincode",   name: "Pincode", regex: /^[0-9]{6}$/ },
    { id: "log-workType",  name: "Logistics Type" },
    { id: "log-budget",    name: "Estimated Budget" },
    { id: "log-startDate", name: "Pickup Date" },
    { id: "log-endDate",   name: "Delivery Date" }
  ];
  for (const f of required) {
    const v = document.getElementById(f.id)?.value.trim() || "";
    if (!v || (f.regex && !f.regex.test(v))) { alert(`Please enter a valid ${f.name}.`); return false; }
  }
  const startDate = document.getElementById("log-startDate")?.value || "";
  const endDate   = document.getElementById("log-endDate")?.value   || "";
  const file      = document.getElementById("log-document")?.files?.[0] || null;
  const message   = document.getElementById("log-message")?.value.trim() || "";

  const dateCheck = isValidDateRange(startDate, endDate);
  if (!dateCheck.valid) { alert(dateCheck.message); return false; }
  if (!isValidFileType(file)) { alert("Only PDF, JPG, or PNG files are allowed."); return false; }
  if (message.length > 500) { alert("Description must not exceed 500 characters."); return false; }

  return submitLogistics(event);
}

/* ===== Contact page logic (independent, but reuses global helpers if available) ===== */
const USE_FORMSPREE = true;
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mgvzrjzz"; // your Formspree ID

(function initContact() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', onContactSubmit);
})();

function onContactSubmit(e) {
  e.preventDefault();
  const btn = e.submitter;
  if (typeof disableButton === 'function') disableButton(btn, true);

  const name = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email').value.trim();
  const mobile = document.getElementById('contact-mobile').value.trim();
  const message = document.getElementById('contact-message').value.trim();

  if (!name || !email || !mobile || !message) {
    alert('Please fill out all required fields.');
    if (typeof disableButton === 'function') disableButton(btn, false);
    return false;
  }
  if (!/^[0-9]{10}$/.test(mobile)) {
    alert('Mobile number must be exactly 10 digits.');
    if (typeof disableButton === 'function') disableButton(btn, false);
    return false;
  }

  if (USE_FORMSPREE) {
    return submitContactToFormspree({ name, email, mobile, message })
      .finally(() => typeof disableButton === 'function' && disableButton(btn, false));
  } else if (typeof postJSON === 'function' && typeof SCRIPT_URL === 'string' && SCRIPT_URL.includes('https://script.google.com/macros')) {
    return submitToAppsScript({ name, email, mobile, message })
      .finally(() => typeof disableButton === 'function' && disableButton(btn, false));
  } else {
    alert('Submission endpoint not configured.');
    if (typeof disableButton === 'function') disableButton(btn, false);
    return false;
  }
}

/* 🔁 RENAMED to avoid collision */
async function submitContactToFormspree(payload) {
  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        form: 'Contact',
        name: payload.name,
        email: payload.email,
        mobile: payload.mobile,
        message: payload.message
      })
    });
    if (!res.ok) throw new Error('Network error');
    alert('✅ Your message has been sent successfully!');
    document.getElementById('contactForm').reset();
    return true;
  } catch (err) {
    console.error(err);
    alert('⚠️ Submission failed. Please try again.');
    return false;
  }
}

/* ===== Tenders form handler ===== */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("tenderInfo");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // ✅ Check all required fields (every input/select/textarea must be filled)
    let allFilled = true;
    form.querySelectorAll("input, select, textarea").forEach(el => {
      if (!el.value.trim()) {
        allFilled = false;
        el.style.border = "2px solid red";
      } else {
        el.style.border = "";
      }
    });

    if (!allFilled) {
      alert("⚠️ Please fill in all fields before submitting the form.");
      return;
    }

    const formData = new FormData(form);

    try {
      const res = await fetch(form.action, {
        method: form.method,
        body: formData,
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        alert("✅ Thank you! Your request has been received.\n\n📩 We’ll email you the tender details within a few hours.");
        form.reset();
      } else {
        alert("⚠️ Submission failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("⚠️ Network error. Please try again.");
    }
  });
});

/* Strike animation on scroll */
document.addEventListener('DOMContentLoaded', () => {
  const strips = document.querySelectorAll('.vs-strip[data-animate]');
  if (!('IntersectionObserver' in window)) {
    strips.forEach(s => s.classList.add('play'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { 
        e.target.classList.add('play');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  strips.forEach(s => obs.observe(s));
});

/* ===== FOOTER: dynamic load on all pages ===== */
document.addEventListener('DOMContentLoaded', () => {
  const footerTarget = document.createElement('div');
  footerTarget.id = 'dynamic-footer';
  document.body.appendChild(footerTarget);
  fetch('footer.html').then(r => r.text()).then(html => { footerTarget.innerHTML = html; });
});

/* Set page titles */
(function setTitle() {
  const titles = {
    'index.html': 'Yashvriti Infrastructure — Home',
    'tenders.html': 'Indian Railway Tenders — Yashvriti Infrastructure',
    'about.html': 'About Us — Yashvriti Infrastructure',
    'blog.html': 'News & Blog — Yashvriti Infrastructure',
    'civil.html': 'Civil Construction — Yashvriti Infrastructure',
    'electrical.html': 'Electrical Contracting — Yashvriti Infrastructure',
    'fabrication.html': 'Fabrication & Structure — Yashvriti Infrastructure',
    'logistics.html': 'Logistics & Warehousing — Yashvriti Infrastructure',
    'contact.html': 'Contact Us — Yashvriti Infrastructure'
  };
  const page = location.pathname.split('/').pop() || 'index.html';
  if (titles[page]) document.title = titles[page];
})();

/* Loader overlay */
function showLoader() {
  document.getElementById("loader").style.display = "flex";
}
function hideLoader() {
  document.getElementById("loader").style.display = "none";
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("button, a.cta-button").forEach(el => {
    el.addEventListener("click", () => {
      showLoader();
      setTimeout(hideLoader, 2000);
    });
  });
});
document.addEventListener("DOMContentLoaded", function () {
  const services = document.querySelector(".services");
  if (services && !document.querySelector(".auto-ad-slot")) {
    const adContainer = document.createElement("div");
    adContainer.className = "auto-ad-slot";
    adContainer.innerHTML = `
      <ins class="adsbygoogle"
           style="display:block; text-align:center; margin:20px auto; min-height:250px;"
           data-ad-client="ca-pub-6179181540371536"
           data-ad-slot="XXXXXXXXXX"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
    `;
    services.insertAdjacentElement("beforebegin", adContainer);
    try {
      (adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {}
  }
});