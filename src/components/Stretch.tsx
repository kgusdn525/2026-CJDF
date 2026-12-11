import type { CSSProperties, ElementType, HTMLAttributes } from "react";

type StretchSize = "hero" | "display" | "title" | "caption";

type StretchProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** 늘림 단계: CSS 변수 --sy-hero / --sy-display / --sy-title / --sy-caption 으로 조절 */
  size?: StretchSize;
  /** 줄 수: 늘어난 높이만큼 아래 여백을 계산하는 데 사용 */
  lines?: number;
};

/** Mango Grotesque 전용 텍스트. 위를 기준으로 세로로 늘리고, 늘어난 만큼 아래 여백을 확보합니다. */
export function Stretch({
  as: Tag = "span",
  size = "title",
  lines = 1,
  className = "",
  style,
  ...rest
}: StretchProps) {
  return (
    <Tag
      className={`stretch stretch--${size} ${className}`}
      style={{ "--lines": lines, ...style } as CSSProperties}
      {...rest}
    />
  );
}
