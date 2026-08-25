/**
 * CONTACT PAGE VIEW COMPONENT
 * Renders a centered glassmorphic cinematic contact form.
 */
function renderContactPage(mountEl) {
  const { contact } = window.store.getState();
  if (!mountEl) return;

  // One-time styles for the social links (guarded so re-renders don't stack).
  if (!document.getElementById("contact-socials-styles")) {
    const st = document.createElement("style");
    st.id = "contact-socials-styles";
    st.textContent =
      ".contact__socials{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px;}" +
      ".contact__social-link{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;" +
      "border:1px solid rgba(255,255,255,0.12);border-radius:8px;color:var(--color-text-muted);" +
      "font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.05em;text-transform:uppercase;" +
      "text-decoration:none;transition:color .2s,border-color .2s,transform .2s,background .2s;}" +
      ".contact__social-link:hover{color:#fff;border-color:var(--color-blue-bright,#4f93d6);" +
      "background:rgba(79,147,214,0.08);transform:translateY(-2px);}" +
      ".contact__social-link svg{flex-shrink:0;}";
    document.head.appendChild(st);
  }

  const escAttr = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const socials = contact.socials || {};
  const socialDefs = [
    { key: "github", label: "GitHub", svg: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48A10.01 10.01 0 0 0 22 12c0-5.52-4.48-10-10-10z"/></svg>' },
    { key: "linkedin", label: "LinkedIn", svg: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V24h-4V8zm7.5 0h3.83v2.19h.05c.53-1 1.84-2.19 3.79-2.19 4.06 0 4.81 2.67 4.81 6.14V24h-4v-7.09c0-1.69-.03-3.87-2.36-3.87-2.36 0-2.72 1.84-2.72 3.74V24h-4V8z"/></svg>' },
    { key: "instagram", label: "Instagram", svg: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>' }
  ];
  const socialsHtml = socialDefs
    .filter((s) => socials[s.key] && String(socials[s.key]).trim())
    .map((s) =>
      `<a class="contact__social-link" href="${escAttr(socials[s.key])}" target="_blank" rel="noopener noreferrer" aria-label="${s.label}">${s.svg}<span>${s.label}</span></a>`
    )
    .join("");

  const subText =
    contact.sub ||
    "Let's talk about machine learning, computer vision pipelines, or database architectures. Feel free to copy my email or drop a message.";

  mountEl.innerHTML = `
    <div class="section-shell">
      <header class="section-head" data-index="06">
        <h2 class="section-head__title">Contact</h2>
      </header>

      <div class="contact__grid" data-reveal>
        <div class="contact__info">
          <h3 class="contact__headline" id="contact-heading">${contact.heading}</h3>
          <p class="contact__sub">${subText}</p>

          <div class="contact__email-wrapper">
            <span class="contact__email-address" id="contact-email">${contact.email}</span>
            <button class="contact__copy-btn" id="contact-copy-btn" aria-label="Copy email to clipboard">
              <span class="contact__copy-btn-text">COPY</span>
              <svg class="contact__copy-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
            <span class="contact__copy-tooltip" id="contact-copy-tooltip">Copied!</span>
          </div>

          ${socialsHtml ? `<div class="contact__socials" aria-label="Social links">${socialsHtml}</div>` : ""}
        </div>

        <div class="contact__form-wrap card">
          <form class="contact__form" id="contact-form" novalidate>
            <div class="contact__form-group">
              <label for="contact-name" class="contact__label">NAME</label>
              <input type="text" id="contact-name" class="contact__input" placeholder="Your Name" required autocomplete="name" />
            </div>
            <div class="contact__form-group">
              <label for="contact-email-input" class="contact__label">EMAIL</label>
              <input type="email" id="contact-email-input" class="contact__input" placeholder="your@email.com" required autocomplete="email" />
            </div>
            <div class="contact__form-group">
              <label for="contact-message" class="contact__label">MESSAGE</label>
              <textarea id="contact-message" class="contact__input contact__input--textarea" placeholder="Describe your project, data challenges, or opportunities..." required></textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width: 100%;">
              SEND MESSAGE
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align: middle;">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
            <div class="contact__form-status" id="contact-form-status"></div>
          </form>
        </div>
      </div>
    </div>
  `;

  // Bind email copy actions
  const copyBtn = mountEl.querySelector("#contact-copy-btn");
  const copyTooltip = mountEl.querySelector("#contact-copy-tooltip");
  if (copyBtn) {
    copyBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(contact.email).then(() => {
        if (copyTooltip) {
          copyTooltip.classList.add("is-visible");
          setTimeout(() => {
            copyTooltip.classList.remove("is-visible");
          }, 2000);
        }
      }).catch(err => {
        console.error("Clipboard copy failed: ", err);
      });
    });
  }

  // Bind contact submission intercept logins
  const contactForm = mountEl.querySelector("#contact-form");
  const formStatus = mountEl.querySelector("#contact-form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const name = mountEl.querySelector("#contact-name").value.trim();
      const email = mountEl.querySelector("#contact-email-input").value.trim();
      const message = mountEl.querySelector("#contact-message").value.trim();

      // Secret navigation to the Admin Panel. Like the terminal `admin`
      // command, this ONLY opens the panel — it grants no access. The panel's
      // login gate then validates the Owner Access Key (server-side in cloud
      // mode). No session is established here.
      if (name === "admin" && email === "admin@aryanmishra.dev" && message === "open-sesame-2026") {
        contactForm.reset();

        if (formStatus) {
          formStatus.textContent = "Opening owner access gate...";
          formStatus.className = "contact__form-status success";
          formStatus.style.display = "block";
          setTimeout(() => {
            formStatus.style.display = "none";
          }, 1500);
        }

        if (window.openAdminPanel) {
          window.openAdminPanel();
        }
        return;
      }

      if (!formStatus) return;

      if (!name || !email || !message) {
        formStatus.textContent = "Please fill in all fields.";
        formStatus.className = "contact__form-status error";
        return;
      }

      if (!validateEmail(email)) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.className = "contact__form-status error";
        return;
      }

      formStatus.textContent = "Sending message...";
      formStatus.className = "contact__form-status";
      formStatus.style.display = "block";

      setTimeout(() => {
        formStatus.textContent = "Message sent successfully! Thank you.";
        formStatus.className = "contact__form-status success";
        contactForm.reset();
        
        setTimeout(() => {
          formStatus.style.display = "none";
        }, 5000);
      }, 1200);
    });
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}
