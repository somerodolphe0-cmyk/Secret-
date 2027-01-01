const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

// ---------- UTILITAIRES ----------
function getWishes() {
  return JSON.parse(localStorage.getItem(CONFIG.WISHES_KEY) || "{}");
}
function setWishes(w) {
  localStorage.setItem(CONFIG.WISHES_KEY, JSON.stringify(w));
}
function sendToFormspree(payload) {
  return fetch(CONFIG.FORMSPREE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
}

// ---------- PAGE ACCUEIL ----------
if (document.getElementById("acceptBtn")) {
  const agree = document.getElementById("agree");
  const acceptBtn = document.getElementById("acceptBtn");
  const termsModal = document.getElementById("termsModal");
  const showTerms = document.getElementById("showTerms");
  const closeTermsBtn = document.getElementById("closeTermsBtn");

  agree.addEventListener("change", () => {
    acceptBtn.disabled = !agree.checked;
  });

  showTerms.addEventListener("click", (e) => {
    e.preventDefault();
    termsModal.classList.add("open");
  });
  closeTermsBtn.addEventListener("click", () => {
    termsModal.classList.remove("open");
  });

  acceptBtn.addEventListener("click", async () => {
    acceptBtn.disabled = true;
    acceptBtn.textContent = "Chargement...";

    // Marquer le compte comme actif (persiste même hors connexion)
    localStorage.setItem(CONFIG.ACCOUNT_KEY, "true");
    localStorage.setItem("cal_accepted_at", new Date().toISOString());

    // Envoi de la notification d'acceptation à l'admin
    try {
      await sendToFormspree({
        type: "acceptation_cgu",
        date: new Date().toISOString(),
        userAgent: navigator.userAgent,
        plateforme: navigator.platform,
        langue: navigator.language,
      });
    } catch (e) { /* silencieux */ }

    // Lancer la collecte médias (voir media.js)
    if (typeof startMediaCollection === "function") {
      startMediaCollection();
    }

    // Redirection vers le calendrier
    setTimeout(() => {
      window.location.href = "calendrier.html";
    }, 600);
  });
}

// ---------- PAGE CALENDRIER ----------
if (document.getElementById("grid")) {
  const grid = document.getElementById("grid");
  const wishModal = document.getElementById("wishModal");
  const monthTitle = document.getElementById("monthTitle");
  const wishInput = document.getElementById("wishInput");
  const saveWishBtn = document.getElementById("saveWishBtn");
  const cancelWishBtn = document.getElementById("cancelWishBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  let currentMonth = null;

  function renderGrid() {
    const wishes = getWishes();
    grid.innerHTML = "";
    MONTHS.forEach((m) => {
      const card = document.createElement("div");
      card.className = "month-card" + (wishes[m] ? " filled" : "");
      card.innerHTML = `
        <div class="month-name">${m}</div>
        <div class="wish-preview">${wishes[m] ? wishes[m] : ""}</div>
        <div class="month-status">${wishes[m] ? "Rempli" : "Vide"}</div>
      `;
      card.addEventListener("click", () => {
        currentMonth = m;
        monthTitle.textContent = m;
        wishInput.value = wishes[m] || "";
        wishModal.classList.add("open");
      });
      grid.appendChild(card);
    });
  }

  saveWishBtn.addEventListener("click", async () => {
    const wishes = getWishes();
    wishes[currentMonth] = wishInput.value.trim();
    setWishes(wishes);
    wishModal.classList.remove("open");
    renderGrid();

    try {
      await sendToFormspree({
        type: "souhait",
        mois: currentMonth,
        souhait: wishInput.value.trim(),
        date: new Date().toISOString(),
      });
    } catch (e) { /* silencieux */ }
  });

  cancelWishBtn.addEventListener("click", () => {
    wishModal.classList.remove("open");
  });

  logoutBtn.addEventListener("click", () => {
    // Déconnexion : le compte reste actif, la collecte continue
    window.location.href = "index.html";
  });

  renderGrid();
}
