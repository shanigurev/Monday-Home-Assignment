const POPUP_MORE_MENU_HTML = `
  <menu class="popup-more-menu" aria-label="More actions" hidden>
    <li>
      <button class="popup-more-menu__item" type="button">
        <span class="popup-more-menu__icon" aria-hidden="true">
          <img src="assets/popup-more-icon-minimize.png" alt="" width="20" height="20" draggable="false">
        </span>
        <span class="popup-more-menu__label">Minimize</span>
      </button>
    </li>
    <li>
      <button class="popup-more-menu__item" type="button">
        <span class="popup-more-menu__icon" aria-hidden="true">
          <img src="assets/popup-more-icon-open-chat.png" alt="" width="20" height="20" draggable="false">
        </span>
        <span class="popup-more-menu__label">Open in chat</span>
      </button>
    </li>
    <li>
      <button class="popup-more-menu__item" type="button">
        <span class="popup-more-menu__icon" aria-hidden="true">
          <img src="assets/popup-more-icon-thumbs-down.png" alt="" width="20" height="20" draggable="false">
        </span>
        <span class="popup-more-menu__label">Thumbs down</span>
      </button>
    </li>
    <li>
      <button class="popup-more-menu__item" type="button">
        <span class="popup-more-menu__icon" aria-hidden="true">
          <img src="assets/popup-more-icon-discard.png" alt="" width="20" height="20" draggable="false">
        </span>
        <span class="popup-more-menu__label">Discard</span>
      </button>
    </li>
  </menu>
`;

function closePopupMoreMenu(wrap) {
  const menu = wrap.querySelector('.popup-more-menu');
  const trigger = wrap.querySelector('.popup-more-trigger');

  if (menu) {
    menu.hidden = true;
  }

  wrap.classList.remove('popup-more-wrap--open');
  trigger?.setAttribute('aria-expanded', 'false');
}

function closeAllPopupMoreMenus(exceptWrap = null) {
  document.querySelectorAll('.popup-more-wrap').forEach((wrap) => {
    if (wrap !== exceptWrap) {
      closePopupMoreMenu(wrap);
    }
  });
}

function togglePopupMoreMenu(wrap) {
  const menu = wrap.querySelector('.popup-more-menu');
  const trigger = wrap.querySelector('.popup-more-trigger');

  if (!menu || !trigger) return;

  const willOpen = menu.hidden;

  closeAllPopupMoreMenus(wrap);

  if (willOpen) {
    menu.hidden = false;
    wrap.classList.add('popup-more-wrap--open');
    trigger.setAttribute('aria-expanded', 'true');
    return;
  }

  closePopupMoreMenu(wrap);
}

function mountPopupMoreMenu(wrap) {
  const existingMenu = wrap.querySelector('.popup-more-menu');
  const wasOpen = existingMenu && !existingMenu.hidden;

  if (existingMenu) {
    existingMenu.remove();
  }

  wrap.insertAdjacentHTML('beforeend', POPUP_MORE_MENU_HTML);

  if (wasOpen) {
    const menu = wrap.querySelector('.popup-more-menu');
    const trigger = wrap.querySelector('.popup-more-trigger');
    menu.hidden = false;
    wrap.classList.add('popup-more-wrap--open');
    trigger?.setAttribute('aria-expanded', 'true');
  }
}

function initPopupMoreMenus() {
  document.querySelectorAll('.popup-more-wrap').forEach((wrap) => {
    mountPopupMoreMenu(wrap);

    const trigger = wrap.querySelector('.popup-more-trigger');
    const menu = wrap.querySelector('.popup-more-menu');

    if (!trigger || !menu || trigger.dataset.popupMoreBound === 'true') return;

    trigger.dataset.popupMoreBound = 'true';

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      togglePopupMoreMenu(wrap);
    });

    menu.addEventListener('click', (event) => {
      event.stopPropagation();
    });
  });
}

document.addEventListener('click', (event) => {
  if (event.target.closest('.popup-more-wrap')) return;
  closeAllPopupMoreMenus();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAllPopupMoreMenus();
  }
});

initPopupMoreMenus();

window.closeAllPopupMoreMenus = closeAllPopupMoreMenus;
