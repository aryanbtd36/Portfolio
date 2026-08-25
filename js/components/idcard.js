/**
 * ID CARD COMPONENT
 * Renders a physical badge-holder: a brushed-metal frame wrapping the actual printed card
 * inside it (front: blue VIT band -> photo -> name/reg no -> red status strip;
 * back: custom barcodes, QR code, and interactive developer quick handles).
 *
 * Click-to-Flip: Toggles the `.is-flipped` class.
 * Mouse-tracked tilt: reads cursor position relative to the frame and
 * maps it to --tilt-x/--tilt-y custom properties.
 */
function renderIdCard(mountEl) {
  const { idCard } = window.store.getState();

  // Build the back-of-card quick handles from editable socials so nothing
  // is hardcoded. Falls back gracefully when a link is not set.
  const socials = (idCard && idCard.socials) || {};
  const stripUrl = (u) =>
    (u || "").replace(/^https?:\/\//, "").replace(/^mailto:/, "").replace(/\/$/, "");
  const handleDefs = [
    { key: "github", icon: "GH", href: socials.github, text: stripUrl(socials.github) },
    { key: "linkedin", icon: "IN", href: socials.linkedin, text: stripUrl(socials.linkedin) },
    {
      key: "email",
      icon: "EM",
      href: socials.email ? `mailto:${socials.email}` : "",
      text: socials.email || "",
    },
  ].filter((h) => h.href);

  const handlesHtml = handleDefs.length
    ? handleDefs
        .map(
          (h) => `
              <a href="${h.href}" ${h.key === "email" ? "" : 'target="_blank" rel="noopener noreferrer"'} class="idcard__handle-link" onclick="event.stopPropagation();">
                <span class="idcard__handle-icon">${h.icon}</span>
                <span class="idcard__handle-text">${h.text}</span>
              </a>`
        )
        .join("")
    : `<span class="idcard__handle-text" style="opacity:0.5;">No links configured</span>`;

  mountEl.innerHTML = `
    <div class="idcard-scene">
      <div class="idcard__lanyard" aria-hidden="true">
        <img src="assets/icons/clip.svg" alt="" class="idcard__clip" />
      </div>

      <div class="idcard-frame" id="idcard" tabindex="0" role="button" aria-label="${idCard.name}, Registration: ${idCard.regNo}, Status: ${idCard.status}. Click or press Enter to flip.">
        <div class="idcard-frame__hole" aria-hidden="true"></div>

        <!-- Front of the Card -->
        <div class="idcard idcard--front">
          <div class="idcard__band">
            <img src="assets/images/vit-seal.png" alt="VIT institute seal" class="idcard__seal" />
            <div class="idcard__institute">
              <div class="idcard__institute-name">${idCard.institute}<sup>&reg;</sup></div>
              <div class="idcard__institute-sub">${idCard.instituteSub}</div>
              <div class="idcard__url">${idCard.url}</div>
            </div>
          </div>

          <div class="idcard__photo-wrap">
            <img src="${idCard.photo}" alt="Portrait of ${idCard.name}" class="idcard__photo" />
          </div>

          <div class="idcard__body">
            <div class="idcard__name">${idCard.name}</div>
            <div class="idcard__regno">${idCard.regNo}</div>
          </div>

          <div class="idcard__status">${idCard.status}</div>
        </div>

        <!-- Back of the Card -->
        <div class="idcard idcard--back">
          <div class="idcard__band idcard__band--back">
            <div class="idcard__institute">
              <div class="idcard__institute-name">${idCard.institute}<sup>&reg;</sup></div>
              <div class="idcard__institute-sub">SYSTEM ACCESS BACKSTAGE</div>
              <div class="idcard__url">${idCard.url}</div>
            </div>
          </div>

          <div class="idcard__back-content">
            <!-- QR Code -->
            <div class="idcard__qr-wrap">
              <svg class="idcard__qr" viewBox="0 0 100 100" aria-hidden="true">
                <rect x="0" y="0" width="100" height="100" fill="none" />
                <path d="M5,5 h20 v20 h-20 z M10,10 h10 v10 h-10 z" fill="var(--color-blue-deep)" />
                <path d="M75,5 h20 v20 h-20 z M80,10 h10 v10 h-10 z" fill="var(--color-blue-deep)" />
                <path d="M5,75 h20 v20 h-20 z M10,80 h10 v10 h-10 z" fill="var(--color-blue-deep)" />
                <path d="M35,5 h5 v10 h-5 z M45,10 h10 v5 h-10 z M60,5 h10 v5 h-10 z M35,20 h5 v5 h-5 z M45,20 h5 v10 h-5 z M55,20 h5 v5 h-5 z M65,15 h5 v10 h-5 z M5,35 h10 v5 h-10 z M20,35 h5 v5 h-5 z M30,35 h5 v10 h-5 z M40,35 h15 v5 h-15 z M60,35 h5 v5 h-5 z M70,30 h10 v5 h-10 z M85,35 h10 v5 h-10 z M5,45 h5 v10 h-5 z M15,45 h10 v5 h-10 z M35,50 h10 v5 h-10 z M50,45 h5 v10 h-5 z M60,45 h15 v5 h-15 z M80,45 h5 v5 h-5 z M90,45 h5 v15 h-5 z M5,60 h5 v10 h-5 z M15,55 h5 v5 h-5 z M25,60 h10 v5 h-10 z M40,60 h5 v10 h-5 z M50,60 h10 v5 h-10 z M65,60 h10 v15 h-10 z M80,55 h10 v5 h-10 z M35,70 h15 v5 h-15 z M55,70 h5 v15 h-5 z M80,70 h15 v5 h-15 z M30,80 h5 v5 h-5 z M40,80 h10 v5 h-10 z M70,80 h5 v15 h-5 z M80,80 h5 v5 h-5 z M90,80 h5 v5 h-5 z M30,90 h10 v5 h-10 z M45,90 h5 v5 h-5 z M60,90 h5 v5 h-5 z M80,90 h15 v5 h-15 z" fill="var(--color-blue)" />
              </svg>
              <div class="idcard__qr-label">SCAN ME</div>
            </div>

            <!-- Quick Handles / Links (editable via Admin → ID Card socials) -->
            <div class="idcard__handles">
              ${handlesHtml}
            </div>

            <!-- Barcode -->
            <div class="idcard__barcode-wrap">
              <div class="idcard__barcode">
                <svg viewBox="0 0 160 30" width="100%" height="100%">
                  <g fill="#1a1d26">
                    <rect x="0" width="3" height="30"/>
                    <rect x="5" width="1" height="30"/>
                    <rect x="8" width="4" height="30"/>
                    <rect x="15" width="2" height="30"/>
                    <rect x="19" width="1" height="30"/>
                    <rect x="22" width="5" height="30"/>
                    <rect x="29" width="2" height="30"/>
                    <rect x="34" width="3" height="30"/>
                    <rect x="39" width="1" height="30"/>
                    <rect x="42" width="4" height="30"/>
                    <rect x="48" width="2" height="30"/>
                    <rect x="52" width="1" height="30"/>
                    <rect x="55" width="6" height="30"/>
                    <rect x="63" width="2" height="30"/>
                    <rect x="67" width="3" height="30"/>
                    <rect x="72" width="1" height="30"/>
                    <rect x="75" width="4" height="30"/>
                    <rect x="81" width="2" height="30"/>
                    <rect x="85" width="1" height="30"/>
                    <rect x="88" width="5" height="30"/>
                    <rect x="95" width="2" height="30"/>
                    <rect x="99" width="3" height="30"/>
                    <rect x="104" width="1" height="30"/>
                    <rect x="107" width="4" height="30"/>
                    <rect x="113" width="2" height="30"/>
                    <rect x="117" width="1" height="30"/>
                    <rect x="120" width="5" height="30"/>
                    <rect x="127" width="3" height="30"/>
                    <rect x="132" width="1" height="30"/>
                    <rect x="135" width="4" height="30"/>
                    <rect x="141" width="2" height="30"/>
                    <rect x="145" width="1" height="30"/>
                    <rect x="148" width="5" height="30"/>
                    <rect x="155" width="3" height="30"/>
                  </g>
                </svg>
              </div>
              <div class="idcard__barcode-label">SYS.AUTH: ${idCard.regNo}</div>
            </div>
          </div>

          <div class="idcard__status idcard__status--back">AUTHORIZED ACCESS ONLY</div>
        </div>
      </div>
    </div>
  `;

  const frameEl = mountEl.querySelector("#idcard");
  
  // Flip on click
  frameEl.addEventListener("click", () => {
    frameEl.classList.toggle("is-flipped");
  });

  // Accessibility toggle
  frameEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      frameEl.classList.toggle("is-flipped");
    }
  });

  initTilt(frameEl);
}

/**
 * Pointer-driven tilt, applied to the outer metal frame so the whole
 * badge (frame + inner cards) tilts as one rigid object.
 */
function initTilt(frameEl) {
  if (!frameEl) return;
  const MAX_TILT = 9; // degrees

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReducedMotion) return;

  const stage = frameEl.closest(".idcard-scene");

  const handleMove = (e) => {
    const rect = frameEl.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    const isFlipped = frameEl.classList.contains("is-flipped");
    
    // Invert the X tilt (horizontal tilt, controlled by --tilt-y) when flipped
    // to maintain realistic coordinate mapping on the back face.
    const multiplierY = isFlipped ? -1 : 1;

    frameEl.style.setProperty("--tilt-y", `${relX * MAX_TILT * multiplierY}deg`);
    frameEl.style.setProperty("--tilt-x", `${relY * -MAX_TILT}deg`);
    frameEl.classList.add("is-active");
  };

  const handleLeave = () => {
    frameEl.style.setProperty("--tilt-x", `0deg`);
    frameEl.style.setProperty("--tilt-y", `0deg`);
    frameEl.classList.remove("is-active");
  };

  stage.addEventListener("mousemove", handleMove);
  stage.addEventListener("mouseleave", handleLeave);
}
