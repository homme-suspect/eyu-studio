// Coordonnées : il suffit de les remplir ici.
const CONTACT = {
  phone: "", // vide exprès : aucun numéro sur le site (c'est son numéro perso ; pas de WhatsApp non plus)
  email: "eyustudio@outlook.fr", // adresse affichée sur le site (vide = pas affichée)
  inbox: "eyustudio@outlook.fr", // boîte qui reçoit les demandes des formulaires, via FormSubmit
  siret: "",
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const goTo = (el, offset) => (window.scrollToEl ? window.scrollToEl(el, offset) : el.scrollIntoView({ behavior: "smooth" }));

$("#year").textContent = new Date().getFullYear();

// ---------- Navigation ----------
const nav = $("#nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

// Menu du téléphone
const menu = $("#menu");
const menuBtn = $("#menuBtn");
menu.setAttribute("data-lenis-prevent", "");
function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  document.documentElement.classList.toggle("menu-open", open);
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add("open")));
    window.lenis?.stop();
  } else {
    menu.classList.remove("open");
    window.lenis?.start();
    setTimeout(() => !menu.classList.contains("open") && (menu.hidden = true), 360);
  }
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => e.key === "Escape" && menu.classList.contains("open") && setMenu(false));
addEventListener("resize", () => innerWidth > 900 && menu.classList.contains("open") && setMenu(false));

// ---------- Envoi des demandes ----------
const tel = CONTACT.phone.replace(/\s/g, "");
const mailLink = (text) => `mailto:${CONTACT.email}?subject=${encodeURIComponent("Demande depuis le site")}&body=${encodeURIComponent(text)}`;
const reachable = (s) => /\S+@\S+\.\S+/.test(s) || s.replace(/\D/g, "").length >= 9;

// FormSubmit envoie la demande par e-mail, sans serveur à nous.
// Il est parfois très lent (78 s mesurées le 22/12/2026) : on rassure le client par étapes.
async function sendMail(data, status) {
  if (!CONTACT.inbox) throw new Error("Pas de boîte de réception");
  status.textContent = "Envoi en cours…";
  const slow = setTimeout(() => (status.textContent = "Envoi en cours… encore quelques secondes, ne ferme pas la page."), 6000);
  const slower = setTimeout(() => (status.textContent = "Envoi en cours… le service d'envoi est lent en ce moment, ça peut prendre jusqu'à 2 minutes. Ne ferme pas la page."), 25000);
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${CONTACT.inbox}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _template: "table", _captcha: "false", ...data }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) !== "true") throw new Error(json.message || `Erreur ${res.status}`);
  } finally {
    clearTimeout(slow);
    clearTimeout(slower);
  }
}

// Si l'envoi échoue : réessayer, ou l'e-mail déjà rédigé (et un appel seulement si un numéro est renseigné).
function sendFailed(el, text) {
  const ways = ["réessaie dans un instant"];
  if (CONTACT.email) ways.push(`<a href="${escHtml(mailLink(text))}">écris-moi par e-mail</a> (le texte est déjà prêt)`);
  if (tel) ways.push(`appelle le ${escHtml(CONTACT.phone)}`);
  el.innerHTML = `L'envoi n'a pas marché : ${ways.join(", ou ")}.`;
}

// Contact direct (section Contact et pied de page)
const direct = $("#contactDirect");
const footContact = $("#footContact");
if (tel) {
  direct.insertAdjacentHTML("beforeend", `<a class="btn" href="tel:${tel}">Appeler le ${CONTACT.phone}</a>`);
  footContact.insertAdjacentHTML("beforeend", `<a href="tel:${tel}">${CONTACT.phone}</a>`);
}
if (CONTACT.email) {
  direct.insertAdjacentHTML("beforeend", `<a class="btn btn-ghost" href="mailto:${CONTACT.email}">${CONTACT.email}</a>`);
  footContact.insertAdjacentHTML("beforeend", `<a href="mailto:${CONTACT.email}">${CONTACT.email}</a>`);
}
$("#legalId").textContent = [CONTACT.siret && `SIRET : ${CONTACT.siret}.`, CONTACT.email && `Contact : ${CONTACT.email}.`].filter(Boolean).join(" ");

$("#contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const status = $("#formStatus");
  const field = (n) => f.elements.namedItem(n).value.trim();
  const [nom, joindre, message] = [field("nom"), field("joindre"), field("message")];
  if (!reachable(joindre)) {
    status.textContent = "Laisse un téléphone ou un e-mail valide pour que je puisse te répondre.";
    return;
  }
  const btn = $("button[type=submit]", f);
  btn.disabled = true;
  try {
    await sendMail(
      {
        _subject: `Message · ${nom}`,
        Nom: nom,
        Contact: joindre,
        Message: message,
        _replyto: joindre.includes("@") ? joindre : undefined,
        _honey: field("_honey"),
      },
      status
    );
    f.reset();
    status.textContent = "Merci, c'est envoyé ! Je te réponds sous 24 h.";
  } catch {
    sendFailed(status, `Bonjour Eyu Studio,\n\n${message}\n\n${nom} · ${joindre}`);
  } finally {
    btn.disabled = false;
  }
});

// Polices des aperçus (élégante, audacieuse, arrondie) : chargées seulement quand on approche.
let previewFonts = false;
function loadPreviewFonts() {
  if (previewFonts) return;
  previewFonts = true;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Nunito:wght@600;800&display=swap";
  document.head.append(l);
}
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && (loadPreviewFonts(), io.disconnect()), { rootMargin: "900px 0px" });
  ["#personnaliser", "#besoin"].forEach((id) => io.observe($(id)));
} else loadPreviewFonts();

