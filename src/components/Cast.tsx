import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cast, corners, isPending, teams, type Team } from "../content";
import { PerfCard, Perforation, SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";

/** 공연 팀 라인업 공개 여부 (공개 시 true로 변경) */
const SHOW_TEAMS = false;

const pendingClass = (value: string) => (isPending(value) ? "is-pending" : "");
const cardNo = (index: number) => `NO. ${String(index + 1).padStart(2, "0")}`;
type Corner = (typeof corners)[number];

/** 참여 신청: 포스터 + 구글폼 버튼 */
function ApplySheet({ corner, onClose }: { corner: Corner; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${corner.name} 참여 신청`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-top cinema">
          <span>{corner.nameEn}</span>
          <span>{corner.part}</span>
        </div>
        {corner.applyPoster && (
          <img
            src={corner.applyPoster}
            alt={`${corner.name} 참여 신청 포스터`}
            style={{ width: "100%", height: "auto", display: "block", margin: "12px 0" }}
          />
        )}
        {corner.applyUrl && (
          <a
            className="btn btn--rose sheet-close"
            href={corner.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginBottom: "8px" }}
          >
            구글폼 작성하기
          </a>
        )}
        <button type="button" className="btn btn--rose sheet-close" ref={closeRef} onClick={onClose}>
          <span>닫기</span>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

function TeamName({ team, className }: { team: Team; className: string }) {
  return (
    <Stretch as="h4" lines={team.nameEn.length} className={className}>
      {team.nameEn.map((line, lineIndex) => (
        <span key={line}>
          {line}
          {lineIndex < team.nameEn.length - 1 && <br />}
        </span>
      ))}
    </Stretch>
  );
}

/** 공연 팀 상세: 곡 목록과 팀원 */
function TeamDetail({ team, index, onClose }: { team: Team; index: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${team.nameKo} 곡과 팀원`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-top cinema">
          <span>PERFORMER</span>
          <span>{cardNo(index)}</span>
        </div>
        <TeamName team={team} className="sheet-name" />
        <p className="sheet-ko">{team.nameKo}</p>
        <Perforation />
        <dl className="sheet-detail">
          <div>
            <dt className="cinema">SONG</dt>
            <dd>
              <ul>
                {team.songs.map((song) => (
                  <li key={song} className={pendingClass(song)}>
                    {song}
                  </li>
                ))}
              </ul>
              {team.songNote && <p className="sheet-note">{team.songNote}</p>}
            </dd>
          </div>
          <div>
            <dt className="cinema">CAST</dt>
            <dd
              className={pendingClass(team.members.join(""))}
              style={{ whiteSpace: "pre-line" }}
            >
              {team.members.join(" · ")}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          className="btn btn--rose sheet-close"
          ref={closeRef}
          onClick={onClose}
        >
          <span>닫기</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

export function Cast() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [applyIndex, setApplyIndex] = useState<number | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      if (pushedRef.current) {
        pushedRef.current = false;
        setOpenIndex(null);
        setApplyIndex(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openTeam = (index: number) => {
    if (!pushedRef.current) {
      history.pushState({ cjdfSheet: true }, "", location.href);
      pushedRef.current = true;
    }
    setOpenIndex(index);
  };

  const openApply = (index: number) => {
    if (!pushedRef.current) {
      history.pushState({ cjdfSheet: true }, "", location.href);
      pushedRef.current = true;
    }
    setApplyIndex(index);
  };

  const closeSheet = () => {
    setOpenIndex(null);
    setApplyIndex(null);
    if (pushedRef.current) {
      pushedRef.current = false;
      history.back();
    }
  };

  return (
    <section className="section section--cream paper" id="cast">
      <div className="container">
        <SectionHead {...cast} />

        <div className="sub-head" data-reveal>
          <Stretch className="sub-head-title">{cast.teamsHeading}</Stretch>
          <p>{cast.teamsKo}</p>
        </div>

        {SHOW_TEAMS ? (
          <ol className="team-list">
            {teams.map((team, index) => (
              <li key={team.nameKo} data-reveal>
                <button
                  type="button"
                  className={`team-card team-card--${index % 2 === 0 ? "cream" : "rose"}`}
                  onClick={() => openTeam(index)}
                  aria-haspopup="dialog"
                >
                  <span className="team-top cinema">
                    <span>PERFORMER</span>
                    <span>{cardNo(index)}</span>
                  </span>
                  <TeamName team={team} className="team-name" />
                  <span className="team-ko">{team.nameKo}</span>
                  <span className="team-more">
                    {cast.detailLabel} <span aria-hidden="true">+</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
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
            <p style={{ fontSize: "17px", fontWeight: 700 }}>무대 준비 중</p>
          </PerfCard>
        )}

        <div className="sub-head sub-head--spaced" data-reveal>
          <Stretch className="sub-head-title">{cast.cornersHeading}</Stretch>
          <p>{cast.cornersKo}</p>
        </div>
        <div className="corner-list">
          {corners.map((corner) => (
            <PerfCard as="article" className="corner-card" key={corner.name} data-reveal>
              <div className="corner-top cinema">
                <span>
                  {corner.part} · {corner.time}
                </span>
                <span>{corner.duration}</span>
              </div>
              <Stretch size="display" className="corner-en">
                {corner.nameEn}
              </Stretch>
              <h4 className="corner-ko">{corner.name}</h4>
              <p className="corner-desc">{corner.desc}</p>
              <Perforation />
              <dl className="corner-stub">
                <div>
                  <dt className="cinema">WHEN</dt>
                  <dd>{corner.when}</dd>
                </div>
                <div>
                  <dt className="cinema">HOW TO JOIN</dt>
                  <dd className={pendingClass(corner.how)}>
                    {corner.applyPoster || corner.applyUrl ? (
                      <button
                        type="button"
                        onClick={() => openApply(corners.indexOf(corner))}
                        style={{
                          font: "inherit",
                          color: "inherit",
                          textDecoration: "underline",
                          background: "none",
                          border: 0,
                          padding: 0,
                          cursor: "pointer",
                        }}
                      >
                        {corner.how}
                      </button>
                    ) : (
                      corner.how
                    )}
                  </dd>
                </div>
              </dl>
            </PerfCard>
          ))}
        </div>
      </div>

      {openIndex !== null && (
        <TeamDetail team={teams[openIndex]} index={openIndex} onClose={closeSheet} />
      )}
      {applyIndex !== null && (
        <ApplySheet corner={corners[applyIndex]} onClose={closeSheet} />
      )}
    </section>
  );
}
