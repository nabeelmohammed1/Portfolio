/* ---------------------------------------------------------------
   Repo page: clicking a node opens it in a large popup, styled like
   an opened Blueprint node, with the full-size video or image and more
   to read. Uses the EXPERIMENTS list from repo.js.

   - Click (or tap) a node, or press Enter on it, to open
   - Esc, the X, or clicking outside closes it
   - Prev / Next (or the arrow keys) step through the nodes
   - The Photography node is left out: it keeps its own Instagram card

   DETAILS adds the longer write-up shown in the popup. Each key must match
   the node's title in EXPERIMENTS (js/repo.js) exactly.
   --------------------------------------------------------------- */
const DETAILS = {
  "Y2K Title Sequence": {
    year: "2026",
    tools: ["Unreal Engine 5", "After Effects", "Niagara"],
    paragraphs: [
      "I decided to create an 'Opening Credits' sequence for the movie Y2K. The inspiration behind it came from the fear around the year 2000 and how people thought technology would take over.",
      "This was made using Unreal Engine for the sequences and then composited within After Effects.",
    ],
  },
  "Branch Motion": {
    year: "2024",
    tools: ["Unreal Engine 5", "Motion Design tools"],
    paragraphs: [
      "I wanted to experiment with the motion design tools within Unreal and explore what they had to offer.",
      "I learnt how these tools worked and what their limitations were, then created a small render showcasing leaves and moss growing on a log using the cloners and effectors.",
    ],
  },
  "Visual Music": {
    year: "2026",
    tools: ["After Effects"],
    paragraphs: [
      "I wanted to create a concert-styled animation using continuously looping shapes that take the viewer on a mesmerizing journey with no feeling of a beginning or end.",
      "Using only After Effects and its different tools, I was able to create this visual.",
    ],
  },
  "Desert Render": {
    year: "2024",
    tools: ["Unreal Engine 5", "Sequencer"],
    paragraphs: [
      "I had to showcase SCAD's Game Dev program with a live demo, so I created this dynamic desert scene that shows the desert throughout the day.",
      "Using Sequencer, Fab assets and camera modifiers, I created this render that showcases the desert in all its glory, heat haze included.",
    ],
  },
  "Nova Bomb Rework": {
    year: "2024",
    tools: ["Maya", "Houdini", "Unreal Engine 5"],
    paragraphs: [
      "For one of my classes, we had to create a 'Spell' within Unreal using Niagara. I chose to rework the Nova Bomb Super from the Destiny franchise.",
      "I concepted the rework on paper, then used Niagara, materials, Blueprints and Houdini to create this: the Nova Bomb is thrown, hits the ground and forms a bubble that sucks nearby elements in before ultimately exploding.",
    ],
  },
  "Nike x SCAD: ATL in Every Step": {
    paragraphs: [
      "Nike and SCAD teamed up on ATL in Every Step, a permanent wall of 96 one-of-one shoes (72 Air Force 1s and 24 Air Jordan 1s), each designed by a SCAD student. Together they form a portrait of Atlanta, and the wall now lives in the Nike store at Lenox Mall.",
      "My design focused on Atlanta and its sports, featuring the Braves, ATL UTD and the Hawks, as well as elements of a basketball and American Football on the shoe",
    ],
  },
};
const POPUP_SKIP = ["Photography"];