// ---------- Questionnaire : comprendre le besoin du client ----------
window.eyuNeed = (() => {
  const need = $("#need");
  const steps = $$(".need-step", need);
  const LAST = steps.length;
  const status = $("#needStatus");
  const sum = $("#needSum");
  const next = $("#needNext");
  const back = $("#needBack");
  const send = $("#needSend");
  const pick = $("#needColor");
  const TYPES = { site: "Un site internet", flyer: "Un flyer", deux: "Un site et un flyer", autre: "Autre chose" };
  const INTENTS = { conseil: "Un conseil, sans engagement", commande: "Une commande" };
  let step = 1;
  let demo = ""; // style composé dans la démo « Personnaliser »

  $$("textarea", need).forEach((t) => t.setAttribute("data-lenis-prevent", ""));

  const val = (n) => {
    const el = need.elements.namedItem(n);
    return el ? String(el.value || "").trim() : "";
  };
  const checked = (n) => $$(`input[name="${n}"]:checked`, need).map((i) => i.value);
  const printing = () => val("flyer_print").startsWith("Avec");
  const hasSite = () => ["site", "deux"].includes(val("type"));
  const hasFlyer = () => ["flyer", "deux"].includes(val("type"));
  const colors = () => checked("style_couleurs").map((c) => (c === "perso" ? `Couleur perso ${pick.value}` : c));

  // Ce que le client a répondu, dans l'ordre, en phrases lisibles.
  function lines() {
    const type = val("type");
    if (!type) return [];
    const out = [["Projet", TYPES[type]]];
    const add = (k, v) => v && out.push([k, v]);
    if (hasSite()) {
      add("Site actuel", val("site_actuel"));
      add("Pages", val("site_pages"));
      add("Sur le site", checked("site_fn").join(", "));
      add("En plus", checked("site_extra").join(", "));
    }
    if (hasFlyer()) {
      add("Flyer pour", val("flyer_but"));
      add("Format", val("flyer_format"));
      add("Faces", val("flyer_faces"));
      add("Sur le flyer", checked("flyer_contenu").join(", "));
      add("Impression", val("flyer_print"));
      if (printing()) {
        add("Quantité", val("flyer_qty"));
        add("Papier", val("flyer_papier"));
        add("Finition", val("flyer_finition"));
      }
    }
    if (type === "autre") {
      add("Besoin", checked("autre_type").join(", "));
      add("Détails", val("autre"));
    }
    add("Style de la démo", demo);
    add("Ambiance", val("style_ambiance"));
    add("Couleurs", colors().join(", "));
    add("Écriture", val("style_ecriture"));
    add("Ton des textes", val("style_ton"));
    add("Inspiration", val("style_inspi"));
    add("Activité", [val("activite"), val("ville")].filter(Boolean).join(" · "));
    add("Déjà prêt", checked("pret").join(", "));
    const date = val("delai") === "Pour une date précise" && val("delai_date");
    add("Délai", date ? `${val("delai")} : ${date}` : val("delai"));
    add("Demande", INTENTS[val("intent")]);
    add("Recontacter", val("rappel"));
    return out;
  }

  const brief = () => {
    const contact = [val("nom"), val("joindre")].filter(Boolean).join(" · ");
    return ["Bonjour Eyu Studio,", "", ...lines().map(([k, v]) => `${k} : ${v}`), val("message") && `\n${val("message")}`, contact && `\n${contact}`]
      .filter((x) => x !== false && x !== "")
      .join("\n");
  };

  // Le récapitulatif ne réécrit que ce qui change : les nouvelles lignes glissent en place.
  function renderSum(l) {
    if (!l.length) {
      sum.innerHTML = '<li class="empty">Choisis ce qu\'il te faut pour commencer.</li>';
      return;
    }
    $(".empty", sum)?.remove();
    const keys = new Set(l.map(([k]) => k));
    $$("li", sum).forEach((li) => !keys.has(li.dataset.k) && li.remove());
    l.forEach(([k, v], i) => {
      let li = $$("li", sum).find((x) => x.dataset.k === k);
      if (!li) {
        li = document.createElement("li");
        li.dataset.k = k;
        li.className = "fresh";
        li.innerHTML = `<span>${escHtml(k)}</span><i></i>`;
      }
      li.lastChild.textContent = v;
      if (sum.children[i] !== li) sum.insertBefore(li, sum.children[i] || null);
    });
  }

  function sync() {
    const type = val("type");
    $$(".need-block", need).forEach((b) => (b.hidden = !(b.dataset.for === type || (type === "deux" && b.dataset.for !== "autre"))));
    $(".need-print", need).hidden = !printing();
    $(".need-date", need).hidden = val("delai") !== "Pour une date précise";
    send.textContent = val("intent") === "commande" ? "Envoyer ma commande" : "Envoyer ma demande";
    $("#demoCard").hidden = !demo;
    $("#demoText").textContent = demo;
    renderSum(lines());
  }

  function check(n) {
    if (n === 1 && !val("type")) return "Choisis ce qu'il te faut.";
    if (n === 2 && val("type") === "autre" && !val("autre") && !checked("autre_type").length) return "Dis-m'en un peu plus sur ton besoin.";
    if (n === LAST) {
      if (!val("intent")) return "Dis-moi si tu te renseignes ou si tu veux commander.";
      if (!val("nom")) return "Indique ton nom.";
      if (!reachable(val("joindre"))) return "Laisse un téléphone ou un e-mail valide pour que je puisse te répondre.";
    }
    return "";
  }

  function go(n, fromBack = false) {
    step = n;
    steps.forEach((s) => {
      const on = +s.dataset.step === n;
      s.classList.toggle("is-on", on);
      s.classList.toggle("from-back", on && fromBack);
    });
    $("#needCount").textContent = `Étape ${n} sur ${LAST}`;
    $("#needName").textContent = steps[n - 1].dataset.name;
    $("#needBar").style.transform = `scaleX(${n / LAST})`;
    back.hidden = n === 1;
    next.hidden = n === LAST;
    send.hidden = n !== LAST;
    need.classList.toggle("is-last", n === LAST);
    status.textContent = "";
    if (n === 3) loadPreviewFonts();
    if (need.getBoundingClientRect().top < 0) goTo(need, -70);
    window.refreshMotion?.();
  }

  function forward() {
    const err = check(step);
    if (err) {
      status.textContent = err;
      return;
    }
    go(step + 1);
  }

  // Dès que le client corrige, l'ancien message d'erreur disparaît.
  const edited = () => {
    if (!send.disabled) status.textContent = "";
    sync();
  };
  need.addEventListener("input", edited);
  need.addEventListener("change", (e) => {
    edited();
    // Le premier choix fait avancer tout seul.
    if (e.target.name === "type" && step === 1) setTimeout(() => step === 1 && go(2), 320);
  });
  next.addEventListener("click", forward);
  back.addEventListener("click", () => go(step - 1, true));

  // Couleur personnalisée : choisir la couleur coche la case.
  pick.addEventListener("input", () => {
    $('input[name="style_couleurs"][value="perso"]', need).checked = true;
    const sw = $(".nc-pick", need);
    sw.classList.add("has-color");
    sw.style.setProperty("--picked", pick.value);
    sync();
  });

  $("#demoRemove").addEventListener("click", () => {
    demo = "";
    sync();
  });

  // Les boutons des services choisissent le projet et ouvrent la suite.
  // « menuboard » : c'est « Autre chose », avec la case Menu board déjà cochée.
  const preset = (n) => {
    const box = $(`input[name="type"][value="${n === "menuboard" ? "autre" : n}"]`, need);
    if (!box) return;
    box.checked = true;
    if (n === "menuboard") $('input[name="autre_type"][value^="Un menu board"]', need).checked = true;
    sync();
    if (!need.classList.contains("is-done")) go(2);
  };
  $$("[data-need]").forEach((a) => a.addEventListener("click", () => preset(a.dataset.need)));
  // Lien depuis la page de démo : eyustudio.fr/?besoin=menuboard#besoin
  const venu = new URLSearchParams(location.search).get("besoin");
  if (venu) preset(venu);

  need.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (step < LAST) return forward();
    const err = check(LAST);
    if (err) {
      status.textContent = err;
      return;
    }
    const nom = val("nom");
    const joindre = val("joindre");
    send.disabled = true;
    try {
      await sendMail(
        {
          _subject: `${val("intent") === "commande" ? "Commande" : "Demande"} · ${TYPES[val("type")]} · ${nom}`,
          ...Object.fromEntries(lines()),
          Nom: nom,
          Contact: joindre,
          Message: val("message") || "—",
          _replyto: joindre.includes("@") ? joindre : undefined,
          _honey: val("_honey"),
        },
        status
      );
      $("#doneTitle").textContent = `Merci ${nom}, c'est bien reçu.`;
      need.classList.add("is-done");
      $("#needDone").hidden = false;
      goTo(need, -90);
      window.refreshMotion?.();
    } catch {
      sendFailed(status, brief());
    } finally {
      send.disabled = false;
    }
  });

  $("#needAgain").addEventListener("click", () => {
    need.reset();
    demo = "";
    $(".nc-pick", need).classList.remove("has-color");
    need.classList.remove("is-done");
    $("#needDone").hidden = true;
    sync();
    go(1);
  });

  sync();

  // Ce que la démo « Personnaliser » peut remplir.
  return {
    setDemo(text, support) {
      demo = text;
      const type = val("type");
      const radio = (v) => ($(`input[name="type"][value="${v}"]`, need).checked = true);
      if (!type) radio(support);
      else if ((type === "site" && support === "flyer") || (type === "flyer" && support === "site")) radio("deux");
      sync();
      if (!need.classList.contains("is-done") && step === 1) go(2);
    },
    setFont(v) {
      if (val("style_ecriture")) return;
      const r = $(`input[name="style_ecriture"][value="${v}"]`, need);
      if (r) r.checked = true;
      sync();
    },
  };
})();

