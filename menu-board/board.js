// Menu board animé. ecran.html?ecran=1 (kebabs et sauces), 2 (tacos et à côté), 3 (promos).
// Option : &heure=12 pour voir la programmation horaire de l'écran 3 à une autre heure.
(() => {
  const M = window.MENU;
  const Q = new URLSearchParams(location.search);
  const ECRAN = Q.get("ecran") || "1";
  const stage = document.getElementById("stage");
  const $ = (s, r = stage) => r.querySelector(s);
  const $$ = (s, r = stage) => [...r.querySelectorAll(s)];

  // Enregistrement vidéo image par image (outil interne) : le temps n'avance que sur demande.
  if (window.__ENREG) {
    gsap.ticker.remove(gsap.updateRoot);
    let T = gsap.globalTimeline.time(), t0 = T;
    window.__avance = (dt) => {
      T += dt;
      gsap.updateRoot(T);
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = (T - t0) * 1000; }
    };
  }

  // ---------- outils ----------
  const euro = (n) => { const [e, c] = n.toFixed(2).split("."); return `${e}<sup>,${c}€</sup>`; };
  const masque = (txt) => [...txt].map((c) => (c === " " ? " " : `<span class="masque"><span>${c}</span></span>`)).join("");
  function burst(n, r1, r2, fill) {
    const pts = [];
    for (let k = 0; k < n * 2; k++) {
      const r = k % 2 ? r2 : r1, a = (Math.PI * k) / n - Math.PI / 2;
      pts.push((50 + r * Math.cos(a)).toFixed(2) + "," + (50 + r * Math.sin(a)).toFixed(2));
    }
    return `<svg viewBox="0 0 100 100"><polygon points="${pts.join(" ")}" fill="${fill}"/></svg>`;
  }
  const FLAMME = `<svg viewBox="0 0 24 24"><path fill="#fff4e2" d="M12.6 1.2c.7 3.4 4.1 5.3 5 8.9.8 3.2-.4 6.5-3.1 8.2-3 1.9-7.1 1-9-2-1.5-2.4-1.1-5.5.8-7.6.3 1.6 1.2 2.6 2.4 3.1-.6-3.9 1.6-6.9 3.9-10.6z"/><path fill="#f08a24" d="M12.2 11.6c.4 1.7 2.1 2.6 2.1 4.6 0 1.6-1.2 2.8-2.7 2.8s-2.7-1.1-2.7-2.7c0-1.1.5-1.9 1.2-2.4 0 .8.4 1.3 1.1 1.5-.2-1.5.3-2.6 1-3.8z"/></svg>`;
  const logo = () => `<div class="logo"><div class="marque">${FLAMME}</div><div class="nom">${M.enseigne.nom}<small>${M.enseigne.sous}</small></div></div>`;
  const img = (nom, cls = "photo") => `<img class="${cls}" src="img/${nom}.webp" alt="" decoding="async" onerror="this.style.visibility='hidden'">`;
  const vapeur = () => `<div class="vapeur"><b></b><b></b><b></b></div>`;
  const disque = (d1, d2) => `<div class="disque" style="--d1:${d1};--d2:${d2}"><i></i></div>`;
  const etoile = (txt, cls = "star") => `<div class="${cls}">${burst(16, 50, 43, "#f2b23e")}<span>${txt}</span></div>`;

  function pied(mots, lab) {
    const bloc = (lab ? `<span class="lab">${lab}</span>` : "") + mots.map((s) => `<span>${s}</span><span class="point">✦</span>`).join("");
    return `<div class="pied"><div class="defile"><div class="piste">${bloc}${bloc}</div></div><div class="fixe">${M.mentions}<br>${M.enseigne.horaires}</div></div>`;
  }
  function defile() {
    const piste = $(".pied .piste");
    if (!piste) return;
    const w = piste.scrollWidth / 2;
    gsap.fromTo(piste, { x: 0 }, { x: -w, duration: w / 85, ease: "none", repeat: -1 });
  }
  // réduit un texte trop long pour sa place (utile quand un client a des noms longs)
  function ajuste(el, min = 24) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && fs > min) { fs -= 2; el.style.fontSize = fs + "px"; }
  }
  function flotte(el, i, amp = 12) {
    gsap.to(el, { y: -amp, rotation: i % 2 ? 1.4 : -1.4, duration: 2.3 + (i % 3) * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  function echelle() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${s})`;
  }
  addEventListener("resize", echelle);
  echelle();

  // ---------- écran 1 : kebabs et sauces ----------
  function ecran1() {
    const K = M.kebabs;
    const couleurs = [["#c8321d", "#b42a17"], ["#e9801f", "#d87116"], ["#c8321d", "#b42a17"], ["#e9801f", "#d87116"]];
    stage.classList.add("e1");
    stage.innerHTML = `<div class="lueur"></div>
      <h1 class="titre-ecran">${masque(K.titre)}</h1>
      <div class="sous-titre">${K.tags.map(([t, s]) => `<span class="duo"><span class="tag">${t}</span><span>${s}</span></span>`).join("")}</div>
      ${logo()}
      <div class="plats">${K.plats.map((p, i) => `
        <div class="plat">
          <div class="visuel">
            ${disque(...couleurs[i % 4])}<div class="ombre"></div>${img(p.photo)}${p.chaud ? vapeur() : ""}
            ${p.star ? etoile(p.star) : ""}
          </div>
          <div class="nom"><span class="masque"><span>${p.nom}</span></span></div>
          <div class="desc">${p.desc}</div>
          <div class="prix">
            <div class="seul"><span class="lab">Seul</span><span class="val">${euro(p.seul)}</span></div>
            <div class="menu"><span class="lab">Menu</span><span class="val">${euro(p.menu)}</span><i class="reflet"></i></div>
          </div>
        </div>`).join("")}
        <div class="plat sauces">
          <div class="visuel">${disque(...couleurs[3])}<div class="ombre"></div>${img(K.sauces.photo)}</div>
          <div class="nom"><span class="masque"><span>${K.sauces.titre}</span></span></div>
          <ul class="liste">${M.sauces.map((s) => `<li><i></i>${s}</li>`).join("")}</ul>
        </div>
      </div>
      ${pied(K.defile)}`;
  }
  function anime1() {
    $$(".plat .nom").forEach((el) => ajuste(el));
    const plats = $$(".plat:not(.sauces)"), tous = $$(".plat"), sauces = $$(".sauces li");
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(".titre-ecran .masque > span", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.045 })
      .from(".sous-titre .duo", { y: 30, opacity: 0, duration: 0.6, stagger: 0.15 }, 0.5)
      .from(".logo .marque", { scale: 0, rotation: -140, duration: 1, ease: "back.out(2)" }, 0.2)
      .from(".logo .nom", { x: 50, opacity: 0, duration: 0.8, ease: "power3.out" }, 0.45)
      .from(".pied", { yPercent: 100, duration: 0.8, ease: "power3.out" }, 0.3);
    tous.forEach((el, i) => {
      const t = 0.55 + i * 0.17;
      tl.from($(".disque", el), { scale: 0, rotation: -90, duration: 1.1, ease: "back.out(1.5)" }, t)
        .from($(".photo", el), { y: -170, rotation: -16, scale: 0.55, opacity: 0, duration: 1.1, ease: "back.out(1.4)" }, t + 0.12)
        .from($(".ombre", el), { scale: 0.2, opacity: 0, duration: 0.9 }, t + 0.3)
        .from($(".nom .masque > span", el), { yPercent: 110, duration: 0.8, ease: "power4.out" }, t + 0.35);
      if ($(".desc", el)) tl.from($(".desc", el), { y: 24, opacity: 0, duration: 0.6 }, t + 0.5);
      if ($(".prix", el)) tl.from($$(".prix > div", el), { y: 40, opacity: 0, scale: 0.85, duration: 0.7, ease: "back.out(2)", stagger: 0.09 }, t + 0.6);
      if ($(".liste", el)) tl.from($$("li", el), { x: -30, opacity: 0, duration: 0.45, ease: "power3.out", stagger: 0.05 }, t + 0.45);
      const star = $(".star", el);
      if (star) tl.from(star, { scale: 0, rotation: 220, duration: 0.9, ease: "back.out(2)" }, t + 1);
    });
    tl.call(() => {
      gsap.to(".disque i", { rotation: 360, duration: 70, ease: "none", repeat: -1 });
      tous.forEach((el, i) => {
        flotte($(".photo", el), i);
        gsap.to($(".ombre", el), { scaleX: 0.86, opacity: 0.65, duration: 2.3 + (i % 3) * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
      // les sauces s'allument l'une après l'autre
      let s = 0;
      const sauce = () => {
        sauces.forEach((li) => li.classList.remove("on"));
        sauces[s % sauces.length].classList.add("on");
        gsap.fromTo(sauces[s % sauces.length], { scale: 0.9 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
        s++;
        gsap.delayedCall(1.1, sauce);
      };
      sauce();
      // un kebab mis en avant à tour de rôle, et de temps en temps une petite vague
      let k = 0;
      const projecteur = () => {
        const el = plats[k % plats.length];
        const star = $(".star", el);
        const t = gsap.timeline();
        t.to($(".visuel", el), { scale: 1.07, duration: 0.55, ease: "back.out(2)" })
          .fromTo($(".reflet", el), { x: 0 }, { x: 420, duration: 0.9, ease: "power2.inOut" }, 0.1)
          .to($(".prix .menu", el), { scale: 1.08, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" }, 0.15)
          .to($(".visuel", el), { scale: 1, duration: 0.9, ease: "power2.inOut" }, 2.6);
        if (star) t.to(star, { rotation: 12, duration: 0.08, yoyo: true, repeat: 7, ease: "none" }, 0.2);
        k++;
        if (k % (plats.length * 3) === 0) gsap.delayedCall(4, vague); else gsap.delayedCall(4.2, projecteur);
      };
      const vague = () => {
        gsap.timeline({ onComplete: () => gsap.delayedCall(1.5, projecteur) })
          .to($$(".plat .visuel"), { y: -46, duration: 0.32, ease: "power2.out", stagger: 0.12 })
          .to($$(".plat .visuel"), { y: 0, duration: 0.7, ease: "bounce.out", stagger: 0.12 }, 0.32)
          .to($$(".prix .menu"), { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.12 }, 0.4);
      };
      projecteur();
    });
    defile();
  }

  // ---------- écran 2 : tacos et à côté ----------
  function ecran2() {
    const T = M.tacos, A = M.aCote;
    stage.classList.add("e2");
    stage.innerHTML = `<div class="lueur"></div>
      <h1 class="titre-ecran">${masque(T.titre)}</h1>
      <div class="sous-titre"><span>${T.desc}</span></div>
      <div class="tacos-photo">${disque("#c8321d", "#b42a17")}<div class="ombre"></div>${img(T.photo)}${vapeur()}</div>
      <div class="tailles">${T.tailles.map((t) => `<div class="taille"><i class="fondu"></i><span class="t">${t.t}</span><span class="v">${t.v}</span><span class="p">${euro(t.prix)}</span></div>`).join("")}</div>
      <div class="menu-tacos"><span class="tag">${T.menu}</span></div>
      <div class="viandes"><h3>Viandes au choix</h3><div class="puces">${T.viandes.map((v) => `<span class="puce">${v}</span>`).join("")}</div></div>
      <div class="separe"></div>
      <h2 class="titre-cote">${masque(A.titre)}</h2>
      <div class="cote">
        ${A.vedettes.map((a) => `
        <div class="article vedette">
          <div class="vis">${img(a.photo)}</div>
          <div class="px">${euro(a.prix)}</div>
          ${a.star ? etoile(a.star) : ""}
          <div class="info"><div class="n">${a.nom}</div><div class="d">${a.desc}</div></div>
        </div>`).join("")}
        ${A.petits.map((a) => `
        <div class="article petit">
          <div class="vis">${img(a.photo)}</div>
          <div class="info"><div class="n">${a.nom}</div><div class="d">${a.desc}</div></div>
          <div class="p">${euro(a.prix)}</div>
        </div>`).join("")}
      </div>
      ${pied(M.sauces, "Sauces au choix")}`;
  }
  function anime2() {
    $$(".vedette .n").forEach((el) => ajuste(el));
    const tailles = $$(".taille"), puces = $$(".puce"), photo = $(".tacos-photo .photo");
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from(".titre-ecran .masque > span", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.05 })
      .from(".sous-titre", { y: 30, opacity: 0, duration: 0.6 }, 0.45)
      .from(".tacos-photo .disque", { scale: 0, rotation: -90, duration: 1.1, ease: "back.out(1.5)" }, 0.4)
      .from(photo, { x: -420, rotation: -30, scale: 0.6, opacity: 0, duration: 1.2, ease: "back.out(1.3)" }, 0.55)
      .from(".tacos-photo .ombre", { scale: 0.2, opacity: 0, duration: 0.9 }, 0.8)
      .from(tailles, { x: 80, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12 }, 0.8)
      .from(".menu-tacos", { scale: 0, rotation: -8, duration: 0.7, ease: "back.out(2.5)" }, 1.2)
      .from(".viandes h3", { y: 20, opacity: 0, duration: 0.5 }, 1.2)
      .from(puces, { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(2.5)", stagger: 0.06 }, 1.3)
      .from(".separe", { scaleY: 0, duration: 1, ease: "power3.inOut" }, 0.6)
      .from(".titre-cote .masque > span", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.04 }, 0.7)
      .from(".article", { y: 70, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 }, 0.9)
      .from(".article .photo", { scale: 0.3, rotation: -20, opacity: 0, duration: 0.9, ease: "back.out(1.8)", stagger: 0.1 }, 1.05)
      .from(".vedette .px", { scale: 0, rotation: -20, duration: 0.6, ease: "back.out(2.5)", stagger: 0.12 }, 1.5)
      .from(".vedette .star", { scale: 0, rotation: 220, duration: 0.9, ease: "back.out(2)" }, 1.7)
      .from(".pied", { yPercent: 100, duration: 0.8, ease: "power3.out" }, 0.3);
    tl.call(() => {
      gsap.to(".disque i", { rotation: 360, duration: 70, ease: "none", repeat: -1 });
      flotte(photo, 0, 14);
      gsap.to(".tacos-photo .ombre", { scaleX: 0.86, opacity: 0.65, duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      $$(".article .photo").forEach((p, i) => flotte(p, i + 1, 7));
      // M → L → XL : la case se remplit, le tacos grossit, 1 / 2 / 3 viandes s'allument
      const echelles = [0.84, 0.96, 1.1];
      let k = -1;
      const suivant = () => {
        const prev = k;
        k = (k + 1) % tailles.length;
        if (prev >= 0) {
          tailles[prev].classList.remove("on");
          gsap.to($(".fondu", tailles[prev]), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.45, ease: "power2.in" });
        }
        tailles[k].classList.add("on");
        gsap.fromTo($(".fondu", tailles[k]), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.55, ease: "power3.out" });
        gsap.fromTo(tailles[k], { scale: 1 }, { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1 });
        gsap.to(".tacos-photo", { scale: echelles[k], duration: 0.9, ease: "back.out(1.8)" });
        puces.forEach((p) => p.classList.remove("on"));
        const choix = puces.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, k + 1).map((x) => x[1]);
        choix.forEach((p, j) => gsap.delayedCall(0.25 + j * 0.18, () => {
          p.classList.add("on");
          gsap.fromTo(p, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
        }));
        gsap.delayedCall(2.8, suivant);
      };
      suivant();
      // les deux vedettes se mettent en avant chacune leur tour
      const ved = $$(".vedette");
      gsap.timeline({ repeat: -1, repeatDelay: 2.5, delay: 2 })
        .to($(".vis", ved[0]), { scale: 1.1, rotation: -3, duration: 0.5, ease: "back.out(2)" })
        .to($(".px", ved[0]), { scale: 1.15, duration: 0.25, yoyo: true, repeat: 1 }, 0.1)
        .to($(".vis", ved[0]), { scale: 1, rotation: 0, duration: 0.8, ease: "power2.inOut" }, 1.8)
        .to($(".vis", ved[1]), { scale: 1.1, rotation: 3, duration: 0.5, ease: "back.out(2)" }, 3.6)
        .to($(".px", ved[1]), { scale: 1.15, duration: 0.25, yoyo: true, repeat: 1 }, 3.7)
        .to($$(".star", ved[1]), { rotation: 12, duration: 0.08, yoyo: true, repeat: 7, ease: "none" }, 3.7)
        .to($(".vis", ved[1]), { scale: 1, rotation: 0, duration: 0.8, ease: "power2.inOut" }, 5.4);
    });
    defile();
  }

  // ---------- écran 3 : promos ----------
  const DUREE = 8;
  const heure = () => (Q.has("heure") ? Number(Q.get("heure")) : new Date().getHours() + new Date().getMinutes() / 60);
  const visible = (d) => !d.heures || (heure() >= d.heures[0] && heure() < d.heures[1]);

  function ecran3() {
    stage.classList.add("e3");
    stage.innerHTML = `<div class="fonds"></div><div class="rayons"></div>
      ${M.affiche.map((d) => `
        <div class="slide" data-id="${d.id}" style="color:${d.encre}">
          ${d.braises ? `<div class="braises">${Array.from({ length: 36 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--x:${(Math.random() * 160 - 80).toFixed(0)}px;--d:${(3 + Math.random() * 3).toFixed(2)}s;--r:-${(Math.random() * 6).toFixed(2)}s"></i>`).join("")}</div>` : ""}
          <div class="droite"><div class="ombre"></div>${img(d.photo)}</div>
          <div class="gauche">
            <div class="sur">${d.sur}</div>
            <div class="gros">${d.titre.map((l) => `<span class="ligne"><span>${l}</span></span>`).join("")}</div>
            <div class="texte">${d.texte}</div>
          </div>
          ${d.prix ? `<div class="etoile">${burst(22, 50, 44, d.accent || d.encre)}<div class="px" style="color:${d.fond}"><small>Seulement</small><b>${euro(d.prix)}</b></div></div>` : ""}
        </div>`).join("")}
      <div class="bas">${logo()}<div class="heures">${M.enseigne.horaires}</div><div class="points"></div></div>`;
  }
  function anime3() {
    const slides = $$(".slide"), fonds = $(".fonds"), points = $(".points"), bas = $(".bas");
    $$(".slide .gros .ligne").forEach((el) => ajuste(el, 80));
    gsap.to(".rayons", { rotation: 360, duration: 120, ease: "none", repeat: -1 });
    $$(".etoile svg").forEach((s) => gsap.to(s, { rotation: 360, duration: 24, ease: "none", repeat: -1 }));
    let tour = [], pos = 0, actuel = null;

    function nouveauTour() {
      tour = M.affiche.map((d, i) => (visible(d) ? i : -1)).filter((i) => i >= 0);
      points.innerHTML = tour.map(() => "<i><b></b></i>").join("");
      pos = 0;
    }
    function montre(i) {
      const d = M.affiche[i], s = slides[i], ancien = actuel;
      actuel = s;
      gsap.set($$(".gauche > *, .droite, .etoile, .braises", s), { clearProps: "all" });
      const tl = gsap.timeline();
      if (ancien && ancien !== s) {
        tl.to($$(".gauche > *", ancien), { y: -70, opacity: 0, duration: 0.45, ease: "power2.in", stagger: 0.05 }, 0)
          .to($(".droite", ancien), { x: 420, rotation: 14, opacity: 0, duration: 0.6, ease: "power2.in" }, 0)
          .to($$(".etoile, .braises", ancien), { scale: 0, opacity: 0, duration: 0.45, ease: "back.in(2)" }, 0)
          .set(ancien, { visibility: "hidden" });
      }
      const c = document.createElement("div");
      c.style.background = d.fond;
      fonds.appendChild(c);
      tl.fromTo(c, { scale: 0 }, { scale: 1, duration: 1.1, ease: "power3.inOut", onComplete: () => { while (fonds.children.length > 1) fonds.firstChild.remove(); } }, ancien ? 0.25 : 0)
        .to(bas, { color: d.encre, duration: 0.4 }, 0.6)
        .set(".rayons", { color: d.encre }, 0.7);
      const t = ancien ? 0.85 : 0.5;
      tl.set(s, { visibility: "visible" }, t)
        .from($(".sur", s), { x: -60, opacity: 0, duration: 0.6, ease: "power3.out" }, t)
        .from($$(".gros .ligne > span", s), { yPercent: 105, duration: 0.9, ease: "power4.out", stagger: 0.1 }, t + 0.05)
        .from($(".texte", s), { y: 30, opacity: 0, duration: 0.6, ease: "power2.out" }, t + 0.35)
        .from($(".droite", s), { x: 520, rotation: 22, scale: 0.65, opacity: 0, duration: 1.15, ease: "back.out(1.3)" }, t + 0.1);
      if ($(".etoile", s)) tl.from($(".etoile", s), { scale: 0, rotation: -200, duration: 0.95, ease: "back.out(2)" }, t + 0.55);
      if ($(".braises", s)) tl.from($(".braises", s), { opacity: 0, duration: 0.8 }, t + 0.3);
      // pendant la promo : la photo respire et zoome doucement
      const ph = $(".droite .photo", s);
      gsap.killTweensOf(ph);
      gsap.fromTo(ph, { scale: 1, y: 0 }, { scale: 1.06, duration: DUREE + 1, ease: "none" });
      gsap.to(ph, { y: -16, duration: 2, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(DUREE / 2) });
      // barre de progression
      const p = points.children[pos];
      [...points.children].forEach((el, j) => el.classList.toggle("fait", j < pos));
      if (p) gsap.fromTo($("b", p), { scaleX: 0 }, { scaleX: 1, duration: DUREE, ease: "none" });
    }
    function suite() {
      if (pos >= tour.length) nouveauTour();
      montre(tour[pos]);
      pos++;
      gsap.delayedCall(DUREE, suite);
    }
    nouveauTour();
    gsap.from(bas, { y: 80, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.3 });
    suite();
  }

  // ---------- mises à jour à distance ----------
  // Quand le contenu change sur le site (nouveau numéro de version dans data.js), la télé se recharge seule.
  if (!window.__ENREG && /^https?:/.test(location.protocol)) {
    setInterval(async () => {
      try {
        const r = await fetch("data.js?v=" + Date.now(), { cache: "no-store" });
        if (!r.ok) return;
        const v = ((await r.text()).match(/version:\s*"([^"]+)"/) || [])[1];
        if (v && v !== M.version) location.reload();
      } catch (e) { /* pas de réseau : on garde l'affichage actuel */ }
    }, 5 * 60 * 1000);
    if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // ---------- lancement : on attend polices et photos pour démarrer proprement ----------
  stage.style.visibility = "hidden";
  ({ 1: ecran1, 2: ecran2, 3: ecran3 }[ECRAN] || ecran1)();
  const images = $$("img").map((i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); })));
  const delai = new Promise((r) => setTimeout(r, 6000));
  Promise.race([Promise.all([document.fonts.ready, ...images]), delai]).then(() => {
    stage.style.visibility = "visible";
    ({ 1: anime1, 2: anime2, 3: anime3 }[ECRAN] || anime1)();
    window.__pret = true;
  });
})();
