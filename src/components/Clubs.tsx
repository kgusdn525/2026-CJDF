import { useState } from "react";
import {
  booths,
  boothCategories,
  clubs,
  links,
  media,
  schedule,
  type Booth,
  type BoothCategory,
} from "../content";
import { Lightbox } from "./Lightbox";
import { ArrowLink, PerfCard, Perforation, SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";

/** 동아리 부스 목록 및 배치도 공개 여부 (공개 시 true로 변경) */
const SHOW_BOOTHS = false;

type Filter = "ALL" | BoothCategory;

function BoothCard({ booth, index }: { booth: Booth; index: number }) {
  const tone = index % 2 === 0 ? "cream" : "rose";
  const special = booth.category === clubs.specialCategory;
  return (
    <li className={`booth-card booth-card--${tone}`} data-reveal>
      <div className="booth-main">
        <p className="booth-top">
          <span className="cinema">NO. {String(booth.no).padStart(2, "0")}</span>
          <span className="booth-category">{booth.category}</span>
          {special && <span className="booth-must">스탬프 필수</span>}
        </p>
        <h4 className="booth-club">{booth.club}</h4>
        <p className="booth-topic">{booth.topic}</p>
      </div>
      <div className="booth-stub">
        <span className="cinema">PLACE</span>
        <strong>{booth.place}</strong>
      </div>
    </li>
  );
}

export function Clubs() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [mapOpen, setMapOpen] = useState(false);
  const visible = booths.filter((booth) => filter === "ALL" || booth.category === filter);
  const count = (category: BoothCategory) =>
    booths.filter((booth) => booth.category === category).length;

  return (
    <section className="section section--cream paper" id="clubs">
      <div className="container">
        <SectionHead {...clubs} />

        <div className="clubs-intro" data-reveal>
          <p className="clubs-intro-main">{clubs.intro}</p>
          <p>{clubs.introSub}</p>
        </div>

        <PerfCard className="club-hours" data-reveal>
          <div className="club-hours-head">
            <span className="cinema">ACT 1 · {schedule.club.nameEn}</span>
            <Stretch className="club-hours-time">{schedule.club.time}</Stretch>
            <p>{schedule.club.place}</p>
          </div>
          <Perforation />
          <ul className="club-sessions">
            {schedule.club.sessions.map((session) => (
              <li key={session.label}>
                <span className="club-session-time">{session.time}</span>
                <span>{session.label}</span>
              </li>
            ))}
          </ul>
        </PerfCard>

        <div className="club-info-grid">
          <article className="info-card" data-reveal>
            <span className="cinema info-card-label">{clubs.stamp.label}</span>
            <h3>{clubs.stamp.title}</h3>
            <p>{clubs.stamp.text}</p>
          </article>

          <article className="info-card info-card--vote" data-reveal>
            <span className="cinema info-card-label">{clubs.vote.label}</span>
            <h3>{clubs.vote.title}</h3>
            {links.vote ? (
              <ArrowLink href={links.vote} external>
                {clubs.vote.button}
              </ArrowLink>
            ) : (
              <span className="soon-badge">공개 예정</span>
            )}
          </article>
        </div>

        <div className="sub-head sub-head--spaced" data-reveal>
          <Stretch className="sub-head-title">BOOTHS</Stretch>
          <p>동아리 부스</p>
        </div>

        {SHOW_BOOTHS ? (
          <>
            <div className="booth-filter" role="group" aria-label="부스 분야 선택" data-reveal>
              <button
                type="button"
                className={`chip ${filter === "ALL" ? "is-active" : ""}`}
                aria-pressed={filter === "ALL"}
                onClick={() => setFilter("ALL")}
              >
                {clubs.allLabel} <span>{booths.length}</span>
              </button>
              {boothCategories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`chip ${filter === category ? "is-active" : ""}`}
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                >
                  {category} <span>{count(category)}</span>
                </button>
              ))}
            </div>

            <p className="booth-special-note">
              <span className="booth-must">스탬프 필수</span> {clubs.specialNote}
            </p>

            <ol className="booth-list">
              {visible.map((booth, index) => (
                <BoothCard key={booth.no} booth={booth} index={index} />
              ))}
            </ol>

            <div className="booth-map-cta" data-reveal>
              <button type="button" className="btn btn--rose" onClick={() => setMapOpen(true)}>
                <span>{clubs.mapButton}</span>
                <span className="btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            </div>
          </>
        ) : (
          <PerfCard
            as="div"
            className="corner-card"
            data-reveal
            style={{ textAlign: "center", padding: "36px 20px" }}
          >
            <p className="cinema" style={{ fontSize: "13px", opacity: 0.65, marginBottom: "6px" }}>
              COMING SOON
            </p>
            <p style={{ fontSize: "17px", fontWeight: 700 }}>부스가 열심히 준비 중이에요</p>
          </PerfCard>
        )}

        {mapOpen && (
          <Lightbox
            title="동아리 발표회 부스 배치도"
            images={[
              {
                src: media.boothMap,
                alt: "2026학년도 동아리 발표회 부스 배치도",
                label: "BOOTH MAP",
              },
            ]}
            startIndex={0}
            onClose={() => setMapOpen(false)}
          />
        )}
      </div>
    </section>
  );
}
