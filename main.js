const popover = document.querySelector('.popover');
const input = document.querySelector('.popover__input');
const sendButton = document.querySelector('.popover__send');
const stopButton = document.querySelector('.popover__stop');
const refineButton = document.querySelector('.popover__refine');
const replaceButton = document.querySelector('.popover__replace');
const screen = document.querySelector('.screen');
const vhFlow = document.querySelector('.vh-flow');
const adaptPopup = document.querySelector('.vh-adapt-popup');
const adaptBtnWrap = document.querySelector('#flow-1 .vh-adapt-btn-wrap');
const adaptMenu = document.querySelector('#flow-1 .vh-adapt-menu');
const adaptMenuToggle = document.querySelector('#flow-1 [data-vh-action="adapt-menu-toggle"]');
const adaptContinueBtn = document.querySelector('.vh-adapt-popup__continue');
const adaptStopBtn = document.querySelector('.vh-adapt-popup__stop');
const adaptRefineBtns = document.querySelectorAll('.vh-adapt-popup__refine');
const adaptEditBtn = document.querySelector('.vh-adapt-popup__edit');
const adaptReplaceBtn = document.querySelector('.vh-adapt-popup__replace');
const adaptBackBtn = document.querySelector('.vh-adapt-popup__back');
const adaptChatInput = document.querySelector('.vh-adapt-popup__chat-input');
const adaptSendBtn = document.querySelector('.vh-adapt-popup__send');
const adaptTitle = document.querySelector('.vh-adapt-popup__title');
const adaptPaginationPrev = document.querySelector('.vh-adapt-popup__pagination-btn--prev');
const adaptPaginationNext = document.querySelector('.vh-adapt-popup__pagination-btn--next');
const adaptPaginationLabel = document.querySelector('.vh-adapt-popup__pagination-label');
const adaptPreviewImage = document.querySelector('.vh-adapt-popup__preview-img');
const vhSlide = document.querySelector('.vh-flow__slide');
const slideBg = document.querySelector('.slide-canvas__bg');
const title = document.querySelector('.popover__title');
const previewImage = document.querySelector('.popover__preview-img');
const paginationPrev = document.querySelector('.popover__pagination-btn--prev');
const paginationNext = document.querySelector('.popover__pagination-btn--next');
const paginationLabel = document.querySelector('.popover__pagination-label');
const popoverBack = document.querySelector('.popover__back');

const TITLE_ADAPT = 'Adapt to current deck';
const PROMPT_TEXT = 'Make it in my brownish colors';
const GENERATING_DURATION_MS = 4000;
const DESIGN_WIDTH = 1551;
const DESIGN_HEIGHT = 784;

function updateViewportScale() {
  const horizontalPadding = 32;
  const verticalPadding = 32;
  const availableWidth = window.innerWidth - horizontalPadding;
  const availableHeight = window.innerHeight - verticalPadding;
  const scale = Math.min(
    availableWidth / DESIGN_WIDTH,
    availableHeight / DESIGN_HEIGHT,
    1,
  );

  document.querySelectorAll('.viewport').forEach((viewport) => {
    viewport.style.setProperty('--viewport-scale', String(scale));
  });
}

function setActiveFlow(flowId) {
  document.querySelectorAll('.flow-view').forEach((view) => {
    const isActive = view.dataset.flow === flowId;
    view.hidden = !isActive;
    view.classList.toggle('flow-view--active', isActive);
  });

  document.querySelectorAll('.flow-switcher__option').forEach((button) => {
    const isActive = button.dataset.flowTarget === flowId;
    button.classList.toggle('flow-switcher__option--active', isActive);
    button.setAttribute('aria-current', isActive ? 'true' : 'false');
  });

  const collapsedLabel = document.querySelector('.flow-switcher__label--collapsed');
  const activeOption = document.querySelector(`.flow-switcher__option[data-flow-target="${flowId}"]`);
  if (collapsedLabel && activeOption) {
    collapsedLabel.textContent = activeOption.textContent.trim();
  }

  window.dispatchEvent(new CustomEvent('prototype-flow-change', { detail: { flowId } }));
}

