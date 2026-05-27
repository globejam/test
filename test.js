// ==UserScript==
// @name         Hide specific Google Drive activity inside iframe
// @namespace    local.google.drive.cleanup
// @version      1.1
// @description  Hides a specific Google Drive activity article, including inside the Drive iframe.
// @match        https://drive.google.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const TARGET_ACTIVITY_TEXT = 'You moved an item to the bin';
  const TARGET_FILE_ID = '1O55KyF6Xti7Pa_BaPDKkpLfTN3jnC7m8900iTb-EQx8';
  const TARGET_FILE_NAME = 'Untitled form';

  // Your iframe is very specific and may change, so this broader selector is safer.
  const IFRAME_SELECTOR = 'iframe.a-szr7ld-Vc';

  const watchedDocuments = new WeakSet();

  function shouldHideArticle(article) {
    const text = article.innerText || article.textContent || '';

    const hasActivityText = text.includes(TARGET_ACTIVITY_TEXT);
    const hasFileId = article.querySelector(`[data-id="${TARGET_FILE_ID}"]`);
    const hasFileName = text.includes(TARGET_FILE_NAME);

    return hasActivityText && hasFileId && hasFileName;
  }

  function hideMatchingArticles(doc) {
    if (!doc) return;

    doc.querySelectorAll('article').forEach(article => {
      if (shouldHideArticle(article)) {
        article.style.setProperty('display', 'none', 'important');
        article.setAttribute('data-hidden-by-adguard-script', 'true');
      }
    });
  }

  function watchDocument(doc) {
    if (!doc || !doc.documentElement || watchedDocuments.has(doc)) return;

    watchedDocuments.add(doc);
    hideMatchingArticles(doc);

    const observer = new MutationObserver(() => {
      hideMatchingArticles(doc);
      watchIframes(doc);
    });

    observer.observe(doc.documentElement, {
      childList: true,
      subtree: true
    });

    watchIframes(doc);
  }

  function watchIframes(doc) {
    if (!doc) return;

    doc.querySelectorAll(IFRAME_SELECTOR).forEach(iframe => {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

        if (iframeDoc && iframeDoc.documentElement) {
          watchDocument(iframeDoc);
        }

        iframe.addEventListener('load', () => {
          try {
            const loadedDoc = iframe.contentDocument || iframe.contentWindow?.document;
            watchDocument(loadedDoc);
          } catch (e) {
            // If Google makes the iframe cross-origin, the script cannot access it.
          }
        });
      } catch (e) {
        // Cross-origin iframe: browser blocks access.
      }
    });
  }

  function start() {
    watchDocument(document);
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
})();
