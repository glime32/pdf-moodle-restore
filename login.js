// Connexion auto : clique "CAS - Universite de Montpellier" sur Moodle,
// puis "Se connecter" sur la page CAS des que Bitwarden a rempli le mot de passe.
// Saisie a la main, erreur affichee, changement de mot de passe : rien n est envoye.
(() => {
  // anti-boucle : 1 essai max par 30 s (mauvais mot de passe => pas de spam)
  const now = Date.now();
  if (now - (+sessionStorage.getItem("autoLogin") || 0) < 30000) return journal.noter("pas_d_essai", { cause: "dernier essai il y a moins de 30 s" });

  const surMoodle = location.hostname === "moodle.umontpellier.fr";
  if (surMoodle && !location.pathname.startsWith("/login/")) return;

  const texte = el => (el.innerText || el.value || el.textContent || "").toLowerCase();
  const erreurAffichee = () => [...document.querySelectorAll("#loginErrorsPanel, .banner-danger, .alert-danger")].some(el => el.checkVisibility());

  function essayer() {
    if (surMoodle) {
      const b = [...document.querySelectorAll("a, button")]
        .find(el => texte(el).includes("cas - universit"));
      if (!b) return false;
      sessionStorage.setItem("autoLogin", now);
      b.click();
      journal.noter("bouton_cas", { ms: Date.now() - now });
      return true;
    }
    if (document.readyState === "loading") return false;
    // un seul mot de passe, a cote d un identifiant : sinon c est une page de changement
    const [mdp, autre] = document.querySelectorAll("input[type=password]");
    if (!mdp || autre || !mdp.value || !mdp.form || !mdp.form.querySelector("[name=username]") || erreurAffichee()) return false;
    sessionStorage.setItem("autoLogin", now);
    const b = [...mdp.form.querySelectorAll("button, input[type=submit]")]
      .find(el => texte(el).includes("connecter")) || mdp.form.querySelector("[type=submit]");
    journal.noter("connexion_envoyee", { bouton: !!b, ms: Date.now() - now });
    journal.vider();
    b ? b.click() : mdp.form.requestSubmit();
    return true;
  }

  // reagit tout de suite a chaque changement de la page (remplissage Bitwarden
  // compris) + petit sondage au cas ou, pendant 60 s max
  let fait = false;
  const arreter = () => { fait = true; obs.disconnect(); clearInterval(t); };
  const tenter = () => {
    if (!fait && essayer()) arreter();
  };
  const obs = new MutationObserver(tenter);
  obs.observe(document, { childList: true, subtree: true, attributes: true });
  // une vraie frappe ou un collage passe par beforeinput, un remplissage automatique non
  document.addEventListener("beforeinput", e => {
    if (fait || surMoodle || !e.isTrusted || e.inputType === "insertReplacementText") return;
    arreter();
    journal.noter("pas_d_essai", { cause: "saisie a la main" });
  }, true);
  document.addEventListener("input", tenter, true);
  document.addEventListener("change", tenter, true);
  const t = setInterval(tenter, 100);
  setTimeout(() => { obs.disconnect(); clearInterval(t); }, 60000);
})();