const flowSwitcher = document.querySelector('.flow-switcher');
const flowSwitcherToggle = document.querySelector('.flow-switcher__toggle');
const flowSwitcherPanel = document.querySelector('.flow-switcher__panel');

function setFlowSwitcherOpen(isOpen) {
  if (!flowSwitcher || !flowSwitcherToggle || !flowSwitcherPanel) return;

  flowSwitcher.classList.toggle('flow-switcher--open', isOpen);
  flowSwitcherToggle.setAttribute('aria-expanded', String(isOpen));
  flowSwitcherPanel.hidden = !isOpen;
}

if (flowSwitcherToggle) {
  flowSwitcherToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = flowSwitcher?.classList.contains('flow-switcher--open');
    setFlowSwitcherOpen(!isOpen);
  });
}

if (flowSwitcher) {
  flowSwitcher.addEventListener('click', (event) => {
    const button = event.target.closest('[data-flow-target]');
    if (!button) return;

    setActiveFlow(button.dataset.flowTarget);
    setFlowSwitcherOpen(false);
    updateViewportScale();
  });

  document.addEventListener('click', (event) => {
    if (!flowSwitcher.classList.contains('flow-switcher--open')) return;
    if (flowSwitcher.contains(event.target)) return;
    setFlowSwitcherOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setFlowSwitcherOpen(false);
    }
  });
}

let generatingTimeout = null;
let resultPage = 2;
let adaptResultPage = 1;
let adaptGeneratingFromRefine = false;

function enterDeckFlow() {
  if (!vhFlow || !screen) return;

  vhFlow.style.display = 'none';
  screen.classList.remove('screen--deck-hidden');
  screen.dataset.figmaFrame = 'Frame 6632';
  screen.dataset.figmaId = '1:644';
}

function hideAdaptButtonHint() {
  adaptBtnWrap?.classList.remove('vh-adapt-btn-wrap--hint');
}

function showAdaptButtonHint() {
  adaptBtnWrap?.classList.add('vh-adapt-btn-wrap--hint');
}

function resetFlow1() {
  clearGeneratingTimeout();

  if (vhFlow) {
    vhFlow.style.display = '';
    vhFlow.classList.remove(
      'vh-flow--adapt-popup-open',
      'vh-flow--edit-on-slide-3',
      'vh-flow--replaced',
    );
    resetVhFlowSlide();
  }

  if (adaptPopup) {
    adaptPopup.hidden = true;
    resetAdaptPopupToSearch();
  }

  closeAdaptMenu();
  showAdaptButtonHint();

  if (screen) {
    screen.classList.add('screen--deck-hidden');
    screen.classList.remove('screen--replaced');
    screen.dataset.figmaFrame = 'Frame 6632';
    screen.dataset.figmaId = '1:644';
    delete screen.dataset.step;
  }

  if (popover) {
    popover.classList.remove('popover--filled', 'popover--generating', 'popover--result');
    popover.classList.add('popover--step-1');
    popover.dataset.step = 'step-1';
  }

  if (title) {
    title.textContent = TITLE_ADAPT;
  }

  if (previewImage) {
    previewImage.src = previewImage.dataset.previewDefault;
  }

  if (sendButton) {
    sendButton.disabled = true;
  }

  if (slideBg) {
    slideBg.src = slideBg.dataset.slideDefault;
  }

  if (paginationLabel) {
    paginationLabel.textContent = '2/2';
  }

  if (paginationPrev) {
    paginationPrev.disabled = false;
  }

  if (paginationNext) {
    paginationNext.disabled = true;
  }

  resultPage = 2;
}

function resetVhFlowSlide() {
  if (!vhFlow) return;

  vhFlow.classList.remove('vh-flow--edit-on-slide-3', 'vh-flow--replaced');

  if (vhSlide) {
    vhSlide.src = vhSlide.dataset.slideDefault;
  }
}

function closeAdaptMenu() {
  if (!adaptMenu) return;

  adaptMenu.hidden = true;
  adaptBtnWrap?.classList.remove('vh-adapt-btn-wrap--open');
  adaptMenuToggle?.setAttribute('aria-expanded', 'false');
}

