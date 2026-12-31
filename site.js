const screenshots = [
  { id: "library", title: "Library", alt: "A three-column grid of photos and recordings in the Library." },
  { id: "collections", title: "Collections", alt: "Collections showing Memories, pinned albums, and featured photos." },
  { id: "immersive", title: "Immersive Collections", alt: "A sunlit leaf fills the Recently Added collection, with more photos on a shelf below." },
  { id: "viewer", title: "Photo viewer", alt: "A yellow leaf in the photo viewer, with a filmstrip of neighboring items." },
  { id: "edit", title: "Photo editing", alt: "The photo editor with adjustment controls, filters, cropping, and tools." },
  { id: "scout", title: "Scout", alt: "The Scout browser start page with favorites, recently closed tabs, and the address bar." },
  { id: "feeds", title: "Feeds extensions", alt: "The Feeds switcher with the TikTok extension selected and X also available." },
  { id: "mosaic", title: "Mosaic feed builder", alt: "Mosaic invites you to describe what you would like your feed to show." },
  { id: "letters", title: "Letters", alt: "Pinned conversations and a list of recent chats in Letters." }
];

const gallery = document.querySelector(".gallery");
const galleryImage = document.querySelector("#gallery-image");
let galleryIndex = 0;

function showScreenshot(index) {
  galleryIndex = (index + screenshots.length) % screenshots.length;
  const shot = screenshots[galleryIndex];
  galleryImage.src = "assets/" + shot.id + ".jpg";
  galleryImage.alt = shot.alt;
  document.querySelector("#gallery-count").textContent = (galleryIndex + 1) + " of " + screenshots.length;
  document.querySelector("#gallery-title").textContent = shot.title;
}

document.querySelectorAll("[data-tour]").forEach(button => {
  button.addEventListener("click", () => {
    showScreenshot(screenshots.findIndex(shot => shot.id === button.dataset.tour));
    gallery.showModal();
    document.documentElement.classList.add("gallery-open");
  });
});
document.querySelector(".close-gallery").addEventListener("click", () => gallery.close());
document.querySelector("#previous").addEventListener("click", () => showScreenshot(galleryIndex - 1));
document.querySelector("#next").addEventListener("click", () => showScreenshot(galleryIndex + 1));
gallery.addEventListener("click", event => {
  if (event.target === gallery) gallery.close();
});
gallery.addEventListener("close", () => document.documentElement.classList.remove("gallery-open"));
gallery.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showScreenshot(galleryIndex + (event.key === "ArrowRight" ? 1 : -1));
  }
});

const captions = {
  library: "Browse photos, documents, and recordings in the same grid. Open an item for a closer look.",
  collections: "Revisit memories, browse favorites, and pin the collections you open most.",
  immersive: "Look through your collections on cinematic shelves, starting with your recently added files.",
  edit: "Adjust the light, try a filter, or crop the frame while your photo stays in view."
};
const viewButtons = [...document.querySelectorAll("[data-view]")];
const libraryStage = document.querySelector(".library-stage");
const libraryImage = document.querySelector("#library-image");
const zoomButton = document.querySelector("#library-zoom");
viewButtons.forEach(button => {
  button.addEventListener("click", () => {
    const shot = screenshots.find(item => item.id === button.dataset.view);
    for (const choice of viewButtons) {
      const selected = choice === button;
      choice.setAttribute("aria-pressed", String(selected));

    }
    libraryStage.dataset.scene = shot.id;
    document.querySelector("#view-caption").textContent = captions[shot.id];
    libraryImage.src = "assets/" + shot.id + ".jpg";
    libraryImage.alt = shot.alt;
    zoomButton.dataset.tour = shot.id;
    zoomButton.setAttribute("aria-label", "View full " + shot.title + " screenshot");
  });
});

const tabs = [...document.querySelectorAll(".app-tabs [role='tab']")];
function selectApp(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    selectApp(tab);
    history.replaceState(null, "", "#" + tab.id.slice(4));
  });
  tab.addEventListener("keydown", event => {
    const nextIndex = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });
});

