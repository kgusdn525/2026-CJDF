import {
  useLayoutEffect,
  useRef,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Stretch } from "./Stretch";

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

const barcodeBars = (() => {
  const random = seeded(450);
  const bars: { y: number; h: number }[] = [];
  let y = 0;
  while (y < 96) {
    const h = random() > 0.7 ? 2.4 : random() > 0.4 ? 1.2 : 0.6;
    bars.push({ y, h });
    y += h + (random() > 0.5 ? 1.4 : 0.8);
  }
  return bars;
})();

/** 세로 방향 장식 바코드 */
export function Barcode({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`barcode ${className}`}
      viewBox="0 0 20 100"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {barcodeBars.map((bar) => (
        <rect key={bar.y} x="0" y={bar.y} width="20" height={bar.h} />
      ))}
    </svg>
  );
}

/** 빨간 펜으로 동그라미 친 듯한 손그림 강조 */
export function PenCircle({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <span className="pen-circle">
      {children}
      <svg viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true">
        <path
          pathLength={1}
          d="M38 16 C92 2 178 6 191 40 C201 70 128 86 70 80 C22 75 3 54 15 33 C26 15 84 6 140 12"
        />
      </svg>
      {note && <span className="pen-note">{note}</span>}
    </span>
  );
}

/** 1px 테두리 버튼. href가 비어 있으면 비활성 상태로 표시 */
export function ArrowLink({
  href,
  children,
  external = false,
  tone = "rose",
  pendingLabel,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  tone?: "rose" | "cream";
  pendingLabel?: string;
}) {
  if (!href) {
    return (
      <span className={`btn btn--${tone} is-disabled`} aria-disabled="true">
        <span>{children}</span>
        <span className="btn-pending">{pendingLabel}</span>
      </span>
    );
  }
  return (
    <a
      className={`btn btn--${tone}`}
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      <span>{children}</span>
      <span className="btn-arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
}

/** 티켓 절취선 (양 끝 반원 홈 포함) */
export function Perforation() {
  return <div className="perf" aria-hidden="true" />;
}

/**
 * 가로 절취선(.perf)이 있는 티켓 카드.
 * 절취선의 높이를 재서 --perf-y로 넘기면, CSS mask가 그 높이에 양 끝 반원 구멍을 뚫습니다.
 */
export function PerfCard({
  as: Tag = "div",
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const card = ref.current;
    const perf = card?.querySelector<HTMLElement>(":scope > .perf");
    if (!card || !perf) return;
    const update = () => {
      const y = perf.getBoundingClientRect().top - card.getBoundingClientRect().top;
      card.style.setProperty("--perf-y", `${y.toFixed(2)}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHead({
  no,
  label,
  title,
  kicker,
}: {
  no: string;
  label: string;
  title: string[];
  kicker: string;
}) {
  return (
    <header className="sec-head" data-reveal>
      <div className="sec-meta">
        <span>{no}</span>
        <span>{label}</span>
        <span>CJDF 2026</span>
      </div>
      <Stretch as="h2" size="display" lines={title.length} className="sec-title">
        {title.map((line, index) => (
          <span key={line}>
            {line}
            {index < title.length - 1 && <br />}
          </span>
        ))}
      </Stretch>
      <p className="sec-kicker">{kicker}</p>
    </header>
  );
}
