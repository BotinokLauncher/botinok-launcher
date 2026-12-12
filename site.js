(() => {
  const contactState = document.getElementById("contact-state");
  const contacts = window.BOTINOK_CONTACTS || {};
  function externalLink(raw, label) {
    if (typeof raw !== "string" || !raw.trim()) return null;
    try {
      const url = new URL(raw, window.location.href);
      if (url.protocol !== "https:") return null;
      const link = document.createElement("a");
      link.href = url.href;
      link.textContent = label;
      link.rel = "noopener noreferrer";
      return link;
    } catch { return null; }
  }

  if (contactState) {
    const channelLink = externalLink(contacts.channelUrl, "Канал BOTINOK");
    const chatLink = externalLink(contacts.feedbackUrl, "чат и баг-репорты");
    if (channelLink || chatLink) {
      contactState.replaceChildren();
      if (channelLink) contactState.append("Новости: ", channelLink);
      if (channelLink && chatLink) contactState.append(" · ");
      if (chatLink) contactState.append("Ошибки и общение: ", chatLink);
      const securityLink = externalLink(contacts.securityUrl, "написать администрации приватно");
      contactState.append(document.createElement("br"), "Уязвимости: ");
      if (securityLink) contactState.append(securityLink);
      else contactState.append("сообщай администрации приватно");
    }
  }

  const securityContact = document.getElementById("security-contact-state");
  if (securityContact) {
    const securityLink = externalLink(contacts.securityUrl, "написать администрации BOTINOK приватно в Telegram");
    if (securityLink) {
      securityContact.replaceChildren("Для приватного сообщения об уязвимости используй эту ссылку: ", securityLink, ". Не отправляй детали в открытую группу.");
    } else if (typeof contacts.securityEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacts.securityEmail.trim())) {
      const link = document.createElement("a");
      link.href = `mailto:${contacts.securityEmail.trim()}`;
      link.textContent = contacts.securityEmail.trim();
      securityContact.replaceChildren("Для приватного сообщения об уязвимости напиши на ", link, ".");
    }
  }

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    const closeMenu = (restoreFocus = false) => {
      menuButton.setAttribute("aria-expanded", "false");
      nav.classList.remove("open");
      if (restoreFocus) menuButton.focus();
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (menuButton.getAttribute("aria-expanded") === "true" && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") closeMenu(true);
    });
  }

  const reportActions = document.querySelector(".report-actions");
  let status = null;
  if (reportActions) {
    status = document.createElement("p");
    status.className = "contact-state";
    status.id = "copy-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    reportActions.after(status);
  }

  async function copyTemplate(kind) {
    const source = document.getElementById(`${kind}-template`);
    if (!source || !status) return;
    const button = document.querySelector(`[data-copy-template="${kind}"]`);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      if (kind === "security") {
        status.textContent = `Шаблон сообщения о безопасности скопирован. ${(contacts.securityUrl || contacts.securityEmail) ? "Отправь его приватно по ссылке на странице." : "Не публикуй его в открытом чате: приватный адрес для уязвимостей ещё не настроен."}`;
      } else {
        status.textContent = `Шаблон баг-репорта скопирован. ${contacts.feedbackUrl ? "Отправь его в Telegram-чат BOTINOK." : "Канал для баг-репортов ещё не подключён."}`;
      }
    } catch {
      status.textContent = "Не удалось скопировать автоматически. Выдели шаблон в SECURITY.md и скопируй его вручную.";
    }
    if (button) button.focus();
  }

  document.querySelectorAll("[data-copy-template]").forEach((button) => {
    button.addEventListener("click", () => copyTemplate(button.dataset.copyTemplate));
  });

  const checksumButton = document.querySelector("[data-copy-checksum]");
  const checksum = document.getElementById("release-checksum");
  const checksumStatus = document.getElementById("checksum-status");
  checksumButton?.addEventListener("click", async () => {
    if (!checksum || !checksumStatus) return;
    try {
      await navigator.clipboard.writeText(checksum.textContent.trim());
      checksumStatus.textContent = "SHA-256 скопирован. Сверь его с результатом вычисления для скачанного ZIP.";
      checksumButton.focus();
    } catch {
      checksumStatus.textContent = "Автокопирование недоступно. Выдели строку SHA-256 и скопируй её вручную.";
    }
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".hero-copy, .hero-art, .section-heading, .platform-card, .install-steps li, .feature-card, .manifest-panel, .manifest-item, .faq-list details, .testing-layout > *, .release-card, .security-card, .security-callout"
    );
    if (revealTargets.length) {
      document.documentElement.classList.add("has-reveal");
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      revealTargets.forEach((element) => {
        element.classList.add("reveal-item");
        revealObserver.observe(element);
      });
    }
  }
})();