function openFeatureFromHash() {
  const selected = tabs.find(tab => "#" + tab.id.slice(4) === location.hash);
  if (!selected) return;
  selectApp(selected);
  document.querySelector("#apps").scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", openFeatureFromHash);
openFeatureFromHash();

const track = document.querySelector(".highlight-track");
const slides = [...track.querySelectorAll(".highlight")];
const dots = [...document.querySelectorAll("[data-slide]")];
const playToggle = document.querySelector(".play-toggle");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pauseGraphic = playToggle.innerHTML;
const playGraphic = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 4 12 8-12 8z" fill="currentColor"/></svg>';
let playing = true;
let heldPointer = null;
let visible = false;
let timer;
let scrollFrame;
let current = 0;

function showPage(index) {
  current = index;
  dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === index)));
}
function goToSlide(index) {
  const target = (index + slides.length) % slides.length;
  const offset = slides[target].offsetLeft - slides[0].offsetLeft;
  track.scrollTo({ left: offset, behavior: motion.matches ? "instant" : "smooth" });
  showPage(target);
  scheduleSlide();
}
function scheduleSlide() {
  clearTimeout(timer);
  if (playing && heldPointer === null && visible && !document.hidden && !gallery.open) {
    timer = setTimeout(() => goToSlide(current + 1), 6000);
  }
}
dots.forEach((dot, index) => {
  dot.addEventListener("click", () => goToSlide(index));
});
playToggle.addEventListener("click", () => {
  playing = !playing;
  playToggle.setAttribute("aria-label", playing ? "Pause highlights" : "Play highlights");
  playToggle.innerHTML = playing ? pauseGraphic : playGraphic;
  scheduleSlide();
});
track.addEventListener("scroll", () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(() => {
    const start = slides[0].offsetLeft + track.scrollLeft;
    const nearest = slides.reduce((a, b) => Math.abs(a.offsetLeft - start) <= Math.abs(b.offsetLeft - start) ? a : b);
    showPage(slides.indexOf(nearest));
    scheduleSlide();
  });
}, { passive: true });
track.addEventListener("pointerdown", event => {
  if (!event.isPrimary) return;
  heldPointer = event.pointerId;
  clearTimeout(timer);
});
function releaseSwipe(event) {
  if (event.pointerId !== heldPointer) return;
  heldPointer = null;
  scheduleSlide();
}
window.addEventListener("pointerup", releaseSwipe);
window.addEventListener("pointercancel", releaseSwipe);
window.addEventListener("blur", () => {
  heldPointer = null;
  scheduleSlide();
});
track.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  goToSlide(current + (event.key === "ArrowRight" ? 1 : -1));
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  scheduleSlide();
}, { threshold: .45 }).observe(track);
document.addEventListener("visibilitychange", scheduleSlide);
gallery.addEventListener("close", scheduleSlide);
document.querySelectorAll("[data-tour]").forEach(button => button.addEventListener("click", scheduleSlide));
scheduleSlide();


const hero = document.querySelector(".product-hero");
const productNav = document.querySelector(".product-nav");
const playback = document.querySelector(".playback");
const highlightGallery = document.querySelector(".highlight-gallery");
let scrollFrameId = 0;
function updateScrollState() {
  scrollFrameId = 0;
  // At rest the last control row and its containing gallery share a bottom edge.
  playback.classList.toggle("is-settled", playback.getBoundingClientRect().bottom >= highlightGallery.getBoundingClientRect().bottom - 0.5);
  productNav.classList.toggle("is-pinned", hero.getBoundingClientRect().bottom <= 0);
}
function scheduleScrollState() {
  if (!scrollFrameId) scrollFrameId = requestAnimationFrame(updateScrollState);
}
window.addEventListener("scroll", scheduleScrollState, { passive: true });
window.addEventListener("resize", scheduleScrollState);
window.addEventListener("pageshow", scheduleScrollState);
updateScrollState();
