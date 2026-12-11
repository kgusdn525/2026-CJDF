import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";

type LightboxImage = { src: string; alt: string; label: string };
type View = { scale: number; x: number; y: number };
type Point = { x: number; y: number };
type Gesture =
  | { type: "pinch"; dist: number; mid: Point; start: View }
  | { type: "pan" | "swipe"; origin: Point; start: View; moved: boolean };

const MAX_SCALE = 4;
const RESET: View = { scale: 1, x: 0, y: 0 };
const pad = (value: number) => String(value).padStart(2, "0");

/** 전체 화면 포스터 보기: 좌우 넘기기, 두 손가락 확대, 두 번 탭 확대, 닫기 */
export function Lightbox({
  images,
  startIndex,
  onClose,
  title = "포스터 크게 보기",
}: {
  images: LightboxImage[];
  startIndex: number;
  onClose: () => void;
  title?: string;
}) {
  const [index, setIndex] = useState(startIndex);
  const [view, setView] = useState<View>(RESET);
  const [dragX, setDragX] = useState(0);
  const [gesturing, setGesturing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const viewRef = useRef(view);
  const dragRef = useRef(0);
  const indexRef = useRef(index);
  const lastTap = useRef(0);
  viewRef.current = view;
  indexRef.current = index;

  const go = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(images.length - 1, next)));
      setView(RESET);
    },
    [images.length],
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(indexRef.current + 1);
      if (event.key === "ArrowLeft") go(indexRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  const clampView = (next: View): View => {
    const stage = stageRef.current;
    if (!stage || next.scale <= 1) return RESET;
    const maxX = ((next.scale - 1) * stage.clientWidth) / 2;
    const maxY = ((next.scale - 1) * stage.clientHeight) / 2;
    return {
      scale: next.scale,
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(-maxY, Math.min(maxY, next.y)),
    };
  };

  const pinchMetrics = () => {
    const [a, b] = [...pointers.current.values()];
    return {
      dist: Math.hypot(a.x - b.x, a.y - b.y),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  };

  const startSingle = (point: Point, moved = false) => {
    gesture.current = {
      type: viewRef.current.scale > 1 ? "pan" : "swipe",
      origin: point,
      start: viewRef.current,
      moved,
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setGesturing(true);
    if (pointers.current.size === 2) {
      const { dist, mid } = pinchMetrics();
      gesture.current = { type: "pinch", dist, mid, start: viewRef.current };
      dragRef.current = 0;
      setDragX(0);
    } else if (pointers.current.size === 1) {
      startSingle({ x: event.clientX, y: event.clientY });
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const current = gesture.current;
    if (!current) return;

    if (current.type === "pinch" && pointers.current.size >= 2) {
      const { dist, mid } = pinchMetrics();
      const scale = Math.max(1, Math.min(MAX_SCALE, (current.start.scale * dist) / current.dist));
      setView(
        clampView({
          scale,
          x: current.start.x + (mid.x - current.mid.x),
          y: current.start.y + (mid.y - current.mid.y),
        }),
      );
      return;
    }
    if (current.type === "pinch") return;

    const dx = event.clientX - current.origin.x;
    const dy = event.clientY - current.origin.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) current.moved = true;

    if (current.type === "pan") {
      setView(
        clampView({ scale: current.start.scale, x: current.start.x + dx, y: current.start.y + dy }),
      );
    } else {
      const atEdge =
        (indexRef.current === 0 && dx > 0) || (indexRef.current === images.length - 1 && dx < 0);
      dragRef.current = atEdge ? dx * 0.3 : dx;
      setDragX(dragRef.current);
    }
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.delete(event.pointerId);
    const current = gesture.current;

    if (current?.type === "pinch") {
      if (viewRef.current.scale < 1.05) setView(RESET);
      const remaining = [...pointers.current.values()][0];
      if (remaining) startSingle(remaining, true);
    } else if (current) {
      if (current.type === "swipe") {
        const width = stageRef.current?.clientWidth ?? 1;
        if (dragRef.current < -width * 0.18) go(indexRef.current + 1);
        else if (dragRef.current > width * 0.18) go(indexRef.current - 1);
        dragRef.current = 0;
        setDragX(0);
      }
      if (!current.moved) {
        const now = Date.now();
        if (now - lastTap.current < 300) {
          setView(viewRef.current.scale > 1 ? RESET : { scale: 2.5, x: 0, y: 0 });
          lastTap.current = 0;
        } else {
          lastTap.current = now;
        }
      }
    }

    if (pointers.current.size === 0) {
      gesture.current = null;
      setGesturing(false);
    }
  };

  const image = images[index];
  const single = images.length === 1;

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <div className="lb-top">
        <span className="cinema lb-count">
          {single ? "" : `${pad(index + 1)} / ${pad(images.length)}`}
        </span>
        <span className="cinema lb-label">{image.label}</span>
        <button type="button" className="btn btn--cream lb-close" ref={closeRef} onClick={onClose}>
          <span>닫기</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div
        className="lb-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div
          className={`lb-track ${gesturing ? "is-gesturing" : ""}`}
          style={{ transform: `translate3d(calc(${-index * 100}% + ${dragX}px), 0, 0)` }}
        >
          {images.map((item, itemIndex) => (
            <div className="lb-slide" key={item.src} aria-hidden={itemIndex !== index}>
              <img
                src={item.src}
                alt={item.alt}
                draggable={false}
                style={
                  itemIndex === index
                    ? { transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="lb-bottom">
        {single ? (
          <p className="lb-hint-single">두 손가락으로 확대 · 두 번 탭하면 확대/축소</p>
        ) : (
          <>
            <button
              type="button"
              className="lb-nav"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label="이전 이미지"
            >
              ←
            </button>
            <p>두 손가락으로 확대 · 좌우로 넘기기</p>
            <button
              type="button"
              className="lb-nav"
              onClick={() => go(index + 1)}
              disabled={index === images.length - 1}
              aria-label="다음 이미지"
            >
              →
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
