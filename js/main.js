(function () {
  'use strict';

  /* ────────────────────────────────────
     CONFIG — 구글폼 주소 여기만 교체
  ──────────────────────────────────── */
  const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSc0Yt_EWKtxJDT5QEvMniet-smuS3Ae8RhOoojGa-k0cKabZw/viewform'

  /* ────────────────────────────────────
     STORAGE KEYS
  ──────────────────────────────────── */
  const KEY_SHARE = 'mf_share_count';
  const KEY_SURV  = 'mf_surv_count';

  /* ────────────────────────────────────
     STORAGE HELPERS
  ──────────────────────────────────── */
  function getCount(key) {
    try {
      return parseInt(localStorage.getItem(key) || '0', 10);
    } catch (_) { return 0; }
  }

  function incrementCount(key) {
    const next = getCount(key) + 1;
    try { localStorage.setItem(key, String(next)); } catch (_) {}
    return next;
  }

  /* ────────────────────────────────────
     TOAST
  ──────────────────────────────────── */
  function showToast(msg) {
    let toast = document.getElementById('mf-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mf-toast';
      toast.style.cssText = [
        'position:fixed',
        'bottom:90px',
        'left:50%',
        'transform:translateX(-50%) translateY(12px)',
        'background:rgba(20,20,20,0.92)',
        'color:#fff',
        'font-size:0.88rem',
        'font-weight:500',
        'padding:12px 22px',
        'border-radius:999px',
        'opacity:0',
        'pointer-events:none',
        'transition:opacity 0.3s,transform 0.3s',
        'white-space:nowrap',
        'z-index:9999',
      ].join(';');
      document.body.appendChild(toast);
    }

    toast.textContent = msg;
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(12px)';
    }, 2800);
  }

  /* ────────────────────────────────────
     공유하기 — 링크 복사 + 카운터
  ──────────────────────────────────── */
  function copyLink() {
    const url = window.location.href;

    function onSuccess() {
      const next = incrementCount(KEY_SHARE);
      updateShareUI(next);
      showToast('링크가 복사되었어요! 🔗');
    }
    function onFail() {
      showToast('복사에 실패했어요. URL을 직접 복사해 주세요.');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(onSuccess).catch(() => {
        fallbackCopy(url, onSuccess, onFail);
      });
    } else {
      fallbackCopy(url, onSuccess, onFail);
    }
  }

  function fallbackCopy(text, onSuccess, onFail) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy') ? onSuccess() : onFail();
    } catch (_) { onFail(); }
    document.body.removeChild(ta);
  }

  /* ────────────────────────────────────
     구글폼 열기 — 설문 버튼 + 카운터
  ──────────────────────────────────── */
  function openSurvey() {
    incrementCount(KEY_SURV);
    updateSurvUI(getCount(KEY_SURV));
    window.open(GOOGLE_FORM_URL, '_blank', 'noopener,noreferrer');
  }

  /* ────────────────────────────────────
     카운터 UI 업데이트
  ──────────────────────────────────── */
  function animateNumber(el, target) {
    if (!el) return;
    const duration = 600;
    const start = performance.now();
    const from = parseInt(el.textContent || '0', 10);
    (function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  function updateShareUI(count) {
    animateNumber(document.getElementById('mf-share-count'), count);
  }
  function updateSurvUI(count) {
    animateNumber(document.getElementById('mf-surv-count'), count);
  }

  /* ────────────────────────────────────
     카운터 배지 DOM 생성
  ──────────────────────────────────── */
  function createCounterBadge() {
    const badge = document.createElement('div');
    badge.id = 'mf-counter-badge';
    badge.setAttribute('aria-label', '공유 및 설문 통계');
    badge.style.cssText = [
      'position:fixed',
      'bottom:110px',
      'right:20px',
      'background:rgba(113, 111, 111, 0.9)',
      'backdrop-filter:blur(10px)',
      '-webkit-backdrop-filter:blur(10px)',
      // 'border:1px solid rgba(255,255,255,0.1)',
      'border-radius:14px',
      'padding:10px 14px',
      'display:flex',
      'align-items:center',
      'gap:12px',
      'z-index:100',
      // 'box-shadow:0 2px 15px rgba(0,0,0,0.3)',
      'font-family:inherit',
    ].join(';');

    badge.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
        <span style="font-size:0.62rem;color:rgba(255,255,255,0.5);letter-spacing:0.03em;">공유</span>
        <span id="mf-share-count" style="font-size:0.85rem;font-weight:700;color:#fff;min-width:24px;text-align:center;">0</span>
      </div>
      <div style="width:1px;height:28px;background:rgba(255,255,255,0.1);"></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
        <span style="font-size:0.62rem;color:rgba(255,255,255,0.5);letter-spacing:0.03em;">설문</span>
        <span id="mf-surv-count" style="font-size:0.85rem;font-weight:700;color:#fff;min-width:24px;text-align:center;">0</span>
      </div>
    `;

    document.body.appendChild(badge);
    updateShareUI(getCount(KEY_SHARE));
    updateSurvUI(getCount(KEY_SURV));
  }

  /* ────────────────────────────────────
     이벤트 바인딩
  ──────────────────────────────────── */
  function bindEvents() {
    // 공유 버튼
    document.querySelectorAll('.share-btn').forEach(btn => {
      btn.addEventListener('click', copyLink);
    });

    // 설문/신청 버튼 (.surv-btn)
    document.querySelectorAll('.surv-btn').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openSurvey();
      });
    });

    // bottom-cta 링크 (.cta-btn) — href 새탭은 브라우저가 처리, 카운트만 추가
    document.querySelectorAll('.bottom-cta .cta-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        incrementCount(KEY_SURV);
        updateSurvUI(getCount(KEY_SURV));
      });
    });
  }

  /* ────────────────────────────────────
     window 노출
     index.html의 onclick="copyLink()" 대응
     (IIFE 안이라 외부 접근 불가이므로 명시적으로 노출)
  ──────────────────────────────────── */
  window.copyLink = copyLink;

  /* ────────────────────────────────────
     INIT
  ──────────────────────────────────── */
  function init() {
    // createCounterBadge();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();