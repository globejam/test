// ==UserScript==
// @name         Hide specific Google Drive activity item
// @namespace    local.google.drive.cleanup
// @version      1.0
// @description  Hides one specific Google Drive activity article from the page.
// @match        https://drive.google.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const TARGET_ACTIVITY_TEXT = 'You moved an item to the bin';
  const TARGET_FILE_ID = '1O55KyF6Xti7Pa_BaPDKkpLfTN3jnC7m8900iTb-EQx8';
  const TARGET_FILE_NAME = 'Untitled form';

  function shouldHideArticle(article) {
    const text = article.innerText || article.textContent || '';

    const hasActivityText = text.includes(TARGET_ACTIVITY_TEXT);
    const hasFileId = article.querySelector(`[data-id="${TARGET_FILE_ID}"]`);
    const hasFileName = text.includes(TARGET_FILE_NAME);

    return hasActivityText && hasFileId && hasFileName;
  }

  function hideMatchingArticles() {
    document.querySelectorAll('article').forEach(article => {
      if (shouldHideArticle(article)) {
        article.style.setProperty('display', 'none', 'important');
        article.setAttribute('data-hidden-by-adguard-script', 'true');
      }
    });
  }

  function startObserver() {
    hideMatchingArticles();

    const observer = new MutationObserver(() => {
      hideMatchingArticles();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  if (document.documentElement) {
    startObserver();
  } else {
    document.addEventListener('DOMContentLoaded', startObserver);
  }
})();