function toggleAdaptMenu() {
  if (!adaptMenu) return;

  const willOpen = adaptMenu.hidden;
  if (willOpen) {
    adaptMenu.hidden = false;
    adaptBtnWrap?.classList.add('vh-adapt-btn-wrap--open');
    adaptMenuToggle?.setAttribute('aria-expanded', 'true');
    return;
  }

  closeAdaptMenu();
}

function resetAdaptPopupToSearch() {
  if (!adaptPopup) return;

  clearGeneratingTimeout();
  adaptPopup.classList.remove(
    'vh-adapt-popup--generating',
    'vh-adapt-popup--result',
    'vh-adapt-popup--result-replace',
    'vh-adapt-popup--result-paginated',
    'vh-adapt-popup--refine',
    'vh-adapt-popup--refine-filled',
  );
  adaptGeneratingFromRefine = false;
  adaptResultPage = 1;
  if (adaptTitle) {
    adaptTitle.textContent = TITLE_ADAPT;
  }
  if (adaptSendBtn) {
    adaptSendBtn.disabled = true;
  }
  resetVhFlowSlide();
}

function showAdaptPopup() {
  if (!vhFlow || !adaptPopup) return;

  hideAdaptButtonHint();
  closeAdaptMenu();
  resetAdaptPopupToSearch();
  vhFlow.classList.add('vh-flow--adapt-popup-open');
  adaptPopup.hidden = false;
}

function activateAdaptPopupGenerating(fromRefine = false) {
  if (!adaptPopup) return;

  const isRefine = fromRefine === true;
  adaptGeneratingFromRefine = isRefine;
  adaptPopup.classList.remove(
    'vh-adapt-popup--result',
    'vh-adapt-popup--result-replace',
    'vh-adapt-popup--result-paginated',
    'vh-adapt-popup--refine',
    'vh-adapt-popup--refine-filled',
  );
  adaptPopup.classList.add('vh-adapt-popup--generating');

  if (adaptPreviewImage) {
    adaptPreviewImage.src = adaptPreviewImage.dataset.previewGenerating;
  }

  if (adaptTitle) {
    adaptTitle.textContent = isRefine ? PROMPT_TEXT : TITLE_ADAPT;
  }

  clearGeneratingTimeout();
  generatingTimeout = setTimeout(finishAdaptPopupGenerating, GENERATING_DURATION_MS);
}

function setAdaptResultPage(page) {
  if (!adaptPopup?.classList.contains('vh-adapt-popup--result')) return;

  adaptResultPage = page;

  if (page === 1) {
    if (adaptTitle) {
      adaptTitle.textContent = TITLE_ADAPT;
    }
    if (adaptPreviewImage) {
      adaptPreviewImage.src = adaptPreviewImage.dataset.previewDefault;
    }
    if (adaptPaginationLabel) {
      adaptPaginationLabel.textContent = '1/2';
    }
    if (adaptPaginationPrev) {
      adaptPaginationPrev.disabled = true;
    }
    if (adaptPaginationNext) {
      adaptPaginationNext.disabled = false;
    }
    return;
  }

  if (adaptTitle) {
    adaptTitle.textContent = PROMPT_TEXT;
  }
  if (adaptPreviewImage) {
    adaptPreviewImage.src = adaptPreviewImage.dataset.previewResultRefine;
  }
  if (adaptPaginationLabel) {
    adaptPaginationLabel.textContent = '2/2';
  }
  if (adaptPaginationPrev) {
    adaptPaginationPrev.disabled = false;
  }
  if (adaptPaginationNext) {
    adaptPaginationNext.disabled = true;
  }
}

function finishAdaptPopupGenerating() {
  clearGeneratingTimeout();

  if (!adaptPopup) return;

  adaptPopup.classList.remove('vh-adapt-popup--generating');
  adaptPopup.classList.add('vh-adapt-popup--result');

  if (adaptGeneratingFromRefine) {
    adaptGeneratingFromRefine = false;
    adaptPopup.classList.add('vh-adapt-popup--result-replace', 'vh-adapt-popup--result-paginated');
    setAdaptResultPage(2);
    return;
  }

  adaptPopup.classList.remove('vh-adapt-popup--result-replace', 'vh-adapt-popup--result-paginated');

  if (adaptTitle) {
    adaptTitle.textContent = TITLE_ADAPT;
  }

  if (adaptPreviewImage) {
    adaptPreviewImage.src = adaptPreviewImage.dataset.previewDefault;
  }
}

