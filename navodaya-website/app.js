const defaultState = {
  centreName: "Navodaya Innovation & Incubation Centre",
  tagline: "Ideas to impact",
  typedMessages: [
    "Mentoring student innovators from idea to prototype.",
    "Incubating projects in robotics, sustainability, and digital solutions.",
    "Connecting young founders with mentors, labs, and community challenges."
  ],
  mission: "Our mission is to identify promising ideas, mentor student innovators, and help teams transform prototypes into meaningful solutions for communities, schools, and local industries.",
  vision: "We envision a collaborative campus ecosystem where research, design, entrepreneurship, and social impact move together.",
  values: ["Design thinking", "Prototype labs", "Mentor network", "Community impact"],
  stats: { projects: 18, mentors: 12, events: 36 },
  projects: [
    {
      title: "Smart Irrigation Monitor",
      tag: "AgriTech",
      description: "A low-cost sensor system that helps campus gardens and local farmers reduce water usage with soil moisture alerts."
    },
    {
      title: "Assistive Reading Desk",
      tag: "Inclusive Design",
      description: "An accessible study desk concept with adjustable lighting, text magnification, and guided reading support."
    },
    {
      title: "Solar Learning Cart",
      tag: "Clean Energy",
      description: "A mobile solar-powered classroom kit for workshops, device charging, and science demonstrations."
    }
  ],
  team: [
    { name: "Dr. Meera Nair", role: "Centre Lead" },
    { name: "Arjun Rao", role: "Prototype Mentor" },
    { name: "Fatima Khan", role: "Startup Coach" },
    { name: "Riya Sen", role: "Student Coordinator" }
  ],
  contact: {
    intro: "Reach the centre team for project mentoring, events, incubation support, and partnership opportunities.",
    email: "innovation@navodaya.edu",
    phone: "+91 98765 43210",
    address: "Navodaya Campus, Innovation Block"
  },
  social: [
    { label: "LinkedIn", url: "https://www.linkedin.com" },
    { label: "Instagram", url: "https://www.instagram.com" },
    { label: "YouTube", url: "https://www.youtube.com" }
  ],
  logo: "assets/navodaya-logo-transparent.png"
};

const storageKey = "niic-site-state";
const credentialKey = "niic-admin-credentials";
const authKey = "niic-admin-authenticated";
const defaultCredentials = { username: "admin", password: "niic2026" };
const previousDefaultLogo = "assets/navodaya-logo.jpeg";
const accentColors = ["#1769e0", "#00a6d6", "#f5b63d", "#3157b7", "#d95d49"];
let state = loadState();
let typingTimer;

function loadState() {
  try {
    const savedState = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const mergedState = deepMerge(defaultState, savedState);
    if (mergedState.logo === previousDefaultLogo) {
      mergedState.logo = defaultState.logo;
    }
    return mergedState;
  } catch {
    return structuredClone(defaultState);
  }
}