(() => {
  const graph = document.querySelector("[data-blueprint]");
  if (!graph || typeof EXPERIMENTS === "undefined") return;
  const items = EXPERIMENTS.filter((item) => !POPUP_SKIP.includes(item.title) && item.media && item.media.type !== "instagram");
  const KIND_ICONS = { event: "◆", function: "ƒ", pure: "●", macro: "▣" };
  const PIN_COLOURS = ["#ff4fd8", "#7cf26b", "#54c8ff", "#f5c542", "#ff7b6b"];
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- the popup ---------- */
  const modal = document.createElement("div");
  modal.className = "bp-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="bp-modal__backdrop" data-close></div>
    <div class="bp-modal__panel" role="dialog" aria-modal="true" aria-labelledby="bp-modal-title">
      <header class="bp-modal__head">
        <span class="bp-pin bp-pin--exec bp-pin--in" aria-hidden="true"></span>
        <span class="bp-modal__icon" aria-hidden="true"></span>
        <div class="bp-modal__titles">
          <h2 class="bp-modal__title" id="bp-modal-title"></h2>
          <p class="bp-modal__category"></p>
        </div>
        <p class="bp-modal__count" aria-live="polite"></p>
        <button class="bp-modal__close" type="button" data-close aria-label="Close">&times;</button>
      </header>
      <div class="bp-modal__body">
        <div class="bp-modal__media"></div>
        <div class="bp-modal__info">
          <ul class="bp-modal__pins"></ul>
          <p class="bp-modal__lead"></p>
          <div class="bp-modal__more"></div>
          <div class="bp-modal__tools"></div>
          <div class="bp-modal__link"></div>
        </div>
      </div>
      <footer class="bp-modal__nav">
        <button type="button" class="bp-modal__step" data-step="-1"><span aria-hidden="true">&larr;</span> <span class="bp-modal__step-name"></span></button>
        <button type="button" class="bp-modal__step bp-modal__step--next" data-step="1"><span class="bp-modal__step-name"></span> <span aria-hidden="true">&rarr;</span></button>
      </footer>
    </div>`;
  document.body.append(modal);
  const panel = modal.querySelector(".bp-modal__panel");
  const $ = (s) => modal.querySelector(s);

  let current = -1;
  let opener = null;
  let videoTimer = 0;
  let firstOpen = false; // true while the popup is animating open

  /* Photo galleries: one big photo with arrows, a counter and thumbnails */
  let shot = 0;
  const showShot = (index) => {
    const images = items[current].media.images;
    shot = (index + images.length) % images.length;
    const img = images[shot];
    $(".bp-modal__media").innerHTML = `
      <img class="bp-modal__shot" src="${img.src}" alt="${esc(img.alt || items[current].title)}">
      <button type="button" class="bp-modal__arrow bp-modal__arrow--prev" data-shot="-1" aria-label="Previous photo">&lsaquo;</button>
      <button type="button" class="bp-modal__arrow bp-modal__arrow--next" data-shot="1" aria-label="Next photo">&rsaquo;</button>
      <span class="bp-modal__shot-count">${shot + 1} / ${images.length}</span>
      <div class="bp-modal__thumbs">${images.map((im, i) =>
        `<button type="button" data-shot-index="${i}" aria-label="Photo ${i + 1}"${i === shot ? ' aria-current="true"' : ""}><img src="${im.src}" alt=""></button>`).join("")}</div>`;
  };

  const fill = (index) => {
    current = (index + items.length) % items.length;
    const item = items[current];
    const more = DETAILS[item.title] || {};
    panel.className = `bp-modal__panel bp-node--${item.kind || "function"}`;
    $(".bp-modal__icon").textContent = KIND_ICONS[item.kind] || "ƒ";
    $(".bp-modal__title").textContent = item.title;
    $(".bp-modal__category").textContent = [item.category, more.year].filter(Boolean).join(" · ");
    $(".bp-modal__count").textContent = `${current + 1} / ${items.length}`;

    const m = item.media;
    const box = $(".bp-modal__media");
    clearTimeout(videoTimer);
    if (m.type === "video") {
      // Show the still frame straight away and start the video once the popup has
      // finished opening, so loading it doesn't stutter the open animation.
      box.innerHTML = m.poster ? `<img src="${m.poster}" alt="">` : "";
      videoTimer = setTimeout(() => {
        if (items[current] !== item) return;
        box.innerHTML = `<video src="${m.src}"${m.poster ? ` poster="${m.poster}"` : ""} controls autoplay muted loop playsinline preload="auto" aria-label="${esc(item.title)}"></video>`;
      }, firstOpen ? 450 : 0); // after the open animation
    } else if (m.type === "gallery") {
      showShot(0);
    } else {
      box.innerHTML = `<img src="${m.src}" alt="${esc(m.alt || item.title)}">`;
    }
    box.classList.toggle("bp-modal__media--gallery", m.type === "gallery");

    $(".bp-modal__pins").innerHTML = (item.pins || []).map(([label, value], p) =>
      `<li><span class="bp-pin bp-pin--data" style="--pin: ${PIN_COLOURS[p % PIN_COLOURS.length]}" aria-hidden="true"></span><span class="bp-modal__label">${esc(label)}</span><span class="bp-modal__value">${esc(value)}</span></li>`).join("");
    $(".bp-modal__lead").textContent = item.text || "";
    $(".bp-modal__more").innerHTML = (more.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("");
    $(".bp-modal__tools").innerHTML = more.tools && more.tools.length
      ? `<p class="bp-modal__tools-label">Built with</p><ul>${more.tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
    $(".bp-modal__link").innerHTML = item.link
      ? `<a class="bp-node__link" href="${item.link.url}" target="_blank" rel="noopener noreferrer">${esc(item.link.label)} <span aria-hidden="true">&#8599;</span></a>` : "";

    const prev = items[(current - 1 + items.length) % items.length];
    const next = items[(current + 1) % items.length];
    modal.querySelectorAll(".bp-modal__step-name")[0].textContent = prev.title;
    modal.querySelectorAll(".bp-modal__step-name")[1].textContent = next.title;
    $(".bp-modal__body").scrollTop = 0;
  };

  // Point the popup's scaling origin at the centre of a node on screen, so it grows out of it
  const growFrom = (node) => {
    const r = node && node.getBoundingClientRect();
    if (!r || !r.width) { panel.style.transformOrigin = ""; return; }
    const x = r.left + r.width / 2 - panel.offsetLeft;
    const y = r.top + r.height / 2 - panel.offsetTop;
    panel.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
  };

  const open = (title, from) => {
    const index = items.findIndex((item) => item.title === title);
    if (index < 0) return;
    opener = from || null;
    graph.querySelectorAll("video").forEach((v) => v.pause()); // the popup plays its own copy
    firstOpen = true;
    fill(index);
    firstOpen = false;
    modal.hidden = false;
    // Locking the scroll hides the scrollbar, which would widen the page and nudge the
    // navbar sideways. Pad the page by the scrollbar's width so nothing moves.
    const root = document.documentElement;
    const scrollbar = innerWidth - root.clientWidth;
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    root.classList.add("bp-modal-open");
    modal.classList.remove("is-closing");
    growFrom(opener);
    void panel.offsetWidth; // commit the small starting size before animating
    requestAnimationFrame(() => modal.classList.add("is-open"));
    $(".bp-modal__close").focus({ preventScroll: true });
  };
  const close = () => {
    if (modal.hidden) return;
    // shrink back toward the node now showing (it may have changed with Prev / Next)
    growFrom(graph.querySelector(`.bp-node[data-node="${CSS.escape(items[current].title)}"]`) || opener);
    modal.classList.add("is-closing");
    modal.classList.remove("is-open");
    document.documentElement.classList.remove("bp-modal-open");
    document.documentElement.style.paddingRight = "";
    clearTimeout(videoTimer);
    const video = $(".bp-modal__media video");
    if (video) video.pause();
    setTimeout(() => { if (!modal.classList.contains("is-open")) { modal.hidden = true; $(".bp-modal__media").innerHTML = ""; } }, 280);
    if (opener) opener.focus({ preventScroll: true });
  };

  modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) close();
    const step = event.target.closest("[data-step]");
    if (step) fill(current + Number(step.dataset.step));
    const arrow = event.target.closest("[data-shot]");
    if (arrow) showShot(shot + Number(arrow.dataset.shot));
    const thumb = event.target.closest("[data-shot-index]");
    if (thumb) showShot(Number(thumb.dataset.shotIndex));
  });
  addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "ArrowRight" && !event.target.closest("video")) fill(current + 1);
    else if (event.key === "ArrowLeft" && !event.target.closest("video")) fill(current - 1);
    else if (event.key === "Tab") {
      // keep keyboard focus inside the popup
      const focusable = [...panel.querySelectorAll("button, a[href], video[controls]")];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  /* ---------- opening from the graph ----------
     A click opens the node; a drag still moves it (repo.js handles that). */
  const nodes = [...graph.querySelectorAll(".bp-node:not(.bp-start)")].filter((n) => items.some((item) => item.title === n.dataset.node));
  nodes.forEach((n) => {
    n.classList.add("is-openable");
    // a small expand button in the header, for people who look for one
    const head = n.querySelector(".bp-node__head");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bp-node__open";
    btn.setAttribute("aria-label", `Open ${n.dataset.node}`);
    btn.innerHTML = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M9 2h5v5M14 2 8.5 7.5M7 14H2V9M2 14l5.5-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    btn.addEventListener("click", () => open(n.dataset.node, n));
    head.append(btn);
    n.addEventListener("keydown", (event) => {
      if (event.target === n && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); open(n.dataset.node, n); }
    });
  });

  const CLICK_SLOP = 6; // px: more movement than this is a drag, not a click
  let press = null;
  graph.addEventListener("pointerdown", (event) => {
    // A second finger means a pinch, never a click
    if (press && event.pointerId !== press.id) { press.multi = true; return; }
    const node = event.target.closest(".bp-node.is-openable");
    press = node && event.button === 0 && !event.target.closest("a, button") ? { node, id: event.pointerId, x: event.clientX, y: event.clientY, multi: false } : null;
  }, true);
  graph.addEventListener("pointerup", (event) => {
    if (!press || event.pointerId !== press.id) return;
    const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    const { node, multi } = press;
    press = null;
    if (!multi && moved <= CLICK_SLOP) open(node.dataset.node, node);
  }, true);
  graph.addEventListener("pointercancel", () => { press = null; }, true);
})();
