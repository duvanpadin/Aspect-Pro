(() => {
  const artwork = document.querySelectorAll("[data-aspect-icon]");
  const preview = document.getElementById("aspect-icon");
  const appearances = document.querySelectorAll("[data-icon]");
  let midnight;

  // Keep the favicon, product artwork and downloads on the same local calendar.
  function updateArtwork() {
    const now = new Date();
    const december = now.getMonth() === 11;
    for (const element of artwork) {
      const appearance = element.dataset.aspectIcon;
      const file = december ? "aspect-december-" + appearance : "aspect-" + appearance;
      const path = "assets/" + file + ".png?v=2";
      const attribute = element.tagName === "IMG" ? "src" : "href";
      if (element.getAttribute(attribute) !== path) element.setAttribute(attribute, path);
      if (element === preview) {
        element.alt = "Aspect Pro " + appearance + (december ? " holiday icon" : " icon");
      }
    }
    clearTimeout(midnight);
    const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    midnight = setTimeout(updateArtwork, nextDay - now);
  }

  for (const button of appearances) {
    button.addEventListener("click", () => {
      for (const option of appearances) option.setAttribute("aria-pressed", String(option === button));
      preview.dataset.aspectIcon = button.dataset.icon;
      updateArtwork();
    });
  }
  updateArtwork();
  window.addEventListener("pageshow", updateArtwork);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateArtwork();
  });

  const header = document.querySelector(".global");
  const flyout = header.querySelector(".flyout");
  const flyInner = flyout.querySelector(".fly-inner");
  const panels = [...header.querySelectorAll(".fly-panel")];
  const scrim = document.querySelector(".nav-scrim");
  const tools = [...header.querySelectorAll("[data-tool]")];
  const categoryLinks = header.querySelector(".global-links");
  const triggers = [...categoryLinks.querySelectorAll("[data-fly]")];
  const disclosures = triggers.filter(trigger => trigger.tagName === "BUTTON");
  const home = header.querySelector(".home-disclosure");
  const homeLinks = header.querySelector("#platform-home-links");
  const menu = header.querySelector('[data-tool="menu"]');
  const compactNav = matchMedia("(max-width: 760px)");
  const query = document.querySelector("#query");
  const results = document.querySelector("#results");
  const catalog = [
    ["Aspect Pro", "index.html", "inspiration privacy photo file"],
    ["Store", "store.html", "portfolio apps duvan"],
    ["Aspect Pro support", "support.html", "help questions answers"],
    ["Photos and files", "index.html#library", "library collections immersive editor videos documents archives"],
    ["Scout", "index.html#scout", "browser tabs web safari favorites"],
    ["Feeds", "index.html#feeds", "social X Twitter TikTok extensions"],
    ["Mosaic", "index.html#mosaic", "Cosmos Pinterest visual AI feed builder"],
    ["Notebook", "index.html#notebook", "notes checklists writing sketches"],
    ["Letters", "index.html#letters", "messages Discord TikTok chats"],
    ["Conversations", "index.html#conversations", "Agent AI assistant Siri"],
    ["Privacy", "index.html#privacy", "vault password face id touch id optic id security"],
    ["Supported devices", "index.html#devices", "iPhone iPad Mac Watch CarPlay Vision Pro Apple TV Home View"]
  ];
  let trigger = null;
  let active = "";
  let openedByHover = false;
  let leaveTimer;

  // Account help stays available on the static site without an authentication server.
  header.querySelector("#fly-bag").insertAdjacentHTML("beforeend", `
    <div class="bag-actions">
      <a href="support.html#connections-help">
        <svg class="account-glyph" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="20.5"/>
          <g id="quarter-teeth">
            <path d="M28 7.5V3.5 M33.31 8.2l1.03-3.87 M38.25 10.25l2-3.46
                     M42.5 13.5l2.82-2.82 M45.75 17.75l3.46-2 M47.8 22.69l3.87-1.03"/>
          </g>
          <use href="#quarter-teeth" transform="rotate(90 28 28)"/>
          <use href="#quarter-teeth" transform="rotate(180 28 28)"/>
          <use href="#quarter-teeth" transform="rotate(270 28 28)"/>
          <circle cx="28" cy="28" r="2.7"/>
          <path d="M30.7 28H48.5 M26.65 25.66L17.75 10.25 M26.65 30.34L17.75 45.75"/>
        </svg>Account help
      </a>
    </div>`);

  // The solid panel follows the natural height of the current menu, including nested links.
  function sizeFlyout() {
    flyout.style.setProperty("--fly-height", flyInner.offsetHeight + "px");
  }
  new ResizeObserver(sizeFlyout).observe(flyInner);
  for (const group of header.querySelectorAll(".fly-links, #platform-home-links, .global-links, .bag-actions")) {
    Array.from(group.children).forEach((row, index) => row.style.setProperty("--nav-order", index + 1));
  }

  function search() {
    const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = terms.length ? catalog.filter(([name, , tags]) => {
      const text = (name + " " + tags).toLowerCase();
      return terms.every(term => text.includes(term));
    }) : catalog.slice(0, 3);
    results.replaceChildren();
    document.querySelector("#results-label").textContent = terms.length ? "Search results" : "Quick links";
    for (const [name, href] of matches) {
      const item = document.createElement("li");
      const a = document.createElement("a");
      a.textContent = name;
      a.href = href;
      item.append(a);
      results.append(item);
    }
    if (!matches.length) {
      const item = document.createElement("li");
      item.textContent = "No results. Try an app or feature name.";
      results.append(item);
    }
  }

  function setPanel(name, element, hover = false) {
    clearTimeout(leaveTimer);
    if (active !== name) flyInner.scrollTop = 0;
    active = name;
    openedByHover = hover;
    if (element) trigger = element;
    header.classList.toggle("menu-open", name === "menu");
    flyout.inert = !name || name === "menu";
    if (!flyout.inert) {
      for (const panel of panels) panel.hidden = panel.id !== "fly-" + name;
    }
    for (const button of tools) button.setAttribute("aria-expanded", String(name === button.dataset.tool));
    header.classList.toggle("panel-open", Boolean(name));
    for (const button of disclosures) {
      button.setAttribute("aria-expanded", String(button.dataset.fly === name));
    }
    if (name !== "platforms") {
      homeLinks.hidden = true;
      home.setAttribute("aria-expanded", "false");
    }
    if (name === "menu") categoryLinks.querySelector("a").focus();
    if (name === "search") {
      search();
      query.focus();
    }
    if (!flyout.inert) sizeFlyout();
  }
  function dismiss(restoreFocus = false) {
    const previous = trigger;
    setPanel("");
    if (restoreFocus && previous) {
      if (compactNav.matches && categoryLinks.contains(previous)) setPanel("menu", menu);
      previous.focus({ preventScroll: true });
    }
  }
  for (const a of triggers) {
    a.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !compactNav.matches) setPanel(a.dataset.fly, a, true);
    });
    a.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      setPanel(a.dataset.fly, a);
      header.querySelector(".fly-panel:not([hidden]) a").focus();
    });
    if (a.tagName === "BUTTON") {
      a.addEventListener("click", () => {
        if (active === a.dataset.fly && !openedByHover) return dismiss(true);
        setPanel(a.dataset.fly, a);
        header.querySelector(".fly-panel:not([hidden]) a").focus();
      });
    }
  }
  home.addEventListener("click", () => {
    homeLinks.hidden = !homeLinks.hidden;
    home.setAttribute("aria-expanded", String(!homeLinks.hidden));
  });
  header.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && !compactNav.matches && active && trigger?.hasAttribute("data-fly")) {
      leaveTimer = setTimeout(() => dismiss(), 160);
    }
  });
  compactNav.addEventListener("change", () => dismiss());
  header.addEventListener("pointerenter", () => clearTimeout(leaveTimer));
  header.querySelector(".global-row").addEventListener("pointerover", event => {
    if (openedByHover && event.pointerType === "mouse" && event.target.closest(".monogram, [data-tool]")) dismiss();
  });
  header.addEventListener("focusout", event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) dismiss();
  });
  header.addEventListener("click", event => {
    if (event.target.closest("a")) dismiss();
  });
  tools.forEach(button => {
    button.addEventListener("click", () => {
      if (active === button.dataset.tool) dismiss(true);
      else setPanel(button.dataset.tool, button);
    });
  });
  scrim.addEventListener("click", () => dismiss(true));
  document.addEventListener("keydown", event => {
    if (active && event.key === "Escape") {
      event.preventDefault();
      dismiss(true);
    }
  });
  query.addEventListener("input", search);
  document.querySelector("#site-search").addEventListener("submit", event => {
    event.preventDefault();
    results.querySelector("a")?.click();
  });
  function openSupportAnswer() {
    const detail = document.getElementById(location.hash.slice(1));
    if (detail instanceof HTMLDetailsElement) detail.open = true;
  }
  window.addEventListener("hashchange", openSupportAnswer);
  window.addEventListener("pageshow", () => dismiss());
  const store = document.querySelector(".store-main");
  if (store) {
    const category = new URLSearchParams(location.search).get("device");
    const selected = [...header.querySelectorAll("[data-category]")].find(link => link.dataset.category === category);
    if (selected) {
      const label = category === "home" ? "Home" : selected.textContent;
      store.querySelector("h1").textContent = label;
      document.title = label + " — Duvan’s apps";
      header.querySelector('[data-fly="store"]').removeAttribute("aria-current");
      selected.setAttribute("aria-current", "page");
      store.querySelector("#home-categories").hidden = category !== "home";
      store.querySelector(".category-empty").hidden = category !== "homeview";
      store.querySelector(".store-feature").hidden = category === "home" || category === "homeview";
    }
  }
  openSupportAnswer();
})();
