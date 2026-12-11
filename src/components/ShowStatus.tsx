import { useEffect, useState } from "react";
import { main } from "../content";

const START = new Date(main.showStartsAt).getTime();
const END = new Date(main.showEndsAt).getTime();

const pad = (value: number) => String(value).padStart(2, "0");

/** 축제 전: 남은 시간 카운트다운 / 12월 23일 당일: NOW SHOWING / 이후: 종료 문구 */
export function ShowStatus() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Date.now() >= END) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now >= END) {
    return <p className="cinema main-now">{main.ended}</p>;
  }

  if (now >= START) {
    return (
      <p className="cinema main-now">
        <span className="rec-dot" aria-hidden="true" />
        {main.nowShowing}
      </p>
    );
  }

  const total = Math.floor((START - now) / 1000);
  const parts = [
    { value: Math.floor(total / 86400), unit: "d" },
    { value: Math.floor((total % 86400) / 3600), unit: "h" },
    { value: Math.floor((total % 3600) / 60), unit: "m" },
    { value: total % 60, unit: "s" },
  ];

  return (
    <p className="cinema main-now main-countdown" role="timer" aria-live="off">
      <span className="countdown-label">{main.countdownLabel}</span>
      <span
        className="countdown-time"
        aria-label={`축제까지 ${parts[0].value}일 ${parts[1].value}시간 ${parts[2].value}분 남음`}
      >
        {parts.map((part) => (
          <span key={part.unit} className="countdown-part" aria-hidden="true">
            <span className="countdown-num">{pad(part.value)}</span>
            <span className="countdown-unit">{part.unit}</span>
          </span>
        ))}
      </span>
    </p>
  );
}