function deepMerge(base, override) {
  const output = structuredClone(base);
  Object.entries(override || {}).forEach(([key, value]) => {
    if (value && typeof value === "object" && !Array.isArray(value) && output[key]) {
      output[key] = deepMerge(output[key], value);
    } else {
      output[key] = value;
    }
  });
  return output;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function getCredentials() {
  try {
    return { ...defaultCredentials, ...JSON.parse(localStorage.getItem(credentialKey) || "{}") };
  } catch {
    return { ...defaultCredentials };
  }
}

function saveCredentials(credentials) {
  localStorage.setItem(credentialKey, JSON.stringify(credentials));
}

function setNestedValue(path, value) {
  const keys = path.split(".");
  let target = state;
  keys.slice(0, -1).forEach((key) => {
    target[key] = target[key] || {};
    target = target[key];
  });
  target[keys.at(-1)] = value;
}

function getNestedValue(path) {
  return path.split(".").reduce((value, key) => value?.[key], state);
}

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function renderSite() {
  document.title = state.centreName;
  document.getElementById("brandName").textContent = state.centreName;
  document.getElementById("brandSubline").textContent = state.tagline;
  document.getElementById("heroTitle").textContent = state.centreName;
  document.getElementById("missionText").textContent = state.mission;
  document.getElementById("visionText").textContent = state.vision;
  document.getElementById("statProjects").textContent = state.stats.projects;
  document.getElementById("statMentors").textContent = state.stats.mentors;
  document.getElementById("statEvents").textContent = state.stats.events;
  document.getElementById("contactIntro").textContent = state.contact.intro;
  document.getElementById("contactEmail").textContent = state.contact.email;
  document.getElementById("contactEmail").href = `mailto:${state.contact.email}`;
  document.getElementById("contactPhone").textContent = state.contact.phone;
  document.getElementById("contactPhone").href = `tel:${state.contact.phone.replace(/[^\d+]/g, "")}`;
  document.getElementById("contactAddress").textContent = state.contact.address;
  document.getElementById("year").textContent = new Date().getFullYear();

  const brandMark = document.getElementById("brandMark");
  const logoSource = state.logo || defaultState.logo;
  brandMark.innerHTML = logoSource ? `<img src="${logoSource}" alt="">` : initials(state.centreName);

  document.getElementById("valuesGrid").innerHTML = state.values.map((value, index) => `
    <article class="value-card">
      <span>${index + 1}</span>
      <h3>${value}</h3>
      <p>${valueDescriptions[index % valueDescriptions.length]}</p>
    </article>
  `).join("");

  document.getElementById("projectGrid").innerHTML = state.projects.map((project, index) => `
    <article class="project-card" style="--accent:${accentColors[index % accentColors.length]}">
      <div class="project-meta">${project.tag}</div>
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${project.title}</h3>
      <p>${project.description}</p>
    </article>
  `).join("");

  document.getElementById("teamGrid").innerHTML = state.team.map((member) => `
    <article class="team-member">
      <div class="avatar">${initials(member.name)}</div>
      <strong>${member.name}</strong>
      <small>${member.role}</small>
    </article>
  `).join("");

  document.getElementById("socialLinks").innerHTML = state.social.map((item) => `
    <a href="${item.url}" target="_blank" rel="noreferrer">${item.label}</a>
  `).join("");

  renderAdminLists();
  startTyping();
}

const valueDescriptions = [
  "Structured workshops help teams understand users before building.",
  "Hands-on lab time supports rapid experiments and early validation.",
  "Faculty, alumni, and industry mentors guide teams through hard decisions.",
  "Every idea is encouraged to solve a real need beyond the classroom."
];

function startTyping() {
  clearTimeout(typingTimer);
  const target = document.getElementById("typedText");
  const messages = state.typedMessages.length ? state.typedMessages : defaultState.typedMessages;
  let messageIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const message = messages[messageIndex];
    target.textContent = message.slice(0, charIndex);

    if (!deleting && charIndex < message.length) {
      charIndex += 1;
      typingTimer = setTimeout(tick, 42);
    } else if (!deleting) {
      deleting = true;
      typingTimer = setTimeout(tick, 1500);
    } else if (charIndex > 0) {
      charIndex -= 1;
      typingTimer = setTimeout(tick, 20);
    } else {
      deleting = false;
      messageIndex = (messageIndex + 1) % messages.length;
      typingTimer = setTimeout(tick, 280);
    }
  }

  tick();
}

function bindNavigation() {
  const header = document.querySelector("[data-elevate]");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  function elevate() {
    header.classList.toggle("scrolled", window.scrollY > 24);
    document.documentElement.style.setProperty("--parallax", Math.min(window.scrollY * 0.12, 55));
  }

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });

  window.addEventListener("scroll", elevate, { passive: true });
  elevate();
}

function bindReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.16 });

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function fillAdminForms() {
  document.querySelectorAll("[data-field]").forEach((field) => {
    const path = field.dataset.field;
    const value = getNestedValue(path);
    field.value = Array.isArray(value)
      ? value.map((item) => typeof item === "string" ? item : `${item.label} | ${item.url}`).join("\n")
      : value ?? "";
  });
  document.getElementById("accountUsername").value = getCredentials().username;
}

function parseFieldValue(field) {
  const path = field.dataset.field;
  if (field.type === "number") return Number(field.value || 0);
  if (path === "typedMessages" || path === "values") {
    return field.value.split("\n").map((item) => item.trim()).filter(Boolean);
  }
  if (path === "social") {
    return field.value.split("\n").map((line) => {
      const [label, url] = line.split("|").map((part) => part?.trim());
      return label && url ? { label, url } : null;
    }).filter(Boolean);
  }
  return field.value.trim();
}

