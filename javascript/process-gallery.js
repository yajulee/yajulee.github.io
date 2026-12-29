const stage = document.querySelector(".stage");
const folder = stage.closest("section").dataset.folder;

const slideFiles = JSON.parse(document.querySelector("#slide-files")?.textContent || "[]");

const titles = JSON.parse(document.querySelector("#titles").textContent);
const captions = JSON.parse(
  document.querySelector("#captions")?.textContent || "[]",
);

const slideCaption = document.querySelector("#slide-caption");

const total = titles.length;

const page = (n) => String(n).padStart(2, "0");

let current = 0;
let swiped = false;

/* =========================================================
   CREATE SLIDES
   ========================================================= */

const slides = titles.map((title, i) => {
  const slide = document.createElement("div");

  slide.className = "slide";

  const image = new Image();

  image.alt = title;
  image.draggable = false;

  slide.append(image);

  /* Only adjacent slides are clickable */

  slide.addEventListener("click", (event) => {
    if (swiped && event.detail) return;

    if (i !== current) {
      show(i);
    }
  });

  stage.append(slide);

  return slide;
});

/* =========================================================
   DISPLAY CURRENT SLIDE
   ========================================================= */

function show(index) {
  current = (index + total) % total;

  slides.forEach((slide, i) => {
    let offset = i - current;

    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const distance = Math.abs(offset);

    slide.style.setProperty("--place", Math.max(-2, Math.min(2, offset)));

    slide.dataset.dir = Math.sign(offset);

    slide.dataset.state =
      distance === 0 ? "current" : distance === 1 ? "side" : "hidden";

    slide.setAttribute("aria-hidden", String(distance !== 0));

    slide.title =
      distance === 0 ? "" : offset < 0 ? "Previous slide" : "Next slide";

    /* Load nearby images */

    if (distance <= 2 && !slide.firstChild.hasAttribute("src")) {
      slide.firstChild.src = folder + (slideFiles[i] ?? (page(i + 1) + ".png"));
    }
  });

  document.querySelector("output").textContent =
    page(current + 1) + " / " + page(total);

  /* Update slide caption */

  if (slideCaption) {
    slideCaption.textContent = captions[current] || "";
  }
}

/* =========================================================
   ARROW BUTTONS
   ========================================================= */

document.querySelector("#prev").onclick = () => {
  show(current - 1);
};

document.querySelector("#next").onclick = () => {
  show(current + 1);
};

/* =========================================================
   KEYBOARD NAVIGATION
   ========================================================= */

document.addEventListener("keydown", (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return;

  if (e.key === "ArrowRight") {
    show(current + 1);
  }

  if (e.key === "ArrowLeft") {
    show(current - 1);
  }
});

/* =========================================================
   SWIPE NAVIGATION
   ========================================================= */

let start;

stage.addEventListener("pointerdown", (e) => {
  swiped = false;

  start = e.isPrimary ? [e.clientX, e.clientY] : null;
});

stage.addEventListener("pointercancel", () => {
  start = null;
});

stage.addEventListener("pointerup", (e) => {
  if (!start) return;

  const dx = e.clientX - start[0];
  const dy = e.clientY - start[1];

  start = null;

  if (Math.abs(dx) > Math.max(35, Math.abs(dy))) {
    swiped = true;

    show(current + (dx < 0 ? 1 : -1));
  }
});

/* =========================================================
   IMAGE PROTECTION
   ========================================================= */

/* Disable right-click */

stage.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

/* Disable image dragging */

stage.addEventListener("dragstart", (e) => {
  e.preventDefault();
});

/* =========================================================
   INITIALIZE
   ========================================================= */

show(0);
