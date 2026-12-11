import { useRef, useState } from "react";
import { about, media } from "../content";
import { Lightbox } from "./Lightbox";
import { PenCircle, SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";

function PosterImage({ src, alt, label }: { src: string; alt: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="poster-placeholder">
        <span className="cinema">POSTER</span>
        <Stretch className="poster-placeholder-title">COMING SOON</Stretch>
        <span>{label}</span>
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

function Posters() {
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const onScroll = () => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
    setActive(Math.round(track.scrollLeft / step));
  };

  const scrollTo = (index: number) => {
    const track = trackRef.current;
    const target = track?.children[index] as HTMLElement | undefined;
    if (!track || !target) return;
    track.scrollTo({
      left: target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2,
      behavior: "smooth",
    });
  };

  return (
    <div className="posters" data-reveal>
      <p className="cinema posters-label">{about.postersLabel}</p>
      <div className="poster-track" ref={trackRef} onScroll={onScroll}>
        {media.posters.map((poster, index) => (
          <figure className="poster" key={poster.id}>
            <button
              type="button"
              className="poster-button"
              onClick={() => setOpen(index)}
              aria-label={`${poster.label} 크게 보기`}
            >
              <PosterImage src={poster.src} alt={poster.alt} label={poster.label} />
            </button>
            <figcaption>
              <span className="cinema">{poster.label}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="poster-dots" role="group" aria-label="포스터 선택">
        {media.posters.map((poster, index) => (
          <button
            type="button"
            key={poster.id}
            className={index === active ? "is-active" : ""}
            aria-label={`${poster.label} 보기`}
            aria-pressed={index === active}
            onClick={() => scrollTo(index)}
          />
        ))}
      </div>
      <p className="posters-hint">{about.postersHint}</p>
      {open !== null && (
        <Lightbox
          images={media.posters.map((poster) => ({
            src: poster.src,
            alt: poster.alt,
            label: poster.label,
          }))}
          startIndex={open}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

export function About() {
  return (
    <section className="section section--cream paper" id="about">
      <div className="container">
        <SectionHead {...about} />

        <p className="about-statement" data-reveal>
          {about.statement.before}
          <PenCircle note="WE ARE THE MOVIE">{about.statement.circled}</PenCircle>
          {about.statement.after}
        </p>

        <div className="about-why" data-reveal>
          <p className="cinema about-why-label">{about.why.label}</p>
          {about.why.text.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <div className="about-why" style={{ borderTop: "none" }} data-reveal>
          <Stretch className="tl-head-title">{about.phoneFree.title}</Stretch>
          <p className="cinema about-why-label" style={{ marginTop: "4px" }}>
            {about.phoneFree.subtitle}
          </p>
          {about.phoneFree.text.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <div className="about-flow" data-reveal>
          <p className="cinema about-flow-label">{about.flowLabel}</p>
          <p className="about-flow-text">{about.flow}</p>
        </div>

        <ol className="about-acts" data-reveal>
          {about.acts.map((item) => (
            <li key={item.act}>
              <span className="cinema about-act">{item.act}</span>
              <strong>
                <b>{item.time}</b> {item.title}
              </strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>

        <Posters />
      </div>
    </section>
  );
}
