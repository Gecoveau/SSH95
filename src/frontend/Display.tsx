import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { animate, modes, type Mode } from "./effects";

type Options = { mode: Mode; enabled: boolean; minutes: number };
const storageKey = "ssh95.screenSaver.v1";
function read(): Options {
  try {
    const o: Options = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (
      o &&
      modes.includes(o.mode) &&
      typeof o.enabled === "boolean" &&
      Number.isInteger(o.minutes) &&
      o.minutes >= 1 &&
      o.minutes <= 60
    )
      return o;
  } catch {
    /* Disabled storage still allows a preview. */
  }
  return { mode: "3D Pipes", enabled: false, minutes: 5 };
}

export function useSaver(
  idleSeconds: (() => Promise<number>) | undefined,
  paused: boolean,
) {
  const [options, change] = useState(read);
  const [active, preview] = useState<Mode>();
  const [warning, warn] = useState("");
  function save(o: Options) {
    change(o);
    try {
      localStorage.setItem(storageKey, JSON.stringify(o));
      warn("");
    } catch {
      warn("Settings will last until you close this window.");
    }
  }
  useEffect(() => {
    if (active || paused || !options.enabled) return;
    let last = Date.now(),
      disposed = false;
    const reset = () => {
      last = Date.now();
    };
    const inputs = [
      "pointermove",
      "pointerdown",
      "keydown",
      "wheel",
      "focus",
      "blur",
      "visibilitychange",
    ];
    for (const event of inputs) window.addEventListener(event, reset, true);
    const timer = window.setInterval(async () => {
      if (
        document.hidden ||
        !document.hasFocus() ||
        Date.now() - last < options.minutes * 60000
      )
        return;
      // Embedded terminal and file views may have keyboard focus in a different frame.
      if (idleSeconds) {
        try {
          if ((await idleSeconds()) < options.minutes * 60) return;
        } catch {
          return;
        }
      } else if (document.activeElement instanceof HTMLIFrameElement) return;
      if (
        !disposed &&
        !document.hidden &&
        document.hasFocus() &&
        Date.now() - last >= options.minutes * 60000
      )
        preview(options.mode);
    }, 1000);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      for (const event of inputs)
        window.removeEventListener(event, reset, true);
    };
  }, [active, options, paused, idleSeconds]);
  return { options, save, active, preview, warning };
}

function Canvas({ mode, mini = false }: { mode: Mode; mini?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => animate(canvas.current!, mode, mini), [mode, mini]);
  return <canvas aria-label={mode} ref={canvas} />;
}
function useModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector<HTMLButtonElement>("[data-safe-focus]")?.focus();
    return () => node.close();
  }, []);
  return dialog;
}

export function Saver({ mode, stop }: { mode: Mode; stop: () => void }) {
  const modal = useModal();
  const [start] = useState(() => performance.now());
  return (
    <dialog
      className="s95-saver"
      ref={modal}
      aria-label="Screen saver"
      onCancel={(e) => {
        e.preventDefault();
        stop();
      }}
      onClick={(e) => {
        e.stopPropagation();
        stop();
      }}
      onPointerMove={(e) => {
        if (performance.now() - start > 400 && (e.movementX || e.movementY))
          stop();
      }}
      onWheel={stop}
      onKeyDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        stop();
      }}
    >
      <Canvas mode={mode} />
    </dialog>
  );
}

export function Display({
  saver,
  appearance,
  close,
  visible,
}: {
  saver: ReturnType<typeof useSaver>;
  appearance: ReactNode;
  close: () => void;
  visible: boolean;
}) {
  const [look, setLook] = useState(false);
  const [draft, edit] = useState(saver.options);
  const [minutes, wait] = useState(String(draft.minutes));
  const valid =
    Number.isInteger(Number(minutes)) &&
    Number(minutes) >= 1 &&
    Number(minutes) <= 60;
  const changed =
    draft.enabled !== saver.options.enabled ||
    draft.mode !== saver.options.mode ||
    Number(minutes) !== saver.options.minutes;
  const apply = () =>
    saver.save({ ...draft, minutes: valid ? Number(minutes) : draft.minutes });
  return (
    <>
      <div className="s95-sheet-tabs">
        <button aria-pressed={!look} onClick={() => setLook(false)}>
          Screen Saver
        </button>
        <button aria-pressed={look} onClick={() => setLook(true)}>
          Appearance
        </button>
      </div>
      {look ? (
        <div className="s95-native s95-look">{appearance}</div>
      ) : (
        <div className="s95-sheet">
          <div className="s95-monitor">
            <div>
              {visible && !saver.active && <Canvas mode={draft.mode} mini />}
            </div>
            <i />
          </div>
          <fieldset>
            <legend>Screen Saver</legend>
            <div className="s95-mode">
              <select
                aria-label="Choose screen saver"
                value={draft.mode}
                onChange={(e) =>
                  edit({ ...draft, mode: e.target.value as Mode })
                }
              >
                {modes.map((mode) => (
                  <option key={mode}>{mode}</option>
                ))}
              </select>
              <button
                className="s95-bevel"
                onClick={() => saver.preview(draft.mode)}
              >
                Preview
              </button>
            </div>
            <div className="s95-wait">
              <label>
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(e) =>
                    edit({ ...draft, enabled: e.target.checked })
                  }
                />{" "}
                Start after
              </label>
              <input
                type="number"
                aria-label="Idle minutes"
                min={1}
                max={60}
                value={minutes}
                disabled={!draft.enabled}
                onChange={(e) => wait(e.target.value)}
              />
              <span>minutes idle</span>
            </div>
            <p>
              {draft.enabled && !valid
                ? "Choose a whole number from 1 to 60."
                : "Move the mouse, tap or press a key to return."}
            </p>
          </fieldset>
          <p className="s95-hint">
            {saver.warning || "Runs inside SSH95. Your sessions stay open."}
          </p>
        </div>
      )}
      {!look && (
        <div className="s95-sheet-buttons">
          <button
            className="s95-bevel"
            disabled={draft.enabled && !valid}
            onClick={() => {
              apply();
              close();
            }}
          >
            OK
          </button>
          <button className="s95-bevel" onClick={close}>
            Cancel
          </button>
          <button
            className="s95-bevel"
            disabled={!changed || (draft.enabled && !valid)}
            onClick={apply}
          >
            Apply
          </button>
        </div>
      )}
    </>
  );
}

export function ShutDown({
  quit,
  cancel,
}: {
  quit: () => Promise<void>;
  cancel: () => void;
}) {
  const modal = useModal();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function confirm() {
    if (busy) return;
    setBusy(true);
    try {
      await quit();
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }
  return (
    <dialog
      ref={modal}
      className="s95-quit"
      aria-labelledby="s95-quit-heading"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) cancel();
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="s95-title">
        <Icon name="power" />
        <span id="s95-quit-heading">Shut Down SSH95</span>
      </div>
      <div className="s95-quit-body">
        <Brand />
        <div>
          <strong>Close SSH95?</strong>
          <p>
            Open sessions will disconnect. Your servers and containers will keep
            running.
          </p>
          {failed && (
            <p role="alert">
              SSH95 could not close. Use Quit in the system tray.
            </p>
          )}
        </div>
      </div>
      <div className="s95-sheet-buttons">
        <button className="s95-bevel" disabled={busy} onClick={confirm}>
          {busy ? "Closing…" : "Shut Down"}
        </button>
        <button
          className="s95-bevel"
          data-safe-focus
          disabled={busy}
          onClick={cancel}
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
}
