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
if (document.getElementById("authForm")) {
  document.getElementById("authForm").addEventListener("submit", async (e) =>