function stopAdaptPopupGenerating() {
  clearGeneratingTimeout();

  if (!adaptPopup) return;

  adaptPopup.classList.remove('vh-adapt-popup--generating');

  if (adaptGeneratingFromRefine) {
    adaptGeneratingFromRefine = false;
    adaptPopup.classList.add('vh-adapt-popup--result', 'vh-adapt-popup--result-replace');
    if (adaptPopup.classList.contains('vh-adapt-popup--result-paginated')) {
      setAdaptResultPage(adaptResultPage);
    } else if (adaptTitle) {
      adaptTitle.textContent = TITLE_ADAPT;
    }
    return;
  }

  resetAdaptPopupToSearch();
}

function enterDeckFlowFromAdaptEdit() {
  if (!vhFlow || !screen || !popover) return;

  clearGeneratingTimeout();

  if (adaptPopup) {
    adaptPopup.hidden = true;
    adaptPopup.classList.remove(
      'vh-adapt-popup--generating',
      'vh-adapt-popup--result',
      'vh-adapt-popup--result-replace',
      'vh-adapt-popup--result-paginated',
      'vh-adapt-popup--refine',
      'vh-adapt-popup--refine-filled',
    );
  }

  vhFlow.classList.remove('vh-flow--adapt-popup-open', 'vh-flow--edit-on-slide-3', 'vh-flow--replaced');

  enterDeckFlow();

  screen.classList.remove('screen--replaced');
  screen.dataset.step = 'step-1';

  popover.classList.remove('popover--filled', 'popover--generating', 'popover--result');
  popover.classList.add('popover--step-1');
  popover.dataset.step = 'step-1';

  title.textContent = TITLE_ADAPT;
  previewImage.src = previewImage.dataset.previewDefault;

  if (sendButton) {
    sendButton.disabled = true;
  }

  if (slideBg) {
    slideBg.src = slideBg.dataset.slideDefault;
  }

  screen.dataset.figmaFrame = 'Frame 6624';
  screen.dataset.figmaId = '1:668';
}

function activateAdaptPopupRefine() {
  if (!adaptPopup?.classList.contains('vh-adapt-popup--result')) return;

  adaptPopup.classList.remove('vh-adapt-popup--result', 'vh-adapt-popup--refine-filled');
  adaptPopup.classList.add('vh-adapt-popup--refine');

  if (adaptSendBtn) {
    adaptSendBtn.disabled = true;
  }
}

function activateAdaptPopupRefineFilled() {
  if (!adaptPopup?.classList.contains('vh-adapt-popup--refine')) return;
  if (adaptPopup.classList.contains('vh-adapt-popup--refine-filled')) return;

  adaptPopup.classList.add('vh-adapt-popup--refine-filled');

  if (adaptSendBtn) {
    adaptSendBtn.disabled = false;
  }
}

function deactivateAdaptPopupRefine() {
  if (!adaptPopup?.classList.contains('vh-adapt-popup--refine')) return;

  adaptPopup.classList.remove('vh-adapt-popup--refine', 'vh-adapt-popup--refine-filled');
  adaptPopup.classList.add('vh-adapt-popup--result');

  if (adaptPopup.classList.contains('vh-adapt-popup--result-paginated')) {
    adaptResultPage = 1;
    setAdaptResultPage(1);
  } else {
    if (adaptTitle) {
      adaptTitle.textContent = TITLE_ADAPT;
    }

    if (adaptPreviewImage) {
      adaptPreviewImage.src = adaptPreviewImage.dataset.previewDefault;
    }
  }

  if (adaptSendBtn) {
    adaptSendBtn.disabled = true;
  }

  if (typeof window.closeAllPopupMoreMenus === 'function') {
    window.closeAllPopupMoreMenus();
  }
}