// Mentions légales
const legal = $("#legal");
legal.setAttribute("data-lenis-prevent", "");
$("#openLegal").addEventListener("click", () => {
  legal.showModal();
  window.lenis?.stop();
});
legal.addEventListener("close", () => window.lenis?.start());
legal.addEventListener("click", (e) => e.target === legal && legal.close());

// ---------- Personnaliser : site ou flyer, en direct ----------
(() => {
  const ICONS = {
    pizzeria: '<path d="M3 5c5.5-3 12.5-3 18 0L12 22z"/><path d="M4.6 8.2c4.6-2 10.2-2 14.8 0"/><circle cx="10" cy="11.5" r="1.2"/><circle cx="14" cy="13" r="1.2"/><circle cx="12" cy="16.5" r="1"/>',
    coiffure: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
    plombier: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.5-.6-.6-2.5z"/>',
    photo: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="4"/>',
    boulangerie: '<path d="M4 16c0-5.5 3.6-9.5 8-9.5s8 4 8 9.5c0 1.6-1.2 2.5-2.6 2.5H6.6C5.2 18.5 4 17.6 4 16z"/><path d="M9 9.5l1.2 3.5M13 8.8l.6 3.7M16.6 10.4l-.6 3"/>',
    fleuriste: '<circle cx="12" cy="8" r="2.6"/><path d="M12 5.4c0-2.4 3.6-2.4 3.6 0M12 5.4c0-2.4-3.6-2.4-3.6 0M9.4 8c-2.4 0-2.4 3.4 0 3.4M14.6 8c2.4 0 2.4 3.4 0 3.4"/><path d="M12 10.6V22M12 17c-2-2.4-5-2.4-6-1M12 15c2-2.4 5-2.4 6-1"/>',
    coach: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    garage: '<path d="M3 16v-3.2l2-4.6A2 2 0 0 1 6.8 7h10.4a2 2 0 0 1 1.8 1.2l2 4.6V16"/><path d="M3 13h18v4H3z"/><path d="M6 17v2M18 17v2"/>',
  };
  const TEL = "01 23 45 67 89";
  const METIERS = {
    pizzeria: {
      label: "Pizzeria", name: "Bella Pizza", url: "bella-pizza.fr", kicker: "Pizzeria au feu de bois",
      title: "La vraie pizza,<br /><em>cuite au feu de bois.</em>", sub: "Pâte maison, produits frais, à emporter ou en livraison.",
      cta: "Commander", cta2: "Voir la carte", links: ["La carte", "Horaires"],
      itemsTitle: "La carte", items: [["Margherita", "9 €"], ["Regina", "11 €"], ["4 fromages", "12 €"]],
      resaTitle: "Réserver une table", slots: ["19:00", "19:30", "20:15", "21:00"],
      avis: [["Les meilleures pizzas du coin, commande en deux clics.", "Julie"], ["Pâte parfaite, accueil au top.", "Karim"]],
      hours: [["Mar – Ven", "18 h – 22 h"], ["Sam – Dim", "18 h – 23 h"], ["Lundi", "Fermé"]],
      shop: [["Bon cadeau", "30 €"], ["Box famille", "39 €"], ["Huile pimentée", "6 €"]],
      faq: ["Livrez-vous à domicile ?", "Peut-on réserver pour un groupe ?", "Avez-vous des pizzas végétariennes ?"],
      flyer: { title: "Pizza au feu de bois", offer: "−20 % sur la 2ᵉ pizza", info: "Mar → Dim · 18 h – 22 h", where: "12 rue des Lilas" },
    },
    coiffure: {
      label: "Coiffure", name: "Atelier Lumière", url: "atelier-lumiere.fr", kicker: "Salon de coiffure",
      title: "Votre style,<br /><em>notre savoir-faire.</em>", sub: "Coupe, couleur et soins, sur rendez-vous du mardi au samedi.",
      cta: "Prendre RDV", cta2: "Nos tarifs", links: ["Prestations", "L'équipe"],
      itemsTitle: "Prestations", items: [["Coupe", "25 €"], ["Couleur", "55 €"], ["Brushing", "20 €"]],
      resaTitle: "Choisir un créneau", slots: ["09:30", "11:00", "14:30", "16:00"],
      avis: [["Super salon, je recommande les yeux fermés.", "Sarah"], ["Réservation en ligne hyper pratique.", "Inès"]],
      hours: [["Mar – Ven", "9 h – 19 h"], ["Samedi", "9 h – 17 h"], ["Dim – Lun", "Fermé"]],
      shop: [["Shampoing doux", "14 €"], ["Huile soin", "19 €"], ["Bon cadeau", "40 €"]],
      faq: ["Faut-il prendre rendez-vous ?", "Coiffez-vous les enfants ?", "Quels produits utilisez-vous ?"],
      flyer: { title: "Nouveau look, même sourire.", offer: "−15 % sur ta 1ʳᵉ visite", info: "Mar → Sam · sur rendez-vous", where: "8 place de l'Église" },
    },
    plombier: {
      label: "Plombier", name: "Durand Plomberie", url: "durand-plomberie.fr", kicker: "Plombier chauffagiste",
      title: "Une fuite ?<br /><em>On arrive vite.</em>", sub: "Dépannage 7 j/7, devis gratuit, intervention en moins de 2 h.",
      cta: "Devis gratuit", cta2: "Appeler", links: ["Services", "Zone"],
      itemsTitle: "Services", items: [["Dépannage", "dès 69 €"], ["Chauffe-eau", "dès 390 €"], ["Salle de bain", "sur devis"]],
      resaTitle: "Demander une intervention", slots: ["Matin", "Midi", "Après-midi", "Urgence"],
      avis: [["Arrivé en une heure un dimanche, top.", "Marc"], ["Devis clair, travail propre.", "Nadia"]],
      hours: [["Lun – Ven", "8 h – 19 h"], ["Samedi", "9 h – 12 h"], ["Urgences", "7 j/7"]],
      shop: [["Robinet thermostatique", "89 €"], ["Kit détartrage", "24 €"], ["Contrat d'entretien", "120 €"]],
      faq: ["Intervenez-vous le week-end ?", "Le devis est-il gratuit ?", "Quelle zone couvrez-vous ?"],
      flyer: { title: "Dépannage en moins de 2 h", offer: "Déplacement offert", info: "7 j/7 · 8 h – 20 h", where: "Tout le secteur" },
    },
    photo: {
      label: "Photographe", name: "Studio Nora", url: "studio-nora.fr", kicker: "Photographe",
      title: "Vos plus beaux<br /><em>moments, en lumière.</em>", sub: "Mariages, portraits et photos d'entreprise.",
      cta: "Réserver", cta2: "Portfolio", links: ["Portfolio", "Formules"],
      itemsTitle: "Formules", items: [["Mariage", "dès 890 €"], ["Portrait", "120 €"], ["Entreprise", "sur devis"]],
      resaTitle: "Réserver une séance", slots: ["Sam. 10:00", "Sam. 15:00", "Dim. 11:00"],
      avis: [["Des photos sublimes de notre mariage.", "Léa & Tom"], ["Très professionnelle et rassurante.", "Camille"]],
      hours: [["Studio", "Mar – Sam"], ["Séances", "sur rendez-vous"], ["Mariages", "toute l'année"]],
      shop: [["Tirage 30 × 40", "35 €"], ["Album photo", "180 €"], ["Bon cadeau", "120 €"]],
      faq: ["Vous déplacez-vous ?", "Quand reçoit-on les photos ?", "Peut-on choisir les photos ?"],
      flyer: { title: "Vos souvenirs méritent mieux.", offer: "Séance découverte offerte", info: "Sur rendez-vous · 7 j/7", where: "Studio et extérieur" },
    },
    boulangerie: {
      label: "Boulangerie", name: "Maison Fournil", url: "maison-fournil.fr", kicker: "Boulangerie artisanale",
      title: "Le bon pain,<br /><em>chaque matin.</em>", sub: "Pains au levain, viennoiseries et gâteaux faits maison.",
      cta: "Commander", cta2: "Nos pains", links: ["Nos pains", "Pâtisserie"],
      itemsTitle: "Nos pains", items: [["Tradition", "1,30 €"], ["Levain", "4,20 €"], ["Croissant", "1,20 €"]],
      resaTitle: "Retrait en boutique", slots: ["7:00", "8:30", "12:00", "17:00"],
      avis: [["Le meilleur croissant du quartier.", "Paul"], ["Je commande mes gâteaux en ligne, parfait.", "Amel"]],
      hours: [["Mar – Sam", "6 h 30 – 19 h 30"], ["Dimanche", "7 h – 13 h"], ["Lundi", "Fermé"]],
      shop: [["Galette des rois", "18 €"], ["Pain de mie", "3,50 €"], ["Fraisier", "24 €"]],
      faq: ["Peut-on commander un gâteau ?", "Avez-vous du pain sans gluten ?", "Faites-vous les buffets ?"],
      flyer: { title: "Le bon pain du quartier", offer: "1 croissant offert", info: "Mar → Dim · dès 6 h 30", where: "4 place du Marché" },
    },
    fleuriste: {
      label: "Fleuriste", name: "Fleurs de Saison", url: "fleurs-de-saison.fr", kicker: "Fleuriste artisan",
      title: "Des fleurs fraîches,<br /><em>livrées chez vous.</em>", sub: "Bouquets de saison et compositions, livrés le jour même.",
      cta: "Commander", cta2: "Les bouquets", links: ["Bouquets", "Événements"],
      itemsTitle: "Bouquets", items: [["Bouquet rond", "35 €"], ["Roses rouges", "49 €"], ["Composition", "59 €"]],
      resaTitle: "Choisir la livraison", slots: ["Matin", "Midi", "Après-midi", "Soir"],
      avis: [["Bouquet magnifique, livré à l'heure.", "Hugo"], ["Toujours de belles idées.", "Claire"]],
      hours: [["Mar – Sam", "9 h – 19 h"], ["Dimanche", "9 h – 13 h"], ["Lundi", "Fermé"]],
      shop: [["Bouquet du moment", "29 €"], ["Plante verte", "22 €"], ["Abonnement", "45 €/mois"]],
      faq: ["Livrez-vous le jour même ?", "Faites-vous les mariages ?", "Peut-on ajouter un message ?"],
      flyer: { title: "Offrez des fleurs de saison", offer: "Livraison offerte dès 40 €", info: "Mar → Dim · 9 h – 19 h", where: "21 rue des Roses" },
    },
    coach: {
      label: "Coach sportif", name: "Move Studio", url: "move-studio.fr", kicker: "Coach sportif",
      title: "Bouge mieux,<br /><em>vis mieux.</em>", sub: "Coaching sur mesure, en salle, dehors ou chez toi.",
      cta: "Séance d'essai", cta2: "Les formules", links: ["Formules", "Planning"],
      itemsTitle: "Formules", items: [["Découverte", "offerte"], ["Séance", "45 €"], ["10 séances", "390 €"]],
      resaTitle: "Réserver une séance", slots: ["7:00", "12:30", "18:00", "19:30"],
      avis: [["En 3 mois, j'ai retrouvé la forme.", "Yanis"], ["Coach à l'écoute et motivant.", "Laura"]],
      hours: [["Lun – Ven", "7 h – 21 h"], ["Samedi", "8 h – 13 h"], ["Dimanche", "Fermé"]],
      shop: [["Programme 8 semaines", "59 €"], ["Pack 5 séances", "210 €"], ["Bon cadeau", "45 €"]],
      faq: ["Je débute, c'est possible ?", "Où ont lieu les séances ?", "Faut-il du matériel ?"],
      flyer: { title: "Ta 1ʳᵉ séance est offerte", offer: "Séance d'essai gratuite", info: "Lun → Sam · dès 7 h", where: "En salle, dehors ou chez toi" },
    },
    garage: {
      label: "Garage", name: "Garage Martin", url: "garage-martin.fr", kicker: "Garage automobile",
      title: "Votre voiture,<br /><em>entre de bonnes mains.</em>", sub: "Entretien, réparation et pneus, toutes marques.",
      cta: "Prendre RDV", cta2: "Nos tarifs", links: ["Services", "Tarifs"],
      itemsTitle: "Tarifs", items: [["Vidange", "dès 59 €"], ["Pneus", "dès 49 €"], ["Diagnostic", "35 €"]],
      resaTitle: "Réserver un créneau", slots: ["8:00", "10:00", "14:00", "16:00"],
      avis: [["Honnête et rapide, je recommande.", "Thomas"], ["Devis respecté, voiture prête à l'heure.", "Sonia"]],
      hours: [["Lun – Ven", "8 h – 18 h"], ["Samedi", "8 h – 12 h"], ["Dimanche", "Fermé"]],
      shop: [["Essuie-glaces", "25 €"], ["Kit hiver", "39 €"], ["Lavage", "15 €"]],
      faq: ["Prêtez-vous un véhicule ?", "Toutes marques ?", "Combien de temps pour une vidange ?"],
      flyer: { title: "Entretien toutes marques", offer: "Contrôle gratuit avant l'hiver", info: "Lun → Sam · 8 h – 18 h", where: "ZA des Champs" },
    },
  };
  const COLORS = [["Noir", "#1d1d1f"], ["Bleu", "#0071e3"], ["Vert", "#248a3d"], ["Rouge", "#d70015"], ["Orange", "#f56300"], ["Rose", "#e3337b"], ["Violet", "#8e44ec"], ["Sable", "#b08d57"]];
  const NAMES = {
    font: { moderne: "Moderne", elegant: "Élégante", audacieux: "Audacieuse", arrondi: "Arrondie" },
    forme: { arrondi: "arrondie", carre: "carrée", pilule: "pilule" },
    layout: { classique: "classique", centree: "centrée", plein: "plein écran" },
    bloc: { resa: "réservation", avis: "avis", galerie: "galerie", horaires: "horaires et plan", boutique: "boutique", faq: "questions" },
    format: { a5: "A5", a6: "A6", carre: "carré", dl: "format long" },
    fly: { prix: "tarifs", qr: "QR code", promo: "offre", photo: "photo" },
  };
  const FONT_TO_NEED = { moderne: "Moderne", elegant: "Classique", audacieux: "Impactante", arrondi: "Arrondie" };

  // Un faux QR code, juste pour l'aperçu.
  const QR = (() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let d = "";
    for (let y = 0; y < 21; y++)
      for (let x = 0; x < 21; x++) {
        const finder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        if (!finder && rnd() > 0.5) d += `M${x} ${y}h1v1h-1z`;
      }
    const f = (x, y) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
    return `<svg viewBox="0 0 21 21" fill="#111"><path d="${d}"/>${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
  })();

  const cfg = $("#cfg");
  const form = $("#cfgForm");
  const mini = $("#mini");
  const paper = $("#paper");
  const pvFlyer = $(".pv-flyer");
  const note = $("#cfgNote");
  mini.setAttribute("data-lenis-prevent", "");

  $("#cfgMetiers").innerHTML = Object.entries(METIERS)
    .map(([k, m], i) => `<label><input type="radio" name="metier" value="${k}"${i ? "" : " checked"} /><span><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${m.label}</span></label>`)
    .join("");
  $("#cfgColors").innerHTML =
    COLORS.map(([n, c], i) => `<label title="${n}"><input type="radio" name="couleur" value="${c}" aria-label="${n}"${i === 1 ? " checked" : ""} /><span style="--c: ${c}"></span></label>`).join("") +
    `<label title="Ta couleur"><input type="radio" name="couleur" value="perso" aria-label="Ta couleur" /><span class="sw-pick"><input type="color" id="cfgPick" value="#ff6a00" aria-label="Choisir ta couleur" /></span></label>`;
  const cfgPick = $("#cfgPick");

  const fv = (n) => form.elements.namedItem(n)?.value || "";
  const all = (n) => $$(`input[name="${n}"]:checked`, form).map((i) => i.value);
  const state = () => {
    const perso = fv("couleur") === "perso";
    return {
      support: fv("support"),
      metier: fv("metier"),
      color: perso ? cfgPick.value : fv("couleur"),
      colorName: perso ? "perso" : COLORS.find(([, c]) => c === fv("couleur"))?.[0] || "",
      font: fv("font"),
      fond: fv("fond"),
      forme: fv("forme"),
      layout: fv("layout"),
      blocs: all("bloc"),
      format: fv("format"),
      face: fv("face"),
      fly: all("fly"),
    };
  };

  function siteHtml(m, s) {
    const B = {
      resa: () => `<p class="m-h">${m.resaTitle}</p><div class="m-resa"><div class="m-days"><span>Lun</span><span class="on">Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span></div><div class="m-slots">${m.slots.map((x, i) => `<span${i === 1 ? ' class="on"' : ""}>${x}</span>`).join("")}</div><span class="m-btn">Confirmer</span></div>`,
      avis: () => `<p class="m-h">Avis clients</p><div class="m-avis">${m.avis.map(([t, n]) => `<div><b>★★★★★</b><p>« ${t} »</p><small>${n}</small></div>`).join("")}</div>`,
      galerie: () => `<p class="m-h">Galerie</p><div class="m-gal">${[135, 200, 45, 300, 90, 160].map((r) => `<span style="--r: ${r}deg"></span>`).join("")}</div>`,
      horaires: () => `<div><p class="m-h">Horaires</p><ul>${m.hours.map(([d, h]) => `<li>${d}<span>${h}</span></li>`).join("")}</ul></div><div class="m-map"></div>`,
      boutique: () => `<p class="m-h">Boutique</p><div class="m-shop">${m.shop.map(([a, b]) => `<div><span class="m-thumb"></span><small>${a}</small><b>${b}</b><br /><em>Ajouter</em></div>`).join("")}</div>`,
      faq: () => `<p class="m-h">Questions</p>${m.faq.map((q) => `<div>${q}</div>`).join("")}`,
    };
    const extra = { horaires: " m-hours", faq: " m-faq" };
    return (
      `<div class="m-nav"><b class="m-logo"><i>${m.name[0]}</i>${m.name}</b><span>${m.links[0]}</span><span>${m.links[1]}</span><span class="m-btn">${m.cta}</span></div>
      <section class="m-hero"><div><p class="m-k">${m.kicker}</p><p class="m-title">${m.title}</p><p class="m-sub">${m.sub}</p>
      <div class="m-btns"><span class="m-btn">${m.cta}</span><span class="m-btn ghost">${m.cta2}</span></div></div>
      <div class="m-art"><svg viewBox="0 0 24 24">${ICONS[s.metier]}</svg></div></section>
      <section class="m-sec"><p class="m-h">${m.itemsTitle}</p><div class="m-items">${m.items.map(([a, b]) => `<div><small>${a}</small><strong>${b}</strong></div>`).join("")}</div></section>` +
      Object.keys(B)
        .filter((b) => s.blocs.includes(b))
        .map((b) => `<section class="m-sec${extra[b] || ""}" data-b="${b}">${B[b]()}</section>`)
        .join("") +
      `<p class="m-foot">© ${m.name} · ${m.url}</p>`
    );
  }

  function flyerHtml(m, s) {
    const f = m.flyer;
    const has = (k) => s.fly.includes(k);
    const qr = has("qr") ? `<span class="fl-qr">${QR}</span>` : "";
    const top = `<div class="fl-top"><span><i>${m.name[0]}</i>${m.name}</span><small>${s.face === "verso" ? m.url : m.kicker}</small></div>`;
    if (s.face === "verso")
      return `${top}<p class="fl-k">Infos pratiques</p><p class="fl-title sm">Où nous trouver ?</p><div class="fl-map"></div>
        <ul class="fl-list"><li><b>Horaires</b>${f.info}</li><li><b>Adresse</b>${f.where}</li><li><b>Téléphone</b>${TEL}</li></ul>
        ${qr ? `<div class="fl-foot">${qr}<div><b>${has("promo") ? f.offer : "Tout est en ligne"}</b><small>${m.url}</small></div></div>` : ""}`;
    return `${top}<div class="fl-art${has("photo") ? " photo" : ""}"><svg viewBox="0 0 24 24">${ICONS[s.metier]}</svg></div>
      <p class="fl-title">${f.title}</p><p class="fl-sub">${m.sub}</p>
      ${has("prix") ? `<div class="fl-items">${m.items.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("")}</div>` : ""}
      ${has("promo") ? `<span class="fl-offer">${f.offer}</span>` : ""}
      <div class="fl-foot">${qr}<div><b>${m.url}</b><small>${f.info}</small></div></div>`;
  }

  // Le papier prend les proportions du format choisi.
  const FORMATS = { a5: 148 / 210, a6: 148 / 210, carre: 1, dl: 99 / 210 };
  function sizePaper(fmt) {
    const W = pvFlyer.clientWidth - 32;
    const H = pvFlyer.clientHeight - 32;
    const r = FORMATS[fmt] || FORMATS.a5;
    let h = Math.min(H, W / r, 560);
    if (fmt === "a6") h *= 0.76;
    if (fmt === "carre") h = Math.min(H, W, 420) * 0.92;
    paper.style.width = `${Math.round(h * r)}px`;
    paper.style.height = `${Math.round(h)}px`;
  }

  const pop = (els) => window.gsap && gsap.fromTo(els, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: "power3.out", overwrite: true });
  let last = { metier: "", blocs: [], face: "", fly: "", format: "" };

  function render() {
    const s = state();
    const m = METIERS[s.metier];
    const look = `${s.fond} ${s.forme} f-${s.font}`;
    for (const el of [mini, paper]) el.style.setProperty("--a", s.color);
    mini.className = `mini ${look} l-${s.layout}`;
    paper.className = `paper ${look} fmt-${s.format}`;
    $("#pvUrl").textContent = m.url;

    // Site : on ne réécrit que si le contenu change ; les blocs ajoutés arrivent en glissant.
    const added = s.blocs.filter((b) => !last.blocs.includes(b));
    if (s.metier !== last.metier || s.blocs.join() !== last.blocs.join()) {
      const scroll = mini.scrollTop;
      mini.innerHTML = siteHtml(m, s);
      if (s.metier !== last.metier) {
        mini.scrollTop = 0;
        if (last.metier) pop($$(".m-hero > *, .m-sec", mini).slice(0, 4));
      } else {
        mini.scrollTop = scroll;
        const el = added.length && $(`[data-b="${added[0]}"]`, mini);
        if (el) {
          el.classList.add("m-new");
          mini.scrollTo({ top: el.offsetTop - 60, behavior: "smooth" });
        }
      }
    }

    // Flyer
    const flyKey = [s.metier, s.face, s.fly.join()].join("|");
    if (flyKey !== [last.metier, last.face, last.fly].join("|")) {
      paper.innerHTML = `<div class="fl">${flyerHtml(m, s)}</div>`;
      if (last.metier) pop(paper.firstElementChild.children);
    }
    if (s.format !== last.format) sizePaper(s.format);
    last = { metier: s.metier, blocs: s.blocs, face: s.face, fly: s.fly.join(), format: s.format };
  }

  // Passer du site au flyer : l'aperçu se retourne.
  let support = "site";
  function setSupport(nextSupport) {
    if (nextSupport === support) return;
    const out = support === "site" ? $(".pv-site") : pvFlyer;
    const inn = nextSupport === "site" ? $(".pv-site") : pvFlyer;
    support = nextSupport;
    if (!window.gsap) {
      cfg.dataset.support = nextSupport;
      return;
    }
    gsap.timeline()
      .to(out, { rotationY: -90, opacity: 0.4, duration: 0.32, ease: "power2.in" })
      .add(() => {
        cfg.dataset.support = nextSupport;
        gsap.set(out, { clearProps: "transform,opacity" });
        if (nextSupport === "flyer") sizePaper(state().format);
      })
      .fromTo(inn, { rotationY: 90, opacity: 0.4 }, { rotationY: 0, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity" });
  }

  form.addEventListener("input", (e) => {
    note.textContent = "";
    if (e.target === cfgPick) {
      $('input[name="couleur"][value="perso"]', form).checked = true;
      const sw = $(".sw-pick", form);
      sw.classList.add("has-color");
      sw.style.setProperty("--c", cfgPick.value);
    }
    if (e.target.name === "font") loadPreviewFonts();
    if (e.target.name === "support") setSupport(e.target.value);
    render();
  });
  addEventListener("resize", () => sizePaper(state().format));

  $("#cfgAdd").addEventListener("click", () => {
    const s = state();
    const m = METIERS[s.metier];
    const parts = [
      s.support === "site" ? "Site" : "Flyer",
      m.label,
      s.colorName === "perso" ? `couleur ${s.color}` : `couleur ${s.colorName.toLowerCase()} (${s.color})`,
      `écriture ${NAMES.font[s.font].toLowerCase()}`,
      `fond ${s.fond}`,
      `forme ${NAMES.forme[s.forme]}`,
    ];
    if (s.support === "site") {
      parts.push(`mise en page ${NAMES.layout[s.layout]}`);
      if (s.blocs.length) parts.push(`blocs : ${s.blocs.map((b) => NAMES.bloc[b]).join(", ")}`);
    } else {
      parts.push(`format ${NAMES.format[s.format]}`);
      if (s.fly.length) parts.push(`contenu : ${s.fly.map((k) => NAMES.fly[k]).join(", ")}`);
    }
    window.eyuNeed.setDemo(parts.join(" · "), s.support);
    window.eyuNeed.setFont(FONT_TO_NEED[s.font]);
    note.textContent = "C'est ajouté à ta demande, juste en dessous.";
    setTimeout(() => goTo($("#besoin"), -40), 500);
  });

  cfg.dataset.support = "site";
  render();
})();

// ---------- Avant / après ----------
const ba = $("#ba");
const baRange = $(".ba-range", ba);
const setBa = (v) => ba.style.setProperty("--pos", `${v}%`);
let baTouched = false;
baRange.addEventListener("input", () => {
  baTouched = true;
  setBa(baRange.value);
});

// ---------- Menu board : la démo ----------
// Les écrans sont filmés (vidéos légères) : trois écrans en direct dans la page faisaient planter les téléphones.
// Chaque vidéo se charge à l'approche de la section et ne tourne que quand sa télé est à l'écran.
(() => {
  const sec = $(".mboard");
  if (!sec) return;
  const vids = $$(".mb-tv video", sec);
  const charge = (v) => {
    if (v.src) return;
    v.poster = v.dataset.poster;
    v.src = v.dataset.src;
  };
  const joue = (v) => {
    charge(v);
    v.muted = true;
    const p = v.play();
    if (p) p.catch(() => {});
  };
  if (!("IntersectionObserver" in window)) return vids.forEach(joue);
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    vids.forEach(charge);
    io.disconnect();
  }, { rootMargin: "900px 0px" }).observe(sec);
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? joue(e.target) : e.target.pause())), { rootMargin: "100px 0px" });
  vids.forEach((v) => io.observe(v));
})();

// ---------- Motion design : tout est lié au défilement, dans les deux sens ----------
// On ne coupe pas les animations quand le téléphone demande « moins de mouvement » :
// c'est un choix assumé pour ce site (comme camionpizza.net).
(async () => {
  // Les captures de l'écran de l'ordinateur ne se chargent qu'au premier geste : avant, il est fermé.
  const screens = $$(".stage img[data-src]");
  const showScreens = () => screens.forEach((img) => img.getAttribute("src") || (img.src = img.dataset.src));
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) {
    document.documentElement.classList.add("no-motion");
    showScreens();
    return;
  }
  for (const ev of ["scroll", "wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(ev, showScreens, { once: true, passive: true });
  addEventListener("load", () => setTimeout(() => screens.forEach((img) => (new Image().src = img.dataset.src)), 1500), { once: true });
  // Mise en place découpée en petites tâches : la page reste fluide pendant le chargement.
  const pause = () => (window.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0)));
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const root = document.documentElement;
  root.classList.add("motion");

  // Défilement fluide
  const lenis = new Lenis({ lerp: 0.1 });
  window.lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  window.scrollToEl = (el, offset = -80) => lenis.scrollTo(el, { offset, duration: 1.1 });
  let refreshTimer;
  window.refreshMotion = () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
  };

  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : id.length > 1 && $(id);
      if (target === null || target === false) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: id === "#top" ? 0 : -40, duration: 1.4 });
    })
  );

  const vw = (n) => (innerWidth * n) / 100;
  const vh = (n) => (innerHeight * n) / 100;
  const small = () => innerWidth < 700;

  // Découpe un titre en mots masqués, sans casser les <br> ni les couleurs.
  const split = (el) => {
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.append(" ");
            continue;
          }
          const w = document.createElement("span");
          const i = document.createElement("span");
          w.className = "w";
          i.className = "wi";
          i.textContent = part;
          w.append(i);
          frag.append(w);
        }
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") split(n);
    }
    return $$(".wi", el);
  };

  // Barre de navigation : sombre sur les sections noires, cachée en descendant.
  $$(".flyers, .process, .mboard").forEach((sec) =>
    ScrollTrigger.create({ trigger: sec, start: "top 40px", end: "bottom 110px", toggleClass: { targets: nav, className: "dark" } })
  );
  let navHidden = false;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (s) => {
      const hide = s.direction === 1 && s.scroll() > 700 && !root.classList.contains("menu-open");
      if (hide === navHidden) return;
      navHidden = hide;
      gsap.to(nav, { yPercent: hide ? -100 : 0, duration: 0.5, ease: "power3.out", overwrite: true });
    },
  });

  // Centrage par GSAP : un translate CSS serait écrasé par les animations de x / y.
  gsap.set(".stage, .fly-stage > *", { xPercent: -50, yPercent: -50 });

  // ---- Accueil : arrivée ----
  // Le titre, le texte et l'ordinateur arrivent en CSS (style.css) ; ici, seulement la barre du haut.
  gsap.from(nav, { yPercent: -100, duration: 1.1, ease: "expo.out" });

  // ---- Accueil : l'ordinateur s'ouvre, s'allume, le site défile, le téléphone arrive ----
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
  })
    .to(".hero-copy", { y: () => -vh(14), scale: 0.9, opacity: 0, duration: 0.22, ease: "power1.in" }, 0)
    .fromTo(".stage", { y: () => vh(small() ? 25 : 17), scale: 0.72 }, { y: 0, scale: () => (small() ? 1.05 : 1), duration: 0.36, ease: "power2.out" }, 0)
    .fromTo(".lid", { rotationX: -86 }, { rotationX: 0, duration: 0.36, ease: "power2.inOut" }, 0.03)
    .to(".screen-off", { opacity: 0, duration: 0.1 }, 0.33)
    .fromTo(".scr-col", { scale: 1.12 }, { scale: 1, duration: 0.18, ease: "power2.out" }, 0.33)
    .to(".stage", { scale: () => (small() ? 1.08 : 1.12), y: () => -vh(small() ? 0 : 2), duration: 0.3, ease: "power1.inOut" }, 0.5)
    .to(".scr-col", { yPercent: -50, duration: 0.26, ease: "power2.inOut" }, 0.52)
    .fromTo(".phone", { xPercent: 150, yPercent: 40, rotation: 18, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 1, duration: 0.24, ease: "power3.out" }, 0.6)
    .fromTo(".stage-caption", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.08 }, 0.84)
    .to({}, { duration: 0.08 });

  await pause();
  // ---- Manifeste : les mots s'allument un à un ----
  const sw = split($(".statement-text"));
  gsap.fromTo(sw, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".statement-text", start: "top 80%", end: "bottom 45%", scrub: true } });
  gsap.from(".stats li", { y: 60, opacity: 0, stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: ".stats", start: "top 95%", end: "top 60%", scrub: 0.8 } });
  $$("[data-count]").forEach((el) => {
    const o = { v: +(el.dataset.from || 0) };
    el.textContent = o.v;
    gsap.to(o, { v: +el.dataset.count, ease: "power1.out", onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 0.6 } });
  });

  await pause();
  // ---- Gros titres : les mots montent de derrière un cache ----
  $$(".head h2, .fly-head h2, .process-left h2, .contact-txt h2").forEach((h) =>
    gsap.from(split(h), {
      yPercent: 115,
      rotation: 5,
      duration: 1.15,
      ease: "expo.out",
      stagger: 0.06,
      scrollTrigger: { trigger: h, start: "top 88%", toggleActions: "play none none reverse" },
    })
  );
  $$(".head .eyebrow, .head .lede, .fly-head .eyebrow, .fly-head .lede, .process-left .eyebrow, .contact-txt .eyebrow, .contact-txt .lede").forEach((el) =>
    gsap.from(el, { y: 26, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } })
  );

  await pause();
  // ---- Services : les tuiles se lèvent en 3D, leur contenu se construit ----
  const mm = gsap.matchMedia();
  mm.add("(min-width: 641px)", () => {
    $$(".tile").forEach((t) =>
      gsap.fromTo(
        t,
        { y: 130, rotationX: -16, scale: 0.92, opacity: 0, transformPerspective: 1500, transformOrigin: "50% 100%" },
        { y: 0, rotationX: 0, scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: t, start: "top 102%", end: "top 68%", scrub: 0.8 } }
      )
    );
  });
  mm.add("(max-width: 640px)", () => {
    $$(".tile").forEach((t) =>
      gsap.fromTo(t, { y: 80, scale: 0.93, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: t, start: "top 102%", end: "top 75%", scrub: 0.8 } })
    );
  });
  const build = (trigger, fn) => fn(gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger, start: "top 82%", end: "top 22%", scrub: 1 } }));
  build(".t-site", (tl) =>
    tl.from(".vb", { y: 90, rotationX: 14, transformPerspective: 1200, transformOrigin: "50% 100%" }, 0)
      .from(".vb-nav > *", { y: -12, opacity: 0, stagger: 0.05 }, 0.1)
      .from(".vb-hero b", { scaleX: 0, stagger: 0.08 }, 0.2)
      .from(".vb-hero em", { scale: 0, transformOrigin: "0% 50%", ease: "back.out(2)" }, 0.45)
      .fromTo(".vb-img", { clipPath: "inset(0% 0% 100% 0% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 14px)" }, 0.3)
      .from(".vb-cards span", { y: 40, opacity: 0, stagger: 0.08 }, 0.5)
  );
  build(".t-flyer", (tl) => tl.fromTo(".vf-1", { y: 180, rotation: 12 }, { y: 0, rotation: -6 }, 0).fromTo(".vf-2", { y: 260, rotation: -16 }, { y: 0, rotation: 7 }, 0.08));
  build(".t-rdv", (tl) => tl.from(".vc-days span", { y: 20, opacity: 0, stagger: 0.04 }, 0).from(".vc-slots span", { scale: 0.5, opacity: 0, stagger: 0.06, ease: "back.out(2)" }, 0.2));
  build(".t-cmd", (tl) => tl.from(".vk > *", { x: 60, opacity: 0, stagger: 0.1 }, 0));
  build(".t-google", (tl) =>
    tl.fromTo(".tile .vs-q", { clipPath: "inset(0% 100% 0% 0% round 99px)" }, { clipPath: "inset(0% 0% 0% 0% round 99px)" }, 0).from(".vs-res", { y: 40, opacity: 0, scale: 0.94 }, 0.3)
  );
  build(".t-app", (tl) => tl.from(".vch span", { scaleY: 0, stagger: 0.07, ease: "back.out(1.6)" }, 0));
  $$(".t-print img, .t-social img").forEach((img) =>
    gsap.fromTo(img, { scale: 1.3, yPercent: -8 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
  );

  await pause();
  // ---- Sections noires : le panneau noir s'ouvre jusqu'aux bords, puis se referme ----
  $$(".flyers, .process, .mboard").forEach((sec) => {
    gsap.fromTo(sec, { "--cx": "3.5vw", "--ct": "72px", "--cr": "40px" }, { "--cx": "0vw", "--ct": "0px", "--cr": "0px", ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top top", scrub: true } });
    gsap.fromTo(
      sec,
      { "--cx": "0vw", "--cb": "0px", "--cr": "0px" },
      { "--cx": "3.5vw", "--cb": "72px", "--cr": "40px", ease: "none", immediateRender: false, scrollTrigger: { trigger: sec, start: "bottom bottom", end: "bottom top", scrub: true } }
    );
  });

  await pause();
  // ---- Flyers : le A5 arrive du fond, se retourne, les visuels se distribuent, le panneau monte ----
  const caps = $$(".flyers .cap");
  gsap.set(caps, { y: 14 });
  const ft = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: ".flyers",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (s) => gsap.set(".fly-bar i", { scaleX: s.progress }),
    },
  });
  const capIn = (i, at) => ft.to(caps[i], { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, at);
  const capOut = (i, at) => ft.to(caps[i], { opacity: 0, y: -14, duration: 0.25, ease: "power2.in" }, at);
  const fanX = (i) => (small() ? [-24, -8, 8, 24] : [-5, 7, 19, 31])[i];
  ft.to(".fly-head", { y: -80, opacity: 0, scale: 0.94, duration: 0.5, ease: "power1.in" }, 0)
    .fromTo(".a5", { z: -1800, rotationZ: -24, rotationY: -55, rotationX: 18, opacity: 0 }, { z: 0, rotationZ: 0, rotationY: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: "power3.out" }, 0.32);
  capIn(0, 0.9);
  ft.to(".a5", { rotationY: 180, duration: 1, ease: "power2.inOut" }, 1.6)
    .to(".a5", { scale: 1.08, duration: 0.5, ease: "power1.out" }, 1.6)
    .to(".a5", { scale: 1, duration: 0.5, ease: "power1.in" }, 2.1);
  capOut(0, 1.5);
  capIn(1, 2.2);
  ft.to(".a5", { x: () => (small() ? 0 : -vw(30)), y: () => (small() ? -vh(8) : 0), scale: () => (small() ? 0.5 : 0.74), rotationZ: -7, opacity: () => (small() ? 0 : 1), duration: 1, ease: "power3.inOut" }, 3.1)
    .fromTo(
      ".fb",
      { x: 0, y: () => vh(45), rotation: 0, scale: 0.6, opacity: 0 },
      { x: (i) => vw(fanX(i)), y: (i) => (i === 0 || i === 3 ? vh(2) : 0), rotation: (i) => [-9, -3, 3, 9][i], scale: 1, opacity: 1, duration: 1.1, stagger: 0.12, ease: "back.out(1.15)" },
      3.2
    );
  capOut(1, 3.0);
  capIn(2, 3.7);
  ft.to(".fb", { y: () => -vh(80), rotation: (i) => [-22, -8, 8, 22][i], opacity: 0, duration: 0.8, stagger: 0.05, ease: "power2.in" }, 4.9)
    .to(".a5", { y: () => -vh(80), opacity: 0, duration: 0.8, ease: "power2.in" }, 4.9)
    .fromTo(".panneau", { y: () => vh(75), rotationX: 50, scale: 0.8, opacity: 0, transformPerspective: 1600 }, { y: 0, rotationX: 0, scale: 1, opacity: 1, duration: 1.1, ease: "power3.out" }, 5.2);
  capOut(2, 4.8);
  capIn(3, 5.6);
  ft.fromTo(".fly-cta", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 5.8).to({}, { duration: 0.6 });

  await pause();
  // ---- Menu board : les trois télés arrivent en se redressant, puis s'allument une à une ----
  gsap.fromTo(".mb-tv", { y: () => vh(16), rotationX: 34, opacity: 0 }, { y: 0, rotationX: 0, opacity: 1, ease: "power2.out", stagger: 0.12, scrollTrigger: { trigger: ".mb-wall", start: "top 98%", end: "top 45%", scrub: 0.8 } });
  const mbOn = gsap.timeline({ paused: true });
  $$(".mb-off").forEach((off, i) => {
    const t = i * 0.2, trait = $("i", off);
    mbOn.fromTo(trait, { scaleX: 0, scaleY: 1, opacity: 1 }, { scaleX: 1, duration: 0.22, ease: "power2.out" }, t)
      .to(trait, { scaleY: 90, opacity: 0, duration: 0.35, ease: "power2.in" }, t + 0.22)
      .fromTo(off, { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power2.in" }, t + 0.24);
  });
  ScrollTrigger.create({ trigger: ".mb-wall", start: "top 52%", onEnter: () => mbOn.play(), onLeaveBack: () => mbOn.reverse() });
  gsap.fromTo(".mb-item figcaption, .mb-cta, .mb-note", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".mb-wall", start: "top 55%", toggleActions: "play none none reverse" } });

  await pause();
  // ---- Réalisations : défilement horizontal, cartes en 3D, inclinaison selon la vitesse ----
  const works = $(".works");
  const wpin = $(".works-pin");
  const track = $(".works-track");
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const setWorksH = () => (works.style.height = `${wpin.offsetHeight + dist()}px`);
  setWorksH();
  ScrollTrigger.addEventListener("refreshInit", setWorksH);
  const wt = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: works, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
  $$(".work").forEach((card) => {
    gsap.fromTo(card, { scale: 0.86, rotationY: -14, opacity: 0.4, transformPerspective: 1600 }, { scale: 1, rotationY: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: card, containerAnimation: wt, start: "left 100%", end: "left 50%", scrub: true } });
    const vis = $(".work-vis > :first-child", card);
    if (vis) gsap.fromTo(vis, { xPercent: 7 }, { xPercent: -7, ease: "none", scrollTrigger: { trigger: card, containerAnimation: wt, start: "left right", end: "right left", scrub: true } });
  });
  const skew = gsap.quickTo(".work", "skewX", { duration: 0.6, ease: "power3" });
  let worksOn = false;
  ScrollTrigger.create({ trigger: works, start: "top bottom", end: "bottom top", onToggle: (s) => (worksOn = s.isActive) });
  gsap.ticker.add(() => worksOn && skew(gsap.utils.clamp(-5, 5, -(lenis.velocity || 0) * 0.25)));

  await pause();
  // ---- Personnaliser : l'aperçu se redresse ----
  gsap.fromTo(".cfg-view", { y: 110, rotationX: 18, opacity: 0, transformPerspective: 1600, transformOrigin: "50% 0%" }, { y: 0, rotationX: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: ".cfg", start: "top 98%", end: "top 45%", scrub: 0.8 } });
  gsap.from(".cfg-panel", { x: 60, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: ".cfg", start: "top 90%", end: "top 45%", scrub: 0.8 } });

  await pause();
  // ---- Avant / après : le défilement fait glisser la barre (tant qu'on ne l'a pas touchée) ----
  gsap.from(".ba", { y: 80, scale: 0.94, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: ".ba", start: "top 100%", end: "top 60%", scrub: 0.8 } });
  ScrollTrigger.create({
    trigger: ba,
    start: "top 80%",
    end: "bottom 30%",
    scrub: true,
    onUpdate: (s) => {
      if (baTouched) return;
      const v = 94 - s.progress * 88;
      setBa(v);
      baRange.value = v;
    },
  });

  await pause();
  // ---- Méthode : le site se construit étape par étape ----
  const pSteps = $$(".p-steps li");
  let current = 0;
  gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: { trigger: ".process", start: "top top", end: "bottom bottom", scrub: 0.8 },
    onUpdate() {
      gsap.set(".p-bar i", { scaleX: this.progress() });
      const i = Math.min(3, Math.floor(this.time()));
      if (i === current) return;
      current = i;
      pSteps.forEach((li, k) => li.classList.toggle("active", k === i));
    },
  })
    .fromTo(".p-browser", { y: 80, rotationX: 16, transformPerspective: 1400 }, { y: 0, rotationX: 0, duration: 0.45 }, 0)
    .fromTo(".bubble", { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, stagger: 0.18, duration: 0.25 }, 0.05)
    .fromTo(".p-chat", { yPercent: 0, opacity: 1 }, { yPercent: -25, opacity: 0, duration: 0.3, ease: "power2.in" }, 1)
    .fromTo(".p-wire > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.3 }, 1.15)
    .fromTo(".wf-cards span", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, stagger: 0.07, duration: 0.25 }, 1.45)
    .fromTo(".p-site", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.inOut" }, 2.05)
    .fromTo(".ps-hero .ps-title, .ps-btn, .ps-cards div", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.3 }, 2.3)
    .fromTo(".ps-art", { rotation: -14, scale: 0.6 }, { rotation: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 2.3)
    .fromTo(".p-live", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 3)
    .fromTo(".g-result", { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "back.out(1.4)" }, 3.1)
    .fromTo(".live-badge", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2.2)" }, 3.3)
    .fromTo(".notif", { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3 }, 3.5)
    .to({}, { duration: 0.2 }, 3.8);

  await pause();
  // ---- Questionnaire, questions, contact ----
  gsap.from(".need", { y: 90, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: ".need", start: "top 100%", end: "top 60%", scrub: 0.8 } });
  gsap.from(".faq details", { y: 30, opacity: 0, stagger: 0.06, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".faq", start: "top 85%", toggleActions: "play none none reverse" } });
  gsap.from(".contact-form", { y: 80, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: ".contact", start: "top 95%", end: "top 55%", scrub: 0.8 } });
  gsap.from(".contact-direct > *", { y: 20, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".contact-direct", start: "top 95%", toggleActions: "play none none reverse" } });

  await pause();
  // ---- Grand logo : les lettres se lèvent ----
  gsap.fromTo(".mega span", { yPercent: 100, rotationX: -90, opacity: 0 }, { yPercent: 0, rotationX: 0, opacity: 1, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: ".mega", start: "top 98%", end: "bottom 98%", scrub: 1 } });

  // ScrollTrigger se recalcule déjà au chargement de la page ; on ajoute un recalcul
  // seulement si les polices arrivent après (sinon les positions seraient décalées).
  const afterLoad = () => document.fonts.status === "loaded" || document.fonts.ready.then(() => ScrollTrigger.refresh());
  if (document.readyState === "complete") {
    ScrollTrigger.refresh();
    afterLoad();
  } else addEventListener("load", afterLoad, { once: true });
})();
