/* ---------------------------------------------------------------
   Project pages: a section menu that appears once you scroll past the
   project's title, so people can jump to any part of the page.

   Sections are found automatically:
   - the overview (.project-hero) is always 01
   - then every .project-section with a heading, in page order
   - the "View Other Projects" block is last

   DESIGNS: the site uses hud-map. The others stay available for testing:
   add ?nav=<name> to a project page's address to try one.
     dropdown  sticky bar under the navbar; click to open a numbered list
     rail      a slim numbered index down the left edge
     hud-chip  in the About page journey's HUD style: two floating chips, with
               one pixel segment per section, a select-section list and NEXT
     hud-map   a map down the left edge: numbered pixel tiles on a dotted path,
               each filling as you read its section
   (On phones the rails switch to a bar under the navbar.)
   --------------------------------------------------------------- */
const SECTION_NAV_DESIGNS = ["dropdown", "rail", "hud-chip", "hud-map"];

(() => {
  const main = document.querySelector("main.project");
  const title = main && main.querySelector(".project-intro .page-title");
  if (!main || !title) return;

  const asked = new URLSearchParams(location.search).get("nav");
  const design = SECTION_NAV_DESIGNS.includes(asked) ? asked : document.body.dataset.sectionNav || "hud-map";
  const isRail = design === "rail" || design === "hud-map";

  /* ---------- find the sections ---------- */
  const slug = (text) => text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const sections = [];
  const hero = main.querySelector(".project-hero");
  if (hero) sections.push({ el: hero, label: "Overview" });
  main.querySelectorAll(".project-section").forEach((section) => {
    const heading = section.querySelector(":scope > h2");
    if (!heading) return;
    const first = heading.querySelector("span"); // stacked headings use their first line
    sections.push({ el: section, label: (first ? first.textContent : heading.textContent).replace(/\s+/g, " ").trim() });
  });
  if (sections.length < 2) return;
  sections.forEach((s, i) => { if (!s.el.id) s.el.id = slug(s.label) || `section-${i + 1}`; });
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const total = pad(sections.length);
  const isPhone = () => matchMedia("(max-width: 767px)").matches;
  // below this width the rails have no room in the margin and show as a bar (matches section-nav.css)
  const railAsBar = () => matchMedia("(max-width: 1199px)").matches;
  const navHeight = () => (document.querySelector(".nav") || { offsetHeight: 0 }).offsetHeight;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- pieces ---------- */
  const chevron = `<svg class="section-nav__chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 10 8 5.5 12.5 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const seg = (i) => `<span class="section-nav__seg" data-fill="${i}"><i></i></span>`;
  const menuHtml = (hud) => `<ol class="section-nav__menu${hud ? " section-nav__menu--hud" : ""}" id="section-nav-menu" hidden>${hud ? `<li class="section-nav__menu-title" aria-hidden="true">Select section</li>` : ""}${sections.map((s, i) =>
    `<li><a href="#${s.el.id}" data-index="${i}"><span class="section-nav__num">${pad(i + 1)}</span><span class="section-nav__name">${esc(s.label)}</span>${hud ? seg(i) : ""}</a></li>`).join("")}</ol>`;
  const dropdownHtml = `
    <button class="section-nav__toggle" type="button" aria-expanded="false" aria-controls="section-nav-menu">
      <span class="section-nav__num" data-current-num></span><span class="section-nav__label" data-current-label></span>${chevron}
    </button>${menuHtml(false)}`;
  const hudHtml = `
    <div class="section-nav__hud">
      <button class="section-nav__toggle section-nav__hud-toggle" type="button" aria-expanded="false" aria-controls="section-nav-menu">
        <span class="section-nav__hud-level"><span class="section-nav__word">Section </span><b data-current-num></b><span class="section-nav__dim">/${total}</span></span>
        <span class="section-nav__segs" aria-hidden="true">${sections.map((_, i) => seg(i)).join("")}</span>
        <span class="section-nav__hud-name" data-current-label></span>${chevron}
      </button>${menuHtml(true)}
    </div>
    <button type="button" class="section-nav__next" data-step="1"><span class="section-nav__next-label">Next</span> <span class="section-nav__arrows" aria-hidden="true">&#9656;&#9656;</span></button>`;
  const progressHtml = `<div class="section-nav__progress" aria-hidden="true"><span></span></div>`;
  const railItems = (cls, inner) => sections.map((s, i) =>
    `<li><a href="#${s.el.id}" data-index="${i}" aria-label="${pad(i + 1)} ${esc(s.label)}">${inner(s, i)}</a></li>`).join("");

  const BUILD = {
    dropdown: () => `<div class="container section-nav__inner">${dropdownHtml}<p class="section-nav__project">${esc(title.textContent.trim())}</p></div>${progressHtml}`,
    rail: () => `
      <ol class="section-nav__rail">${railItems("", (s, i) => `<span class="section-nav__num">${pad(i + 1)}</span><span class="section-nav__rail-label">${esc(s.label)}</span>`)}</ol>
      <div class="section-nav__rail-phone container section-nav__inner">${dropdownHtml}</div>`,
    "hud-chip": () => `<div class="container section-nav__inner">${hudHtml}</div>`,
    "hud-map": () => `
      <div class="section-nav__map">
        <p class="section-nav__rail-title">Section <b data-current-num></b><span class="section-nav__dim">/${total}</span></p>
        <ol>${railItems("", (s, i) => `<span class="section-nav__tile" data-fill="${i}"><span>${pad(i + 1)}</span></span><span class="section-nav__rail-label">${esc(s.label)}</span>`)}</ol>
      </div>
      <div class="section-nav__rail-phone container section-nav__inner">${hudHtml}</div>`,
  };

  const bar = document.createElement("nav");
  bar.className = `section-nav section-nav--${design}`;
  bar.setAttribute("aria-label", "Sections on this page");
  bar.innerHTML = BUILD[design]();
  document.body.append(bar);

  const toggle = bar.querySelector(".section-nav__toggle");
  const menu = bar.querySelector(".section-nav__menu");
  const links = [...bar.querySelectorAll("a[data-index]")];
  const fills = [...bar.querySelectorAll("[data-fill]")];

  /* ---------- open / close the list ---------- */
  const setOpen = (open) => {
    if (!menu) return;
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    bar.classList.toggle("is-open", open);
  };
  if (toggle) toggle.addEventListener("click", () => setOpen(menu.hidden));
  document.addEventListener("click", (event) => { if (!bar.contains(event.target)) setOpen(false); });
  addEventListener("keydown", (event) => { if (event.key === "Escape" && menu && !menu.hidden) { setOpen(false); toggle.focus(); } });

  /* ---------- jump to a section ---------- */
  const barOffset = () => (!isRail || railAsBar() ? (design === "hud-chip" && !isPhone() ? 0 : bar.offsetHeight) : 0);
  let current = 0;
  const jump = (index) => {
    const target = sections[Math.max(0, Math.min(sections.length - 1, index))].el;
    const top = target.getBoundingClientRect().top + scrollY - navHeight() - barOffset() - 16;
    setOpen(false);
    scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", `#${target.id}`);
  };
  links.forEach((link) => link.addEventListener("click", (event) => { event.preventDefault(); jump(Number(link.dataset.index)); }));
  bar.querySelectorAll("[data-step]").forEach((btn) => btn.addEventListener("click", () => jump(current + Number(btn.dataset.step))));

  /* ---------- show after the title; track the section and how far through it you are ---------- */
  let shownIndex = -1;
  let frame = 0;
  const update = () => {
    frame = 0;
    const offset = navHeight();
    bar.style.top = isRail && !railAsBar() ? "" : `${offset}px`;
    const shown = title.getBoundingClientRect().bottom < offset;
    bar.classList.toggle("is-shown", shown);
    if (!shown) setOpen(false);

    const line = offset + barOffset() + 40;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let index = 0;
    const amounts = sections.map((s, i) => {
      const r = s.el.getBoundingClientRect();
      if (r.top <= line) index = i;
      return Math.max(0, Math.min(1, (line - r.top) / Math.max(1, r.height)));
    });
    if (atBottom) { index = sections.length - 1; amounts.fill(1); }
    // each segment / tile fills as you read through its section
    fills.forEach((f) => f.style.setProperty("--fill", amounts[Number(f.dataset.fill)].toFixed(3)));
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--progress", (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4));

    if (index !== shownIndex) {
      shownIndex = current = index;
      bar.querySelectorAll("[data-current-num]").forEach((n) => { n.textContent = pad(index + 1); });
      bar.querySelectorAll("[data-current-label]").forEach((n) => { n.textContent = sections[index].label; });
      links.forEach((a) => {
        const i = Number(a.dataset.index);
        a.toggleAttribute("aria-current", i === index);
        a.classList.toggle("is-past", i < index);
      });
      bar.querySelectorAll("[data-step]").forEach((btn) => { btn.disabled = index === sections.length - 1; });
    }
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => { shownIndex = -1; queue(); });
  update();
})();
