import {
  useState,
  useRef,
  useLayoutEffect,
  type ReactNode,
  type PointerEvent,
} from "react";
import { Icon, type Glyph } from "./Icon";
export type WindowId =
  "explorer" | "session" | "preview" | "settings" | "picker" | "help";
type Rect = { x: number; y: number; w: number; h: number };
function clamp(r: Rect, area: HTMLElement) {
  const w = Math.min(area.clientWidth, Math.max(320, r.w)),
    h = Math.min(area.clientHeight, Math.max(180, r.h));
  return {
    w,
    h,
    x: Math.max(0, Math.min(r.x, area.clientWidth - w)),
    y: Math.max(0, Math.min(r.y, area.clientHeight - h)),
  };
}
export function Window({
  id,
  title,
  icon,
  z,
  front,
  hidden,
  onFocus,
  onClose,
  onMin,
  children,
  large,
}: {
  id: WindowId;
  title: string;
  icon: Glyph;
  z: number;
  front: boolean;
  hidden: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMin: () => void;
  children: ReactNode;
  large?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<Rect>();
  const [max, setMax] = useState(false);
  useLayoutEffect(() => {
    const area = frame.current!.parentElement!;
    const observer = new ResizeObserver(() =>
      setRect((old) => (old ? clamp(old, area) : old)),
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, []);
  function drag(e: PointerEvent<HTMLDivElement>, resize = false) {
    if (e.button !== 0 || max || (e.target as HTMLElement).closest("button"))
      return;
    const win = frame.current!,
      area = win.parentElement!;
    if (area.clientWidth <= 640) return;
    const grip = e.currentTarget,
      x = e.clientX,
      y = e.clientY;
    const start = {
      x: win.offsetLeft,
      y: win.offsetTop,
      w: win.offsetWidth,
      h: win.offsetHeight,
    };
    grip.setPointerCapture(e.pointerId);
    grip.onpointermove = (m) => {
      const dx = m.clientX - x,
        dy = m.clientY - y;
      setRect(
        clamp(
          resize
            ? {
                ...start,
                w: Math.min(area.clientWidth - start.x, start.w + dx),
                h: Math.min(area.clientHeight - start.y, start.h + dy),
              }
            : { ...start, x: start.x + dx, y: start.y + dy },
          area,
        ),
      );
    };
    grip.onlostpointercapture = () => {
      grip.onpointermove = null;
    };
  }
  const toggle = () => setMax((v) => !v);
  return (
    <div
      role="region"
      aria-label={title}
      ref={frame}
      hidden={hidden}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
      className={[
        "s95-window",
        "s95-" + id,
        front ? "s95-front" : "",
        max ? "s95-max" : "",
        large ? "s95-large" : "",
      ].join(" ")}
      style={{
        zIndex: z,
        ...(rect
          ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h }
          : {}),
      }}
    >
      <div
        className="s95-title"
        onPointerDown={(e) => drag(e)}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) toggle();
        }}
      >
        <Icon name={icon} />
        <span>{title}</span>
        <button aria-label="Minimize" title="Minimize" onClick={onMin}>
          <i className="s95-min" />
        </button>
        <button
          aria-label={max ? "Restore" : "Maximize"}
          title={max ? "Restore" : "Maximize"}
          onClick={toggle}
        >
          <i className={max ? "s95-restore" : "s95-square"} />
        </button>
        <button aria-label="Close" title="Close" onClick={onClose}>
          <i className="s95-cross" />
        </button>
      </div>
      {children}
      {!max && (
        <div className="s95-corner" onPointerDown={(e) => drag(e, true)} />
      )}
    </div>
  );
}
