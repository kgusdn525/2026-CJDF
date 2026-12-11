import { useEffect, useRef, useState } from "react";
import { festival, media, schedule } from "../content";
import { prefersReducedMotion } from "../hooks";
import { Perforation } from "./Ornaments";
import { ShowStatus } from "./ShowStatus";
import { Stretch } from "./Stretch";

export function Main() {
  const [hasBackground, setHasBackground] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(Math.max(window.scrollY / section.offsetHeight, 0), 1);
      section.style.setProperty("--main-p", progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="main" id="main" ref={sectionRef}>
      <div className="main-bg" aria-hidden="true">
        {hasBackground && (
          <img
            src={media.mainBackground}
            alt=""
            fetchPriority="high"
            onError={() => setHasBackground(false)}
          />
        )}
        <div className="main-overlay" />
      </div>

      <div className="container main-inner">
        <ShowStatus />

        <h1 className="main-heading">
          <span className="sr-only">
            {festival.name} {festival.year} :{" "}
          </span>
          <Stretch size="hero" className="main-credit">
            {festival.title}
          </Stretch>
        </h1>

        <Stretch size="caption" className="main-festival">
          {festival.name} {festival.year}
        </Stretch>
        <p className="main-parts">{festival.parts}</p>

        <div className="main-ticket">
          <dl className="main-info">
            <div>
              <dt className="cinema">DATE</dt>
              <dd>
                <Stretch className="main-date">{festival.date}</Stretch>
                <span className="main-sub">{festival.dateKo}</span>
              </dd>
            </div>
            <div>
              <dt className="cinema">PLACE</dt>
              <dd>
                <span className="main-value main-place">{festival.schoolKo}</span>
                <span className="main-sub">{festival.school}</span>
              </dd>
            </div>
            <div>
              <dt className="cinema">TIME</dt>
              <dd className="main-times">
                {[schedule.club, schedule.festival].map((part) => (
                  <span className="main-time" key={part.name}>
                    <b>{part.time}</b> {part.name}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <Perforation />
          <p className="cinema main-stub">ADMIT ALL · {festival.school}</p>
        </div>
      </div>
    </section>
  );
}