function deactivatePopoverInputState() {
  if (!popover) return;
  if (popover.classList.contains('popover--step-1')) return;
  if (popover.classList.contains('popover--generating')) return;
  if (popover.classList.contains('popover--result')) return;

  popover.classList.remove('popover--filled');
  popover.classList.add('popover--step-1');
  popover.dataset.step = 'step-1';

  if (title) {
    title.textContent = TITLE_ADAPT;
  }

  if (previewImage) {
    previewImage.src = previewImage.dataset.previewDefault;
  }

  if (sendButton) {
    sendButton.disabled = true;
  }

  if (screen) {
    screen.dataset.figmaFrame = 'Frame 6624';
    screen.dataset.figmaId = '1:668';
  }
}

function sendAdaptPopupRefine() {
  if (!adaptPopup?.classList.contains('vh-adapt-popup--refine-filled')) return;

  adaptPopup.classList.remove('vh-adapt-popup--refine', 'vh-adapt-popup--refine-filled');
  activateAdaptPopupGenerating(true);
}

function activateVhFlowReplace() {
  if (!vhFlow) return;

  clearGeneratingTimeout();

  vhFlow.classList.remove('vh-flow--edit-on-slide-3', 'vh-flow--adapt-popup-open');
  vhFlow.classList.add('vh-flow--replaced');

  if (vhSlide) {
    vhSlide.src = vhSlide.dataset.slideReplaced;
  }

  if (adaptPopup) {
    adaptPopup.hidden = true;
  }
}


function handleVhActionClick(event) {
  const action = event.currentTarget.dataset.vhAction;

  if (action === 'nav-toggle') {
    toggleVhNavGroup(event.currentTarget);
    return;
  }

  if (action !== 'adapt') return;

  closeAdaptMenu();
  showAdaptPopup();
}

function toggleVhNavGroup(toggleButton) {
  const navGroup = toggleButton.closest('.vh-nav-group');
  if (!navGroup) return;

  const collapsed = navGroup.classList.toggle('vh-nav-group--collapsed');
  const expanded = !collapsed;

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

function setResultPage(page) {
  if (!popover.classList.contains('popover--result')) return;

  resultPage = page;

  if (page === 1) {
    title.textContent = TITLE_ADAPT;
    previewImage.src = previewImage.dataset.previewDefault;
    paginationLabel.textContent = '1/2';
    paginationPrev.disabled = true;
    paginationNext.disabled = false;
    popover.dataset.step = 'step-1';
    screen.dataset.figmaFrame = 'Frame 6624';
    screen.dataset.figmaId = '1:668';
    return;
  }

  title.textContent = PROMPT_TEXT;
  previewImage.src = previewImage.dataset.previewResult;
  paginationLabel.textContent = '2/2';
  paginationPrev.disabled = false;
  paginationNext.disabled = true;
  popover.dataset.step = 'step-2';
  screen.dataset.figmaFrame = 'Frame 6623';
  screen.dataset.figmaId = '1:662';
}

function clearGeneratingTimeout() {
  if (generatingTimeout !== null) {
    clearTimeout(generatingTimeout);
    generatingTimeout = null;
  }
}

function activateTypeState() {
  if (!popover.classList.contains('popover--step-1')) return;

  popover.classList.remove('popover--step-1');
  popover.dataset.step = 'type';
  screen.dataset.figmaFrame = 'Frame 6620';
  screen.dataset.figmaId = '1:638';

  title.textContent = TITLE_ADAPT;
  previewImage.src = previewImage.dataset.previewDefault;
}

function activateFilledState() {
  if (popover.classList.contains('popover--step-1')) return;
  if (popover.classList.contains('popover--filled')) return;
  if (popover.classList.contains('popover--generating')) return;
  if (popover.classList.contains('popover--result')) return;

  popover.classList.add('popover--filled');
  popover.dataset.step = 'filled';
  sendButton.disabled = false;
}

function activateResultState() {
  if (!popover.classList.contains('popover--generating')) return;

  clearGeneratingTimeout();

  popover.classList.remove('popover--generating');
  popover.classList.add('popover--result');
  setResultPage(2);
}

function activateReplacedState() {
  const canReplace = popover.classList.contains('popover--result')
    || popover.classList.contains('popover--step-1');

  if (!canReplace) return;

  screen.classList.add('screen--replaced');
  screen.dataset.step = 'replaced';
  screen.dataset.figmaFrame = 'Frame 6628';
  screen.dataset.figmaId = '1:719';

  if (slideBg) {
    slideBg.src = slideBg.dataset.slideReplaced;
  }
}

function activateGeneratingState() {
  if (!popover.classList.contains('popover--filled')) return;
  if (popover.classList.contains('popover--generating')) return;
  if (popover.classList.contains('popover--result')) return;

  popover.classList.remove('popover--filled');
  popover.classList.add('popover--generating');
  popover.dataset.step = 'generating';
  screen.dataset.figmaFrame = 'Frame 6622';
  screen.dataset.figmaId = '1:656';

  title.textContent = PROMPT_TEXT;
  previewImage.src = previewImage.dataset.previewGenerating;

  clearGeneratingTimeout();
  generatingTimeout = setTimeout(activateResultState, GENERATING_DURATION_MS);
}

refineButton.addEventListener('click', activateTypeState);

input.addEventListener('click', activateFilledState);

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    activateFilledState();
  }
});

