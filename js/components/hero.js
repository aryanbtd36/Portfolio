/**
 * HERO COMPONENT
 * Renders the big name treatment and a plain-text personal biography that
 * reveals once via an elegant, cinematic typewriter animation (no terminal
 * styling), then mounts the LOCKED ID card + ticker into the right column.
 *
 * The name markup, ID-card stage, lanyard, tilt and flip interactions are
 * intentionally left untouched — only the surrounding bio treatment changes.
 */
function renderHero(mountEl) {
  const { hero, about } = window.store.getState();
  if (!mountEl) return;

  // Hero holds a concise personal biography only (not a resume). Prefer the
  // dedicated hero.bio, then fall back gracefully so the site still renders
  // even before the field is seeded.
  const bioText =
    (hero && hero.bio) ? hero.bio :
    (about && about.narrative) ? about.narrative :
    (hero && hero.bioCard) ? hero.bioCard : "";

  mountEl.innerHTML = `
    ${heroAtmosphereHtml()}
    <div class="container hero__grid">
      <div class="hero__copy">
        <h1 class="hero__name">${hero.name}</h1>

        <p class="hero__bio">
          <span class="hero__bio-text"></span><span class="hero__bio-caret" aria-hidden="true"></span>
        </p>
      </div>

      <div class="hero__stage" id="idcard-mount"></div>
    </div>

    <!-- Ticker lives inside the hero so it can position behind the ID badge -->
    <div class="hero__ticker-mount" id="ticker-mount"></div>
  `;

  const bioEl = mountEl.querySelector(".hero__bio");
  if (bioEl) bioEl.setAttribute("aria-label", bioText);

  renderIdCard(mountEl.querySelector("#idcard-mount"));
  renderTicker(mountEl.querySelector("#ticker-mount"));

  typeHeroBio(bioEl, bioText);
}

/**
 * One-time cinematic typewriter for the hero biography.
 * - Types exactly once per page load. On subsequent re-renders (the store
 *   notifies on every state change) the full text is shown instantly, so it
 *   never loops or re-erases.
 * - Respects prefers-reduced-motion (renders instantly).
 * - Uses a thin gradient caret that fades out on completion — deliberately
 *   NOT a terminal prompt / block cursor / code syntax.
 */
function typeHeroBio(bioEl, text) {
  if (!bioEl) return;
  const textSpan = bioEl.querySelector(".hero__bio-text");
  const caret = bioEl.querySelector(".hero__bio-caret");
  if (!textSpan) return;

  const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Already typed this page load, or motion reduced → show instantly.
  if (window.__heroBioTyped || reduceMotion || !text) {
    textSpan.textContent = text;
    if (caret) caret.style.display = "none";
    window.__heroBioTyped = true;
    return;
  }

  // Claim the one-time run immediately so an interrupting re-render simply
  // shows full text rather than restarting the animation.
  window.__heroBioTyped = true;

  textSpan.textContent = "";
  // Bound total duration (~3.2s) so any bio length stays cinematic.
  const perChar = Math.max(8, Math.min(28, Math.round(3200 / text.length)));
  let i = 0;

  function step() {
    // If the DOM node was replaced by a re-render, stop quietly.
    if (!textSpan.isConnected) return;
    if (i <= text.length) {
      textSpan.textContent = text.slice(0, i);
      const justTyped = text.charAt(i - 1);
      i++;
      // Tiny natural pauses after sentence punctuation for cadence.
      const pause = /[.,—]/.test(justTyped) ? 140 : 0;
      setTimeout(step, perChar + pause);
    } else if (caret) {
      caret.classList.add("is-done");
    }
  }

  // Small intentional delay after load before typing begins.
  setTimeout(step, 480);
}

/**
 * Builds the cinematic atmosphere layer that sits BEHIND the hero content
 * (z-index 0). Predominantly black base with subtle blue + red ambient
 * glow, a soft light bloom behind the ID card, a slow-drifting spider-web
 * structure, and a few floating particles. All movement is slow and
 * compositor-friendly (transform/opacity only) and disabled under
 * prefers-reduced-motion via CSS.
 */
function heroAtmosphereHtml() {
  // Stable pseudo-random particle set (kept constant so re-renders don't
  // reshuffle). left %, size px, delay s, duration s.
  const particles = [
    { l: 8, s: 2.5, d: 0, dur: 15 }, { l: 16, s: 1.5, d: 3, dur: 19 },
    { l: 24, s: 2, d: 7, dur: 22 },  { l: 34, s: 1, d: 1, dur: 17 },
    { l: 42, s: 2.5, d: 5, dur: 24 },{ l: 52, s: 1.5, d: 9, dur: 20 },
    { l: 61, s: 2, d: 2, dur: 18 },  { l: 69, s: 1, d: 6, dur: 23 },
    { l: 77, s: 2.5, d: 4, dur: 16 },{ l: 85, s: 1.5, d: 8, dur: 21 },
    { l: 92, s: 2, d: 11, dur: 25 }, { l: 12, s: 1, d: 13, dur: 26 },
    { l: 47, s: 1.5, d: 10, dur: 19 },{ l: 73, s: 2, d: 12, dur: 22 },
    { l: 30, s: 1, d: 14, dur: 24 }, { l: 88, s: 1.5, d: 2, dur: 20 },
  ];
  const dots = particles
    .map((p) => `<span class="hero__particle" style="left:${p.l}%; width:${p.s}px; height:${p.s}px; animation-delay:${p.d}s; animation-duration:${p.dur}s;"></span>`)
    .join("");

  // Spider-web: 8 radial spokes + 4 concentric octagon rings around (300,300).
  const ring = (pts) => `<polygon points="${pts}"></polygon>`;
  const rings = [
    ring("380,300 356.57,356.57 300,380 243.43,356.57 220,300 243.43,243.43 300,220 356.57,243.43"),
    ring("450,300 406.07,406.07 300,450 193.93,406.07 150,300 193.93,193.93 300,150 406.07,193.93"),
    ring("530,300 462.63,462.63 300,530 137.37,462.63 70,300 137.37,137.37 300,70 462.63,137.37"),
    ring("590,300 505.06,505.06 300,590 94.94,505.06 10,300 94.94,94.94 300,10 505.06,94.94"),
  ].join("");
  const outer = [
    [590, 300], [505.06, 505.06], [300, 590], [94.94, 505.06],
    [10, 300], [94.94, 94.94], [300, 10], [505.06, 94.94],
  ];
  const spokes = outer.map(([x, y]) => `<line x1="300" y1="300" x2="${x}" y2="${y}"></line>`).join("");
  const nodes = [[450, 300], [300, 450], [150, 300], [300, 150], [462.63, 462.63], [137.37, 137.37]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"></circle>`).join("");

  return `
    <div class="hero__atmosphere" aria-hidden="true">
      <span class="hero__glow hero__glow--blue"></span>
      <span class="hero__glow hero__glow--red"></span>
      <span class="hero__cardlight"></span>
      <svg class="hero__web" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" fill="none">
        ${spokes}${rings}${nodes}
      </svg>
      <div class="hero__particles">${dots}</div>
    </div>
  `;
}

