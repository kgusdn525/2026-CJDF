import { useEffect } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** [data-reveal] 요소가 화면에 들어오면 .is-revealed 를 붙여 페이드/슬라이드 인 */
export function useReveal() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const register = (root: Element | Document) => {
      const targets: Element[] = [];
      if (root instanceof Element && root.matches("[data-reveal]")) targets.push(root);
      targets.push(...root.querySelectorAll("[data-reveal]"));
      for (const target of targets) {
        if (target.classList.contains("is-revealed")) continue;
        if (reduce) target.classList.add("is-revealed");
        else observer.observe(target);
      }
    };

    register(document);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) register(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);
}
