const f2Flow = document.querySelector('#flow-2 .f2-flow');
const f2TrackPopup = document.querySelector('#flow-2 .f2-track-popup');
const f2Title = document.querySelector('#flow-2 .f2-track-popup__title');
const f2BackBtn = document.querySelector('#flow-2 .f2-track-popup__back');
const f2LoadingPanel = document.querySelector('#flow-2 .f2-track-popup__loading');
const f2ResultPanel = document.querySelector('#flow-2 .f2-track-popup__result');
const f2SlideImg = document.querySelector('#flow-2 .vh-flow__slide');
const f2SidebarSlide3 = document.querySelector('#flow-2 .f2-sidebar-slide-3');
const f2VhPanel = document.querySelector('#flow-2 .f2-vh-panel');
const f2CloseBtn = document.querySelector('#flow-2 .f2-track-popup__close');
const f2TrackChipWrap = document.querySelector('#flow-2 .vh-nav-chip-wrap--track');

const F2_TITLE_LIST = 'Track down element';
const F2_TITLE_LOADING = "'Global spread' tag";
const F2_LOADING_DURATION_MS = 3000;

let f2LoadingTimeout = null;

function hideF2TrackChipHint() {
  f2TrackChipWrap?.classList.remove('vh-nav-chip-wrap--hint');
}

function showF2TrackChipHint() {
  f2TrackChipWrap?.classList.add('vh-nav-chip-wrap--hint');
}

function clearF2LoadingTimeout() {
  if (f2LoadingTimeout !== null) {
    clearTimeout(f2LoadingTimeout);
    f2LoadingTimeout = null;
  }
}

function setF2NavExpanded(navGroup, expanded) {
  if (!navGroup) return;

  navGroup.classList.toggle('vh-nav-group--collapsed', !expanded);
  navGroup.dataset.vhNavExpanded = String(expanded);

  const toggle = navGroup.querySelector('.vh-nav-group__toggle');
  const condensed = navGroup.querySelector('.vh-nav-chip--condensed');

  if (toggle) {
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute(
      'aria-label',
      expanded ? 'Collapse suggested actions' : 'Expand suggested actions',
    );
  }

  if (condensed) {
    condensed.setAttribute('aria-expanded', String(expanded));
    condensed.setAttribute(
      'aria-label',
      expanded ? 'Collapse suggested actions' : 'Expand suggested actions',
    );
  }
}

function toggleF2NavGroup(toggleButton) {
  const navGroup = toggleButton.closest('.vh-nav-group');
  if (!navGroup) return;

  const expanded = navGroup.classList.contains('vh-nav-group--collapsed');
  setF2NavExpanded(navGroup, expanded);
}

function restoreF2Slide() {
  if (!f2SlideImg) return;

  const defaultSrc = f2SlideImg.dataset.f2SlideDefault;
  if (defaultSrc) {
    f2SlideImg.src = defaultSrc;
  }

  if (f2Flow) {
    f2Flow.classList.remove('f2-flow--result');
  }

  if (f2SidebarSlide3) {
    f2SidebarSlide3.hidden = true;
  }

  if (f2VhPanel) {
    const defaultSrc = f2VhPanel.dataset.f2VhPanelDefault;
    if (defaultSrc) {
      f2VhPanel.src = defaultSrc;
    }
  }
}

function showF2ResultSlide() {
  if (!f2SlideImg) return;

  const resultSrc = f2SlideImg.dataset.f2SlideResult;
  if (resultSrc) {
    f2SlideImg.src = resultSrc;
  }

  if (f2Flow) {
    f2Flow.classList.add('f2-flow--result');
  }

  if (f2SidebarSlide3) {
    f2SidebarSlide3.hidden = false;
  }

  if (f2VhPanel) {
    const resultSrc = f2VhPanel.dataset.f2VhPanelResult;
    if (resultSrc) {
      f2VhPanel.src = resultSrc;
    }
  }
}

