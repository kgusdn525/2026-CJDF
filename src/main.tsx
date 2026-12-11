import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// 1. 커스텀 Ease-Out 커브 스크롤 (방문 기록 안 쌓이게 replaceState 사용)
document.addEventListener("click", (e) => {
  const anchor = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
  if (!anchor) return;

  const hash = anchor.getAttribute("href");
  if (!hash || hash === "#") return;

  const target = document.querySelector(hash);
  if (!target) return;

  e.preventDefault();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    target.scrollIntoView();
    return;
  }

  const scrollMargin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const startY = window.scrollY;
  const targetY = target.getBoundingClientRect().top + startY - scrollMargin;
  const distance = targetY - startY;

  const duration = 900;
  let startTime: number | null = null;
  const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 5);

  const step = (currentTime: number) => {
    if (startTime === null) startTime = currentTime;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    window.scrollTo(0, startY + distance * easeOutQuart(progress));

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      history.replaceState(history.state, "", hash);
    }
  };

  requestAnimationFrame(step);
});

// 2. 포스터 전체화면(.lightbox) 열림 시 뒤로가기로 닫기 연동
(() => {
  let hasLightboxHistory = false;
  let closingByPopstate = false;

  const isLightboxOpen = () => Boolean(document.querySelector(".lightbox"));

  const observer = new MutationObserver(() => {
    const open = isLightboxOpen();
    if (open && !hasLightboxHistory) {
      history.pushState({ cjdfLightbox: true }, "", location.href);
      hasLightboxHistory = true;
    } else if (!open) {
      if (hasLightboxHistory && !closingByPopstate && history.state?.cjdfLightbox) {
        history.back();
      }
      hasLightboxHistory = false;
      closingByPopstate = false;
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  window.addEventListener("popstate", () => {
    if (isLightboxOpen()) {
      closingByPopstate = true;
      hasLightboxHistory = false;
      document.querySelector<HTMLElement>(".lightbox .lb-close")?.click();
    }
  });
})();
// 3. 팝업을 닫아도 보던 위치 유지
(() => {
  let lastY = 0;
  history.scrollRestoration = "manual";

  window.addEventListener(
    "scroll",
    () => {
      // 팝업이 열려 있는 동안(body overflow hidden)에는 위치를 갱신하지 않음
      if (document.body.style.overflow !== "hidden") lastY = window.scrollY;
    },
    { passive: true },
  );

  window.addEventListener("popstate", () => {
    const y = lastY;
    [0, 60, 200].forEach((delay) => setTimeout(() => window.scrollTo(0, y), delay));
  });
})();