sendButton.addEventListener('click', activateGeneratingState);

stopButton.addEventListener('click', () => {
  clearGeneratingTimeout();
});

replaceButton.addEventListener('click', activateReplacedState);

paginationPrev.addEventListener('click', () => {
  if (popover.classList.contains('popover--result') && resultPage === 2) {
    setResultPage(1);
  }
});

paginationNext.addEventListener('click', () => {
  if (popover.classList.contains('popover--result') && resultPage === 1) {
    setResultPage(2);
  }
});

if (adaptMenuToggle) {
  adaptMenuToggle.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleAdaptMenu();
  });
}

if (vhFlow) {
  vhFlow.querySelectorAll('[data-vh-action]').forEach((button) => {
    button.addEventListener('click', handleVhActionClick);
  });
}

document.addEventListener('click', (event) => {
  if (!adaptBtnWrap || adaptMenu?.hidden) return;
  if (adaptBtnWrap.contains(event.target)) return;
  closeAdaptMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAdaptMenu();
  }
});

if (adaptContinueBtn) {
  adaptContinueBtn.addEventListener('click', () => activateAdaptPopupGenerating());
}

if (adaptStopBtn) {
  adaptStopBtn.addEventListener('click', stopAdaptPopupGenerating);
}

if (adaptRefineBtns.length) {
  adaptRefineBtns.forEach((button) => {
    button.addEventListener('click', activateAdaptPopupRefine);
  });
}

if (adaptBackBtn) {
  adaptBackBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    deactivateAdaptPopupRefine();
  });
}

if (popoverBack) {
  popoverBack.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    deactivatePopoverInputState();
  });
}

if (adaptChatInput) {
  adaptChatInput.addEventListener('click', activateAdaptPopupRefineFilled);

  adaptChatInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateAdaptPopupRefineFilled();
    }
  });
}

if (adaptSendBtn) {
  adaptSendBtn.addEventListener('click', sendAdaptPopupRefine);
}

if (adaptEditBtn) {
  adaptEditBtn.addEventListener('click', enterDeckFlowFromAdaptEdit);
}

if (adaptReplaceBtn) {
  adaptReplaceBtn.addEventListener('click', activateVhFlowReplace);
}

if (adaptPaginationPrev) {
  adaptPaginationPrev.addEventListener('click', () => {
    if (adaptPopup.classList.contains('vh-adapt-popup--result-paginated') && adaptResultPage === 2) {
      setAdaptResultPage(1);
    }
  });
}

if (adaptPaginationNext) {
  adaptPaginationNext.addEventListener('click', () => {
    if (adaptPopup.classList.contains('vh-adapt-popup--result-paginated') && adaptResultPage === 1) {
      setAdaptResultPage(2);
    }
  });
}

window.addEventListener('prototype-flow-change', (event) => {
  if (event.detail?.flowId === '1') {
    resetFlow1();
  }
});

updateViewportScale();
window.addEventListener('resize', updateViewportScale);
