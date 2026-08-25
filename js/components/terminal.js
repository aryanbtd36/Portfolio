/**
 * DEVELOPER TERMINAL (CLI) COMPONENT
 * Discreet Easter egg floating action button (FAB) in the bottom-right.
 * Opens a compact console panel to run system commands and admin logins.
 */
function renderTerminal(mountEl) {
  if (!mountEl) return;

  mountEl.innerHTML = `
    <!-- Easter Egg FAB Trigger -->
    <button class="terminal-fab" id="terminal-fab" aria-label="Open CLI Terminal" aria-expanded="false" aria-controls="terminal-drawer">
      &gt;_
    </button>

    <!-- Expanded Popup Console Drawer -->
    <div class="terminal-drawer" id="terminal-drawer">
      <div class="terminal-header" id="terminal-header">
        <div class="terminal-header__left">
          <span class="terminal-header__dot red"></span>
          <span class="terminal-header__dot yellow"></span>
          <span class="terminal-header__dot green"></span>
          <span class="terminal-header__title">guest@aryanmishra: ~</span>
        </div>
        <div class="terminal-header__right">
          <button class="terminal-close-btn" id="terminal-close-btn" aria-label="Close terminal">&times;</button>
        </div>
      </div>
      
      <div class="terminal-body" id="terminal-body">
        <div class="terminal-history" id="terminal-history"></div>
        <div class="terminal-input-line">
          <span class="terminal-prompt" id="terminal-prompt-label">guest@aryanmishra:~$</span>
          <input type="text" class="terminal-input" id="terminal-input" autocomplete="off" spellcheck="false" aria-label="Terminal CLI input" />
        </div>
      </div>
    </div>
  `;

  const drawer = mountEl.querySelector("#terminal-drawer");
  const fab = mountEl.querySelector("#terminal-fab");
  const closeBtn = mountEl.querySelector("#terminal-close-btn");
  const body = mountEl.querySelector("#terminal-body");
  const history = mountEl.querySelector("#terminal-history");
  const input = mountEl.querySelector("#terminal-input");
  const promptLabel = mountEl.querySelector("#terminal-prompt-label");

  const commands = {
    help: () => [
      'Available commands:',
      '  <span class="term-highlight">projects</span>    - View featured engineering/ML projects',
      '  <span class="term-highlight">skills</span>      - View technical skills & stack expertise',
      '  <span class="term-highlight">leadership</span>  - View leadership timeline & community impact',
      '  <span class="term-highlight">clear</span>       - Clear the terminal console',
      '  <span class="term-highlight">help</span>        - Display this menu'
    ],
    projects: () => {
      const { projects } = window.store.getState();
      const lines = ['<span class="term-title">FEATURED PROJECTS:</span>'];
      projects.forEach(p => {
        lines.push(`• <span class="term-accent">${p.title}</span>`);
        lines.push(`  <span class="term-muted">${p.description}</span>`);
        lines.push(`  <span class="term-label">Stack:</span> ${p.tags.join(', ')}`);
        lines.push('');
      });
      return lines;
    },
    skills: () => {
      const { skills } = window.store.getState();
      const lines = ['<span class="term-title">TECHNICAL EXPERTISE MATRIX:</span>'];
      Object.keys(skills).forEach(cat => {
        lines.push(`  <span class="term-accent">${cat}:</span>`);
        lines.push(`    ${skills[cat].join(', ')}`);
        lines.push('');
      });
      return lines;
    },
    leadership: () => {
      const { leadership } = window.store.getState();
      const lines = ['<span class="term-title">LEADERSHIP & EXPERIENCE:</span>'];
      leadership.forEach(item => {
        lines.push(`• <span class="term-accent">${item.role}</span> — ${item.organization}`);
        lines.push(`  <span class="term-label">Duration:</span> ${item.duration}`);
        lines.push(`  <span class="term-muted">${item.description}</span>`);
        lines.push('');
      });
      return lines;
    }
  };

  const openDrawer = () => {
    drawer.classList.add("is-open");
    fab.setAttribute("aria-expanded", "true");
    fab.style.transform = "scale(0) rotate(90deg)"; // Hide FAB on open visually
    fab.style.pointerEvents = "none";
    setTimeout(() => input.focus(), 150);
  };

  const closeDrawer = () => {
    drawer.classList.remove("is-open");
    fab.setAttribute("aria-expanded", "false");
    fab.style.transform = "scale(1) rotate(0deg)"; // Show FAB on close
    fab.style.pointerEvents = "auto";
  };

  fab.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", closeDrawer);

  // Close on outside clicks
  document.addEventListener("click", (e) => {
    if (drawer.classList.contains("is-open") && !drawer.contains(e.target) && e.target !== fab) {
      closeDrawer();
    }
  });

  // Clicking in body focuses the prompt input
  body.addEventListener("click", () => {
    input.focus();
  });

  // Render welcome banner
  history.innerHTML = `
    <div class="term-line">Welcome to Aryan's Interactive Terminal Shell (v1.0.0)</div>
    <div class="term-line">Type <span class="term-highlight">help</span> to list available commands.</div>
    <div class="term-line">------------------------------------------------------</div>
  `;

  // CLI execution handler
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const val = input.value.trim();
      input.value = "";
      if (!val) return;

      // Log normal command text in console
      const cmdLine = document.createElement("div");
      cmdLine.className = "term-line";
      cmdLine.innerHTML = `<span class="terminal-prompt">guest@aryanmishra:~$</span> <span class="term-entered-cmd">${escapeHtml(val)}</span>`;
      history.appendChild(cmdLine);

      const cmdParts = val.split(" ");
      const cmd = cmdParts[0].toLowerCase();

      // Secret navigation to the Admin Panel. This command ONLY *reaches* the
      // panel — it grants no access on its own. The panel presents the owner
      // login gate, which validates the Access Key server-side (cloud mode) or
      // the local preview key (offline). No session is established here.
      if (cmd === "admin") {
        const routeEl = document.createElement("div");
        routeEl.className = "term-line";
        routeEl.innerHTML = `<span style="color: #27c93f; font-weight: 700;">[SYSTEM] Opening owner access gate…</span>`;
        history.appendChild(routeEl);
        body.scrollTop = body.scrollHeight;
        setTimeout(() => {
          closeDrawer();
          if (window.openAdminPanel) window.openAdminPanel();
        }, 500);
        return;
      }

      if (cmd === "clear") {
        history.innerHTML = "";
      } else if (commands[cmd]) {
        const output = commands[cmd]();
        output.forEach(line => {
          const lEl = document.createElement("div");
          lEl.className = "term-line";
          lEl.innerHTML = line;
          history.appendChild(lEl);
        });
      } else {
        const errEl = document.createElement("div");
        errEl.className = "term-line term-error";
        errEl.textContent = `Command not found: '${cmd}'. Type 'help' for available commands.`;
        history.appendChild(errEl);
      }

      // Auto scroll container
      body.scrollTop = body.scrollHeight;
    }
  });

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
