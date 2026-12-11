import { useEffect, useRef, useState } from "react";
import { festival, navItems } from "../content";
import { Stretch } from "./Stretch";

export function Nav() {
  const [active, setActive] = useState("main");
  const trackRef = useRef<HTMLDivElement>(null);

  // 화면 가운데에 걸친 섹션을 현재 위치로 표시
  useEffect(() => {
    const ids = ["main", ...navItems.map((item) => item.id)];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // 현재 알약이 가로 스크롤 영역 가운데에 오도록 이동
  useEffect(() => {
    const track = trackRef.current;
    const pill = track?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!track || !pill) return;
    track.scrollTo({
      left: pill.offsetLeft - (track.clientWidth - pill.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <header className="site-nav">
      <nav aria-label="주요 메뉴">
        <div className="nav-track" ref={trackRef}>
          <a
            href="#main"
            data-id="main"
            className={`pill nav-logo ${active === "main" ? "is-active" : ""}`}
            aria-label={`${festival.name} ${festival.year} 처음으로`}
            aria-current={active === "main" ? "true" : undefined}
          >
            <Stretch className="nav-logo-mark">{festival.short}</Stretch>
          </a>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-id={item.id}
              className={`pill ${active === item.id ? "is-active" : ""}`}
              aria-current={active === item.id ? "true" : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
