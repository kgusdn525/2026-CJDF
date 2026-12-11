import { useRef, useState, type KeyboardEvent } from "react";
import { isPending, schedule, timeline, type TimelineItem } from "../content";
import { SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";
import { LotteryEntry } from "./LotteryEntry";

/** 타임라인 공개 여부 (공개 시 true로 변경) */
const SHOW_TIMELINE = false;

export function Timeline() {
  const [activeId, setActiveId] = useState(timeline.tabs[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = timeline.tabs.findIndex((tab) => tab.id === activeId);
  const tab = timeline.tabs[activeIndex];

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = (activeIndex + step + timeline.tabs.length) % timeline.tabs.length;
    setActiveId(timeline.tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="section section--rose" id="timeline">
      <div className="container">
        <SectionHead {...timeline} />

        {SHOW_TIMELINE ? (
          <>
            <div
              className="tl-tabs"
              role="tablist"
              aria-label="일정 선택"
              onKeyDown={onKeyDown}
              data-reveal
            >
              {timeline.tabs.map((item, index) => (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={item.id === activeId}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={item.id === activeId ? 0 : -1}
                  className={item.id === activeId ? "is-active" : ""}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div
              className="tl-panel"
              role="tabpanel"
              id={`panel-${tab.id}`}
              aria-labelledby={`tab-${tab.id}`}
              key={tab.id}
            >
              <div className="tl-head">
                <Stretch className="tl-head-title">{tab.titleEn}</Stretch>
                <p className="tl-head-meta">
                  <span>{tab.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{schedule.festival.place}</span>
                </p>
              </div>

              <ol className="tl-list">
                {tab.items.map((item: TimelineItem, index) => (
                  <li
                    key={`${item.time}-${index}`}
                    className={item.tag ? `tl-item tl-item--${item.tag}` : "tl-item"}
                  >
                    <Stretch className={`tl-time ${isPending(item.time) ? "is-pending" : ""}`}>
                      {item.time}
                    </Stretch>
                    <span className="tl-dot" aria-hidden="true" />
                    <div className="tl-body">
                      <p className="tl-title">
                        {item.title}
                        {item.tag && (
                          <span className={`tl-tag tl-tag--${item.tag}`}>
                            {timeline.tagLabels[item.tag]}
                          </span>
                        )}
                      </p>
                      {item.note && (
                        <p className={`tl-note ${isPending(item.note) ? "is-pending" : ""}`}>
                          {item.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              <p className="tl-legend">
                <span>
                  <span className="tl-tag tl-tag--lottery">경품</span> 경품 추첨
                </span>
                <span>
                  <span className="tl-tag tl-tag--join">참여형</span> 참여형 코너
                </span>
              </p>
            </div>
            <p className="small-note">{schedule.note}</p>
          </>
        ) : (
          <div
            className="tl-panel"
            data-reveal
            style={{ textAlign: "center", padding: "44px 20px" }}
          >
            <p className="cinema" style={{ fontSize: "13px", opacity: 0.65, marginBottom: "6px" }}>
              COMING SOON
            </p>
            <p style={{ fontSize: "17px", fontWeight: 700 }}>시간표를 짜는 중이에요</p>
          </div>
        )}

        <LotteryEntry />
      </div>
    </section>
  );
}