function bindAdmin() {
  document.querySelectorAll(".admin-tab[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".admin-view").forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });

  document.querySelectorAll("[data-admin-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.querySelectorAll("[data-field]").forEach((field) => setNestedValue(field.dataset.field, parseFieldValue(field)));
      saveState();
      renderSite();
      fillAdminForms();
    });
  });

  document.getElementById("projectForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    state.projects.push({
      title: form.title.value.trim(),
      tag: form.tag.value.trim(),
      description: form.description.value.trim()
    });
    form.reset();
    saveState();
    renderSite();
  });

  document.getElementById("teamForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    state.team.push({ name: form.name.value.trim(), role: form.role.value.trim() });
    form.reset();
    saveState();
    renderSite();
  });

  document.getElementById("logoUpload").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.logo = reader.result;
      saveState();
      renderSite();
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const credentials = getCredentials();
    const username = form.username.value.trim();
    const password = form.password.value;
    if (username === credentials.username && password === credentials.password) {
      sessionStorage.setItem(authKey, "true");
      form.reset();
      document.getElementById("loginStatus").textContent = "";
      setAdminAccess(true);
      return;
    }
    document.getElementById("loginStatus").textContent = "Incorrect username or password.";
  });

  document.getElementById("forgotPassword").addEventListener("click", () => {
    const recovery = document.getElementById("recoveryCard");
    recovery.hidden = !recovery.hidden;
  });

  document.getElementById("resetPassword").addEventListener("click", () => {
    saveCredentials(defaultCredentials);
    document.getElementById("loginStatus").textContent = "Password reset. Login with admin / niic2026.";
  });

  document.getElementById("logoutAdmin").addEventListener("click", () => {
    sessionStorage.removeItem(authKey);
    setAdminAccess(false);
  });

  document.getElementById("accountAdmin").addEventListener("submit", (event) => {
    event.preventDefault();
    const credentials = getCredentials();
    const username = document.getElementById("accountUsername").value.trim();
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const status = document.getElementById("accountStatus");

    if (currentPassword !== credentials.password) {
      status.textContent = "Current password is incorrect.";
      return;
    }
    if (newPassword !== confirmPassword) {
      status.textContent = "New passwords do not match.";
      return;
    }
    saveCredentials({ username, password: newPassword });
    event.currentTarget.reset();
    document.getElementById("accountUsername").value = username;
    status.textContent = "Account credentials changed successfully.";
  });

  setAdminAccess(sessionStorage.getItem(authKey) === "true");
}

function setAdminAccess(isAllowed) {
  document.getElementById("adminAuth").classList.toggle("hidden", isAllowed);
  const workspace = document.getElementById("adminWorkspace");
  workspace.classList.toggle("locked", !isAllowed);
  if (isAllowed) {
    workspace.classList.add("visible");
    fillAdminForms();
  }
}

function renderAdminLists() {
  document.getElementById("projectAdminList").innerHTML = state.projects.map((project, index) => `
    <article class="admin-item">
      <div><strong>${project.title}</strong><p>${project.tag} - ${project.description}</p></div>
      <button class="delete-btn" data-delete-project="${index}" type="button" aria-label="Delete project">x</button>
    </article>
  `).join("");

  document.getElementById("teamAdminList").innerHTML = state.team.map((member, index) => `
    <article class="admin-item">
      <div><strong>${member.name}</strong><p>${member.role}</p></div>
      <button class="delete-btn" data-delete-team="${index}" type="button" aria-label="Delete member">x</button>
    </article>
  `).join("");

  document.querySelectorAll("[data-delete-project]").forEach((button) => {
    button.addEventListener("click", () => {
      state.projects.splice(Number(button.dataset.deleteProject), 1);
      saveState();
      renderSite();
    });
  });

  document.querySelectorAll("[data-delete-team]").forEach((button) => {
    button.addEventListener("click", () => {
      state.team.splice(Number(button.dataset.deleteTeam), 1);
      saveState();
      renderSite();
    });
  });
}

function bindContactForm() {
  document.getElementById("contactForm").addEventListener("submit", (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    document.getElementById("formStatus").textContent = "Message captured for demo. Connect this form to your backend API when deploying.";
  });
}

bindNavigation();
bindReveal();
bindAdmin();
bindContactForm();
renderSite();
fillAdminForms();
