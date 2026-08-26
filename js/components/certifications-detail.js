/**
 * CERTIFICATIONS DETAIL VIEW COMPONENT
 * Renders a high-tech cinematic certificate verification dashboard.
 */
function renderCertificationsDetail(mountEl, certId) {
  const { certifications } = window.store.getState();
  if (!mountEl) return;

  const cert = certifications.find(c => c.id === certId);
  if (!cert) {
    mountEl.innerHTML = `<div class="container"><p class="term-error">Certificate not found: '${certId}'</p></div>`;
    return;
  }

  mountEl.innerHTML = `
    <div class="container" style="padding-block: var(--space-7) var(--space-8);">
      <a href="#/certifications" class="btn btn--secondary btn--sm" style="margin-bottom: var(--space-4); border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03); color: #fff;">&larr; BACK TO HOME</a>

      <header class="section-head" style="margin-bottom: var(--space-5);">
        <span class="section-head__eyebrow">${cert.issuer.toUpperCase()}</span>
        <h2 class="section-head__title">${cert.title}</h2>
      </header>

      <div class="cert-detail-layout" style="display: grid; grid-template-columns: 1.2fr 1fr; gap: var(--space-6); margin-top: var(--space-5); align-items: start;">
        <!-- Left: Certificate Document Frame -->
        <div class="cert-document-frame" style="background: linear-gradient(135deg, #0d0d10 0%, #050507 100%); border: 2px solid #E62429; border-radius: var(--radius-card); padding: var(--space-5); position: relative; box-shadow: 0 20px 50px rgba(0,0,0,0.85); overflow: hidden; min-height: 280px;">
          <div class="cert-corner tl" style="position: absolute; top: 12px; left: 12px; border-top: 3px solid #E62429; border-left: 3px solid #E62429; width: 24px; height: 24px;"></div>
          <div class="cert-corner tr" style="position: absolute; top: 12px; right: 12px; border-top: 3px solid #E62429; border-right: 3px solid #E62429; width: 24px; height: 24px;"></div>
          <div class="cert-corner bl" style="position: absolute; bottom: 12px; left: 12px; border-bottom: 3px solid #E62429; border-left: 3px solid #E62429; width: 24px; height: 24px;"></div>
          <div class="cert-corner br" style="position: absolute; bottom: 12px; right: 12px; border-bottom: 3px solid #E62429; border-right: 3px solid #E62429; width: 24px; height: 24px;"></div>

          ${(cert.imageUrl || cert.image) ? `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%;">
              <img src="${cert.imageUrl || cert.image}" alt="${cert.title}" style="max-width: 100%; max-height: 440px; border-radius: var(--radius-sm); object-fit: contain; box-shadow: 0 8px 24px rgba(0,0,0,0.6);" onerror="this.style.display='none'"/>
            </div>
          ` : `
            <div class="cert-frame-inner" style="height: 100%; border: 1px solid rgba(0, 102, 255, 0.2); border-radius: var(--radius-md); padding: var(--space-4); display: flex; flex-direction: column; justify-content: space-between; align-items: center; position: relative;">
              <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-family: var(--font-sans); font-size: 0.55rem; color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em;">VERIFIED SECURE CREDENTIAL</span>
                <span style="font-family: var(--font-sans); font-size: 0.55rem; color: #0066FF; font-weight: 700; border: 1px solid rgba(0, 102, 255, 0.4); padding: 2px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.05em;">VERIFIED</span>
              </div>
              
              <div style="text-align: center; margin-block: var(--space-3);">
                <span style="font-family: var(--font-sans); font-size: var(--fs-xs); color: #E62429; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;">Certificate of Completion</span>
                <h3 style="font-family: var(--font-sans); font-size: var(--fs-lg); font-weight: 700; color: #fff; margin-block: var(--space-2); line-height: 1.3;">${cert.title}</h3>
                <p style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-muted); max-width: 420px; margin-inline: auto;">
                  This document verifies that <strong>ARYAN MISHRA</strong> has successfully completed all course curricula and passed authentication modules hosted by <strong>${cert.issuer}</strong>.
                </p>
              </div>

              <div style="width: 100%; display: flex; justify-content: space-between; align-items: flex-end; font-family: var(--font-sans); font-size: 0.55rem; color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em;">
                <div style="text-align: left;">
                  <span>ISSUED BY:</span><br/>
                  <strong style="color: var(--color-text-muted); font-size: 0.6rem;">${cert.issuer.toUpperCase()}</strong>
                </div>
                <div style="text-align: right;">
                  <span>VERIFICATION KEY:</span><br/>
                  <strong style="color: #0066FF; font-size: 0.6rem;">${cert.credentialId}</strong>
                </div>
              </div>
              
              <div style="font-family: var(--font-sans); font-size: 6rem; font-weight: 700; color: rgba(255, 255, 255, 0.007); position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); pointer-events: none; user-select: none;">APPROVED</div>
            </div>
          `}
        </div>

        <!-- Right: Verification Details & Copy ID Panel -->
        <div class="cert-verification-details" style="background: var(--color-surface); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); padding: var(--space-5); display: flex; flex-direction: column; gap: var(--space-4);">
          <div>
            <h4 style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: var(--space-1);">Credential ID</h4>
            <div style="display: flex; align-items: center; gap: var(--space-2); background: rgba(0,0,0,0.2); padding: var(--space-2) var(--space-3); border-radius: var(--radius-sm); border: 1px solid var(--color-hairline-soft); position: relative;">
              <span id="cert-cred-id" style="font-family: var(--font-mono); font-size: var(--fs-sm); color: #0066FF; font-weight: 600;">${cert.credentialId}</span>
              <button type="button" class="btn btn--secondary btn--sm" id="copy-cert-id-btn" style="padding: 2px 8px; font-size: var(--fs-2xs); margin-left: auto; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03); color: #fff;">
                COPY
              </button>
              <span id="cert-copy-tooltip" style="position: absolute; top: -30px; right: 10px; background: #E62429; color: #fff; font-family: var(--font-sans); font-size: 0.6rem; font-weight: 700; padding: 2px 6px; border-radius: 2px; opacity: 0; pointer-events: none; transition: opacity 0.2s ease-out;">Copied!</span>
            </div>
          </div>

          <div>
            <h4 style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: var(--space-1);">Issue Date &amp; Authority</h4>
            <p style="font-family: var(--font-sans); font-size: var(--fs-sm); color: var(--color-text); font-weight: 600; text-align: left;">
              ${cert.issuer} &mdash; Issued in ${cert.date}
            </p>
          </div>

          <div>
            <h4 style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: var(--space-2);">Validated Competencies</h4>
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-1);">
              ${cert.competencies && cert.competencies.length ? cert.competencies.map(comp => `
                <span class="cert-comp-badge" style="font-family: var(--font-sans); font-size: var(--fs-2xs); background: rgba(0, 102, 255, 0.08); border: 1px solid rgba(0, 102, 255, 0.15); color: #0066FF; padding: 3px 8px; border-radius: var(--radius-sm); font-weight: 600;">
                  ${comp}
                </span>
              `).join('') : '<span style="font-family: var(--font-sans); font-size: var(--fs-xs); color: var(--color-text-muted);">No competencies registered.</span>'}
            </div>
          </div>

          ${(cert.verifyUrl || cert.verificationUrl) ? `
          <div>
            <h4 style="font-family: var(--font-sans); font-size: var(--fs-2xs); color: var(--color-text-faint); font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: var(--space-2);">Online Verification</h4>
            <a href="${cert.verifyUrl || cert.verificationUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm" style="width: 100%; justify-content: center;">
              VERIFY CREDENTIAL ONLINE
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle; margin-left: 6px;">
                <path d="M7 17L17 7M17 7H8M17 7v9"/>
              </svg>
            </a>
          </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;

  // Bind credential copy handler
  const copyBtn = mountEl.querySelector("#copy-cert-id-btn");
  const copyTooltip = mountEl.querySelector("#cert-copy-tooltip");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(cert.credentialId).then(() => {
        if (copyTooltip) {
          copyTooltip.style.opacity = "1";
          setTimeout(() => {
            copyTooltip.style.opacity = "0";
          }, 2000);
        }
      }).catch(err => {
        console.error("Copy failed: ", err);
      });
    });
  }
}
