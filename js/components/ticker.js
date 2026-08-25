/**
 * TICKER COMPONENT
 * Builds the scrolling stack banner. The item list is rendered TWICE in a
 * row inside a single flex track; css/ticker.css then animates that whole
 * track by translateX(-50%), which loops seamlessly because the second
 * copy lines up exactly where the first began. If you add/remove items in
 * SITE_CONFIG.ticker.items, this stays seamless automatically — no need to
 * touch the CSS.
 */
function renderTicker(mountEl) {
  const { ticker } = window.SITE_CONFIG;

  const itemsMarkup = ticker.items
    .map(
      (item) =>
        `<span class="ticker__item">${item}<span class="ticker__sep">${ticker.separator}</span></span>`
    )
    .join("");

  mountEl.innerHTML = `
    <div class="ticker">
      <div class="ticker__track">
        ${itemsMarkup}
        ${itemsMarkup}
      </div>
    </div>
  `;
}
