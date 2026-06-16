(function initFlow3() {
  const f3Flow = document.querySelector('#flow-3 .f3-flow');
  const f3SlideImg = document.querySelector('#flow-3 .f3-flow__slide');
  const f3StarAnchor = document.querySelector('#flow-3 .f3-star-anchor');
  const f3StarBtn = document.querySelector('#flow-3 .f3-flow__star-marker');
  const f3RegenPopup = document.querySelector('#flow-3 .f3-regen-popup');
  const f3Title = document.querySelector('#flow-3 .f3-regen-popup__title');
  const f3PreviewImg = document.querySelector('#flow-3 .f3-regen-popup__preview-img');
  const f3DismissBtn = document.querySelector('#flow-3 .f3-regen-popup__dismiss');
  const f3GenerateBtn = document.querySelector('#flow-3 .f3-regen-popup__generate');
  const f3StopBtn = document.querySelector('#flow-3 .f3-regen-popup__stop');
  const f3RefineBtn = document.querySelector('#flow-3 .f3-regen-popup__refine');
  const f3ReplaceBtn = document.querySelector('#flow-3 .f3-regen-popup__replace');
  const f3BackBtn = document.querySelector('#flow-3 .f3-regen-popup__back');
  const f3ChatInput = document.querySelector('#flow-3 .f3-regen-popup__chat-input');
  const f3SendBtn = document.querySelector('#flow-3 .f3-regen-popup__send');
  const f3PaginationPrev = document.querySelector('#flow-3 .f3-regen-popup__pagination-btn--prev');
  const f3PaginationNext = document.querySelector('#flow-3 .f3-regen-popup__pagination-btn--next');
  const f3PaginationLabel = document.querySelector('#flow-3 .f3-regen-popup__pagination-label');
  const f3ToastRevert = document.querySelector('#flow-3 .f3-flow__toast-revert');
  const f3ToastClose = document.querySelector('#flow-3 .f3-flow__toast-close');
  const f3TocSelection = document.querySelector('#flow-3 .f3-toc-selection');
  const f3TypingIndicator = document.querySelector('#flow-3 .f3-typing-indicator');

  const F3_TRANSITION_MS = 2000;
  const F3_GENERATING_DURATION_MS = 3000;
  const F3_DEFAULT_TITLE = f3Title?.dataset.defaultTitle || 'Regenerate from past deck';
  const F3_REFINE_TITLE = f3Title?.dataset.refineTitle || 'Change to a serific font';

  let f3TransitionTimeout = null;
  let f3GeneratingTimeout = null;
  let f3PopupPinned = false;
  let f3GeneratingFromRefine = false;
  let f3ResultPage = 1;

  function clearF3TransitionTimeout() {
    if (f3TransitionTimeout !== null) {
      clearTimeout(f3TransitionTimeout);
      f3TransitionTimeout = null;
    }
  }

  function clearF3GeneratingTimeout() {
    if (f3GeneratingTimeout !== null) {
      clearTimeout(f3GeneratingTimeout);
      f3GeneratingTimeout = null;
    }
  }

  function hideF3StarHint() {
    f3StarAnchor?.classList.remove('f3-star-anchor--hint');
  }

  function showF3StarHint() {
    f3StarAnchor?.classList.add('f3-star-anchor--hint');
  }

  function hideF3TocChrome() {
    f3Flow?.classList.add('f3-flow--star-clicked');

    if (f3TocSelection) {
      f3TocSelection.hidden = true;
    }

    if (f3TypingIndicator) {
      f3TypingIndicator.hidden = true;
    }
  }

  function showF3TocChrome() {
    f3Flow?.classList.remove('f3-flow--star-clicked');

    if (f3TocSelection) {
      f3TocSelection.hidden = false;
    }

    if (f3TypingIndicator) {
      f3TypingIndicator.hidden = false;
    }
  }

  function closeF3RegenPopup() {
    f3RegenPopup?.classList.remove('f3-regen-popup--open');
    f3StarBtn?.setAttribute('aria-expanded', 'false');
    f3PopupPinned = false;
  }

  function setF3ResultPage(page) {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--result')) return;

    f3ResultPage = page;

    if (page === 1) {
      if (f3Title) {
        f3Title.textContent = F3_DEFAULT_TITLE;
      }
      if (f3PreviewImg?.dataset.previewResult) {
        f3PreviewImg.src = f3PreviewImg.dataset.previewResult;
      }
      if (f3PaginationLabel) {
        f3PaginationLabel.textContent = '1/2';
      }
      if (f3PaginationPrev) {
        f3PaginationPrev.disabled = true;
      }
      if (f3PaginationNext) {
        f3PaginationNext.disabled = false;
      }
      return;
    }

    if (f3Title) {
      f3Title.textContent = F3_REFINE_TITLE;
    }
    if (f3PreviewImg?.dataset.previewRefined) {
      f3PreviewImg.src = f3PreviewImg.dataset.previewRefined;
    }
    if (f3PaginationLabel) {
      f3PaginationLabel.textContent = '2/2';
    }
    if (f3PaginationPrev) {
      f3PaginationPrev.disabled = false;
    }
    if (f3PaginationNext) {
      f3PaginationNext.disabled = true;
    }
  }

  function resetF3RegenPopupContent() {
    clearF3GeneratingTimeout();
    f3GeneratingFromRefine = false;
    f3ResultPage = 1;
    f3RegenPopup?.classList.remove(
      'f3-regen-popup--generating',
      'f3-regen-popup--generating-from-refine',
      'f3-regen-popup--result',
      'f3-regen-popup--result-paginated',
      'f3-regen-popup--refine',
      'f3-regen-popup--refine-filled',
    );
    if (f3Title) {
      f3Title.textContent = F3_DEFAULT_TITLE;
    }
    if (f3PreviewImg?.dataset.previewDefault) {
      f3PreviewImg.src = f3PreviewImg.dataset.previewDefault;
    }
    if (f3SendBtn) {
      f3SendBtn.disabled = true;
    }
  }

  function finishF3Generating() {
    clearF3GeneratingTimeout();
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--generating')) return;

    const fromRefine = f3GeneratingFromRefine;
    f3GeneratingFromRefine = false;

    f3RegenPopup.classList.remove('f3-regen-popup--generating', 'f3-regen-popup--generating-from-refine');
    f3RegenPopup.classList.add('f3-regen-popup--result');

    if (fromRefine) {
      f3RegenPopup.classList.add('f3-regen-popup--result-paginated');
      setF3ResultPage(2);
      f3PopupPinned = true;
      return;
    }

    f3RegenPopup.classList.remove('f3-regen-popup--result-paginated');
    if (f3Title) {
      f3Title.textContent = F3_DEFAULT_TITLE;
    }
    if (f3PreviewImg?.dataset.previewResult) {
      f3PreviewImg.src = f3PreviewImg.dataset.previewResult;
    }
    f3PopupPinned = true;
  }

  function startF3GeneratingTimer() {
    clearF3GeneratingTimeout();
    f3GeneratingTimeout = setTimeout(() => {
      f3GeneratingTimeout = null;
      finishF3Generating();
    }, F3_GENERATING_DURATION_MS);
  }

  function startF3Generating() {
    if (!f3Flow?.classList.contains('f3-flow--result')) return;
    if (f3RegenPopup?.classList.contains('f3-regen-popup--generating')) return;

    resetF3RegenPopupContent();
    f3RegenPopup?.classList.add('f3-regen-popup--open', 'f3-regen-popup--generating');
    f3PopupPinned = true;
    if (f3Title) {
      f3Title.textContent = 'Generating...';
    }
    if (f3PreviewImg?.dataset.previewGenerating) {
      f3PreviewImg.src = f3PreviewImg.dataset.previewGenerating;
    }
    f3StarBtn?.setAttribute('aria-expanded', 'true');
    startF3GeneratingTimer();
  }

  function startF3RefineGenerating() {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--refine-filled')) return;

    f3GeneratingFromRefine = true;
    f3RegenPopup.classList.remove('f3-regen-popup--refine', 'f3-regen-popup--refine-filled');
    f3RegenPopup.classList.add('f3-regen-popup--generating', 'f3-regen-popup--generating-from-refine');
    f3PopupPinned = true;
    if (f3Title) {
      f3Title.textContent = 'Generating...';
    }
    if (f3PreviewImg?.dataset.previewRefineGenerating) {
      f3PreviewImg.src = f3PreviewImg.dataset.previewRefineGenerating;
    }
    if (f3SendBtn) {
      f3SendBtn.disabled = true;
    }
    f3StarBtn?.setAttribute('aria-expanded', 'true');
    startF3GeneratingTimer();
  }

  function stopF3Generating() {
    if (f3GeneratingFromRefine) {
      f3GeneratingFromRefine = false;
      clearF3GeneratingTimeout();
      f3RegenPopup?.classList.remove('f3-regen-popup--generating', 'f3-regen-popup--generating-from-refine');
      f3RegenPopup?.classList.add('f3-regen-popup--result', 'f3-regen-popup--refine', 'f3-regen-popup--refine-filled');
      if (f3Title) {
        f3Title.textContent = F3_DEFAULT_TITLE;
      }
      if (f3PreviewImg?.dataset.previewResult) {
        f3PreviewImg.src = f3PreviewImg.dataset.previewResult;
      }
      if (f3SendBtn) {
        f3SendBtn.disabled = false;
      }
      f3PopupPinned = true;
      return;
    }

    resetF3RegenPopupContent();
    f3PopupPinned = false;
  }

  function openF3Refine() {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--result')) return;

    f3RegenPopup.classList.remove('f3-regen-popup--result', 'f3-regen-popup--refine-filled');
    f3RegenPopup.classList.add('f3-regen-popup--refine');
    if (f3SendBtn) {
      f3SendBtn.disabled = true;
    }
    f3PopupPinned = true;
  }

  function activateF3RefineFilled() {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--refine')) return;
    if (f3RegenPopup.classList.contains('f3-regen-popup--refine-filled')) return;

    f3RegenPopup.classList.add('f3-regen-popup--refine-filled');
    if (f3SendBtn) {
      f3SendBtn.disabled = false;
    }
  }

  function closeF3Refine() {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--refine')) return;

    f3RegenPopup.classList.remove('f3-regen-popup--refine', 'f3-regen-popup--refine-filled');
    f3RegenPopup.classList.add('f3-regen-popup--result');
    if (f3RegenPopup.classList.contains('f3-regen-popup--result-paginated')) {
      setF3ResultPage(f3ResultPage);
    }
    if (f3SendBtn) {
      f3SendBtn.disabled = true;
    }
    f3PopupPinned = true;
  }

  function getF3ReplaceSlideSrc() {
    const useRefined = f3RegenPopup?.classList.contains('f3-regen-popup--result-paginated')
      && f3ResultPage === 2;

    if (useRefined && f3SlideImg?.dataset.slideRefined) {
      return f3SlideImg.dataset.slideRefined;
    }

    return f3SlideImg?.dataset.slideResult || f3SlideImg?.src;
  }

  function dismissF3UpdateToast() {
    f3Flow?.classList.add('f3-flow--toast-dismissed');
  }

  function revertF3Replace() {
    if (!f3Flow?.classList.contains('f3-flow--replaced')) return;

    f3Flow.classList.remove('f3-flow--replaced', 'f3-flow--toast-dismissed');
  }

  function activateF3Replace() {
    if (!f3RegenPopup?.classList.contains('f3-regen-popup--result')) return;

    clearF3GeneratingTimeout();
    f3GeneratingFromRefine = false;

    if (f3SlideImg) {
      f3SlideImg.src = getF3ReplaceSlideSrc();
    }

    f3Flow?.classList.remove('f3-flow--toast-dismissed');
    f3Flow?.classList.add('f3-flow--replaced');
    closeF3RegenPopup();
    f3PopupPinned = false;
  }

  function resetF3Flow() {
    clearF3TransitionTimeout();
    resetF3RegenPopupContent();
    closeF3RegenPopup();
    showF3TocChrome();
    hideF3StarHint();
    f3Flow?.classList.remove('f3-flow--result');
    f3Flow?.classList.remove('f3-flow--replaced', 'f3-flow--toast-dismissed');
  }

  function showF3Result() {
    f3Flow?.classList.add('f3-flow--result');
    showF3StarHint();
  }

  function startF3Flow() {
    resetF3Flow();

    f3TransitionTimeout = setTimeout(() => {
      f3TransitionTimeout = null;
      showF3Result();
    }, F3_TRANSITION_MS);
  }

  if (f3StarAnchor && f3RegenPopup) {
    f3StarAnchor.addEventListener('mouseenter', () => {
      if (!f3Flow?.classList.contains('f3-flow--result')) return;
      f3RegenPopup.classList.add('f3-regen-popup--open');
      f3StarBtn?.setAttribute('aria-expanded', 'true');
    });

    f3StarAnchor.addEventListener('mouseleave', () => {
      if (f3PopupPinned) return;
      if (!f3RegenPopup.classList.contains('f3-regen-popup--open')) return;
      closeF3RegenPopup();
    });
  }

  if (f3StarBtn) {
    f3StarBtn.addEventListener('click', (event) => {
      if (!f3Flow?.classList.contains('f3-flow--result')) return;

      event.stopPropagation();
      hideF3StarHint();
      hideF3TocChrome();
      f3RegenPopup?.classList.add('f3-regen-popup--open');
      f3PopupPinned = true;
      f3StarBtn.setAttribute('aria-expanded', 'true');
    });
  }

  if (f3GenerateBtn) {
    f3GenerateBtn.addEventListener('click', startF3Generating);
  }

  if (f3StopBtn) {
    f3StopBtn.addEventListener('click', stopF3Generating);
  }

  if (f3RefineBtn) {
    f3RefineBtn.addEventListener('click', openF3Refine);
  }

  if (f3ReplaceBtn) {
    f3ReplaceBtn.addEventListener('click', activateF3Replace);
  }

  if (f3BackBtn) {
    f3BackBtn.addEventListener('click', closeF3Refine);
  }

  if (f3ChatInput) {
    f3ChatInput.addEventListener('click', activateF3RefineFilled);

    f3ChatInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateF3RefineFilled();
      }
    });
  }

  if (f3SendBtn) {
    f3SendBtn.addEventListener('click', startF3RefineGenerating);
  }

  if (f3PaginationPrev) {
    f3PaginationPrev.addEventListener('click', () => {
      if (f3RegenPopup?.classList.contains('f3-regen-popup--result-paginated')) {
        setF3ResultPage(1);
      }
    });
  }

  if (f3PaginationNext) {
    f3PaginationNext.addEventListener('click', () => {
      if (f3RegenPopup?.classList.contains('f3-regen-popup--result-paginated')) {
        setF3ResultPage(2);
      }
    });
  }

  if (f3DismissBtn) {
    f3DismissBtn.addEventListener('click', () => {
      resetF3RegenPopupContent();
      closeF3RegenPopup();
    });
  }

  if (f3ToastRevert) {
    f3ToastRevert.addEventListener('click', revertF3Replace);
  }

  if (f3ToastClose) {
    f3ToastClose.addEventListener('click', dismissF3UpdateToast);
  }

  window.addEventListener('prototype-flow-change', (event) => {
    if (event.detail?.flowId === '3') {
      startF3Flow();
    } else {
      resetF3Flow();
    }
  });
})();