function resetF2TrackPopupToList({ restoreSlide = true } = {}) {
  if (!f2TrackPopup) return;

  clearF2LoadingTimeout();
  if (restoreSlide) {
    restoreF2Slide();
  }

  f2TrackPopup.classList.remove('f2-track-popup--loading', 'f2-track-popup--result');
  f2TrackPopup.setAttribute('aria-label', F2_TITLE_LIST);

  if (f2Title) {
    f2Title.textContent = F2_TITLE_LIST;
  }

  if (f2BackBtn) {
    f2BackBtn.hidden = true;
  }

  if (f2LoadingPanel) {
    f2LoadingPanel.hidden = true;
  }

  if (f2ResultPanel) {
    f2ResultPanel.hidden = true;
  }
}

function closeF2TrackPopup() {
  if (!f2Flow || !f2TrackPopup) return;

  resetF2TrackPopupToList();

  const navGroup = f2Flow.querySelector('.vh-nav-group');
  setF2NavExpanded(navGroup, true);

  f2Flow.classList.remove('f2-flow--track-open');
  f2TrackPopup.hidden = true;
}

function openF2TrackPopup() {
  if (!f2Flow || !f2TrackPopup) return;

  hideF2TrackChipHint();
  resetF2TrackPopupToList();

  const navGroup = f2Flow.querySelector('.vh-nav-group');
  setF2NavExpanded(navGroup, false);

  f2Flow.classList.add('f2-flow--track-open');
  f2TrackPopup.hidden = false;
}

function activateF2TrackLoading() {
  if (!f2TrackPopup) return;

  clearF2LoadingTimeout();

  f2TrackPopup.classList.remove('f2-track-popup--result');
  f2TrackPopup.classList.add('f2-track-popup--loading');
  f2TrackPopup.setAttribute('aria-label', F2_TITLE_LOADING);

  if (f2Title) {
    f2Title.textContent = F2_TITLE_LOADING;
  }

  if (f2BackBtn) {
    f2BackBtn.hidden = false;
  }

  if (f2LoadingPanel) {
    f2LoadingPanel.hidden = false;
  }

  if (f2ResultPanel) {
    f2ResultPanel.hidden = true;
  }

  f2LoadingTimeout = setTimeout(finishF2TrackLoading, F2_LOADING_DURATION_MS);
}

function finishF2TrackLoading() {
  if (!f2TrackPopup) return;

  clearF2LoadingTimeout();

  f2TrackPopup.classList.remove('f2-track-popup--loading');
  f2TrackPopup.classList.add('f2-track-popup--result');
  f2TrackPopup.setAttribute('aria-label', F2_TITLE_LOADING);

  if (f2Title) {
    f2Title.textContent = F2_TITLE_LOADING;
  }

  if (f2LoadingPanel) {
    f2LoadingPanel.hidden = true;
  }

  if (f2ResultPanel) {
    f2ResultPanel.hidden = false;
  }

  showF2ResultSlide();
}

function handleF2ActionClick(event) {
  const action = event.currentTarget.dataset.f2Action;

  if (action === 'nav-toggle') {
    toggleF2NavGroup(event.currentTarget);
    return;
  }

  if (action === 'track') {
    openF2TrackPopup();
  }
}

function handleF2ItemClick(event) {
  const item = event.currentTarget.dataset.f2Item;

  if (item === 'global-spread') {
    activateF2TrackLoading();
  }
}

function handleF2BackClick() {
  const keepResultSlide = f2TrackPopup?.classList.contains('f2-track-popup--result');
  resetF2TrackPopupToList({ restoreSlide: !keepResultSlide });
}

if (f2BackBtn) {
  f2BackBtn.addEventListener('click', handleF2BackClick);
}

if (f2CloseBtn) {
  f2CloseBtn.addEventListener('click', closeF2TrackPopup);
}

if (f2Flow) {
  f2Flow.querySelectorAll('[data-f2-action]').forEach((button) => {
    button.addEventListener('click', handleF2ActionClick);
  });

  f2Flow.querySelectorAll('[data-f2-item]').forEach((button) => {
    button.addEventListener('click', handleF2ItemClick);
  });
}

function resetF2Flow() {
  closeF2TrackPopup();
  showF2TrackChipHint();
}

window.addEventListener('prototype-flow-change', (event) => {
  if (event.detail?.flowId === '2') {
    resetF2Flow();
  }
});
