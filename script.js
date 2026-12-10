(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const menuButton = $(".menu-toggle");
  const nav = $("#site-nav");
  const header = $("[data-header]") || $(".topbar");
  const closeMenu = () => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menu");
    nav.classList.remove("is-open");
  };
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav?.classList.toggle("is-open", open);
  });
  nav?.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  document.addEventListener("pointerdown", event => {
    if (nav?.classList.contains("is-open") && !nav.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
  });

  const progress = $("#scroll-progress-fill");
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    header?.classList.toggle("is-scrolled", scrollY > 20);
  };
  addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: "0px 0px -35px 0px" });
    $$(".reveal").forEach(item => revealObserver.observe(item));
  } else $$(".reveal").forEach(item => item.classList.add("is-visible"));

  const sections = $$(".chapter-rail a").map(link => [link, $(link.getAttribute("href"))]).filter(([, section]) => section);
  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) sections.forEach(([link, section]) => {
        if (section === entry.target) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }), { rootMargin: "-40% 0px -50% 0px" });
    sections.forEach(([, section]) => sectionObserver.observe(section));
  }

  const areas = [
    { id:"library", number:"01", category:"Leitura", title:"Biblioteca Imperial", description:"Obras e volumes publicados da saga, preservados em uma biblioteca dedicada à leitura.", image:"assets/site/imperial-library.webp", alt:"Biblioteca fantástica monumental, ilustração editorial", caption:"Acervo editorial", link:"#livro", linkText:"Entrar na biblioteca" },
    { id:"archive", number:"02", category:"Memória", title:"Arquivo de Arkhavel", description:"Marcos do Livro I com referências de capítulo e página, apresentados conforme sua origem.", image:"assets/site/arkhavel-collapse.webp", alt:"Ilustração atmosférica da antiga Arkhavel em colapso", caption:"Registros do Livro I", link:"#arquivo", linkText:"Percorrer os registros" },
    { id:"atlas", number:"03", category:"Cartografia", title:"Atlas Interativo", description:"Cinco continentes catalogados. A cartografia só revela o que já foi liberado para esta etapa.", image:"assets/site/corrupted-forest.webp", alt:"Floresta escura com brilho azul sutil, ilustração atmosférica", caption:"Cartografia narrativa", link:"atlas/atlas.html", linkText:"Abrir o Atlas" },
    { id:"echoes", number:"04", category:"Audiovisual", title:"Ecos de Mortis", description:"", image:"assets/site/imperial-library.webp", alt:"Salão de arquivo iluminado em dourado, ilustração editorial", caption:"Conteúdo em preparação", status:"Em breve" },
    { id:"news", number:"05", category:"Comunicados", title:"Notícias e novidades", description:"", image:"assets/site/draemor-rebuild.webp", alt:"Casa em reconstrução num vale, ilustração editorial", caption:"Conteúdo em preparação", status:"Em breve" },
    { id:"series", number:"06", category:"A saga", title:"Crônicas do Negro e do Dourado", description:"Acompanhe a obra que inaugura a saga: Cinzas do Passado, Livro I.", image:"capa-cinzas-do-passado.webp", alt:"Capa de Cinzas do Passado, Livro I", caption:"Volume I · Cinzas do Passado", link:"#livro", linkText:"Conhecer a obra" }
  ];
  const tabs = $$(".explorer-tabs [role=tab]");
  tabs.forEach(tab => { tab.id ||= "explorer-tab-" + tab.dataset.explorerTab; });
  const tabPanel = $("#explorer-stage");
  const image = $("#explorer-image");
  const setArea = (id, moveFocus = false) => {
    const index = areas.findIndex(area => area.id === id);
    if (index < 0) return;
    const area = areas[index];
    tabs.forEach(tab => {
      const selected = tab.dataset.explorerTab === id;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    if (tabPanel) tabPanel.setAttribute("aria-labelledby", tabs[index]?.id || "");
    $("#explorer-number").textContent = area.number;
    $("#explorer-category").textContent = area.category;
    $("#explorer-title").textContent = area.title;
    $("#explorer-description").textContent = area.description;
    $("#explorer-caption-scene").textContent = area.caption;
    image.alt = area.alt;
    image.src = area.image;
    const status = $("#explorer-status");
    status.hidden = !area.status;
    status.textContent = area.status || "";
    const link = $("#explorer-link");
    const locked = $("#explorer-locked");
    link.hidden = !area.link;
    locked.hidden = Boolean(area.link);
    if (area.link) {
      link.href = area.link;
      link.innerHTML = area.linkText + ' <span aria-hidden="true">⟶</span>';
    }
    $("#explorer-live").textContent = area.title + (area.status ? ", " + area.status : "");
    if (moveFocus) tabs[index]?.focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setArea(tab.dataset.explorerTab));
    tab.addEventListener("keydown", event => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
        (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      setArea(tabs[next].dataset.explorerTab, true);
    });
  });
  const currentAreaIndex = () => Math.max(0, areas.findIndex(area => area.id === $("[aria-selected=true][data-explorer-tab]")?.dataset.explorerTab));
  $("[data-explorer-prev]")?.addEventListener("click", () => setArea(areas[(currentAreaIndex() + areas.length - 1) % areas.length].id));
  $("[data-explorer-next]")?.addEventListener("click", () => setArea(areas[(currentAreaIndex() + 1) % areas.length].id));

  $$("[data-format]").forEach(button => button.addEventListener("click", () => {
    $$("[data-format]").forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    const label = ({ kindle:"Kindle", paperback:"capa comum", hardcover:"capa dura" })[button.dataset.format];
    $("#format-feedback").textContent = "Formato selecionado: " + label + ". A disponibilidade é exibida na Amazon.";
  }));

  if (!reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-book-tilt]").forEach(container => {
      const book = $(".book-object", container);
      if (!book) return;
      container.addEventListener("pointermove", event => {
        const rect = container.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        book.style.transform = "rotateY(" + (-11 + x * 8) + "deg) rotateX(" + (-y * 5) + "deg) rotateZ(1deg)";
      });
      container.addEventListener("pointerleave", () => book.style.removeProperty("transform"));
    });
  }
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
