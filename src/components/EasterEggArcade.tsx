import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type GameId = "menu" | "clap" | "scratch" | "catch";
type PlayableGameId = "clap" | "scratch" | "catch";

interface ClearRecord {
  gameTitle: string;
  detail: string;
  clearedAt: string;
}

type AttemptsMap = Record<PlayableGameId, number>;

const MAX_ATTEMPTS = 3;
const STORAGE_ATTEMPTS_KEY = "cjdf2026_ee_attempts_v2";
const STORAGE_CLEAR_KEY = "cjdf2026_ee_clear_v2";

/* ============================================================================
   3중 영구 저장 유틸 (localStorage + Cookie + window.name)
   ============================================================================ */
function readPersistentValue(key: string): string | null {
  try {
    const ls = window.localStorage.getItem(key);
    if (ls) return ls;
  } catch {
    // localStorage 차단 환경
  }

  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]*)`));
    if (match) return decodeURIComponent(match[1]);
  } catch {
    // cookie 차단 환경
  }

  try {
    if (window.name && window.name.startsWith("{")) {
      const parsed = JSON.parse(window.name);
      if (parsed[key]) return String(parsed[key]);
    }
  } catch {
    // 무시
  }

  return null;
}

function writePersistentValue(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // 무시
  }

  try {
    if (value === null) {
      document.cookie = `${key}=; path=/; max-age=0; SameSite=Lax`;
    } else {
      document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=2592000; SameSite=Lax`;
    }
  } catch {
    // 무시
  }

  try {
    const current =
      window.name && window.name.startsWith("{") ? JSON.parse(window.name) : {};
    if (value === null) delete current[key];
    else current[key] = value;
    window.name = JSON.stringify(current);
  } catch {
    // 무시
  }
}

function loadAttempts(): AttemptsMap {
  try {
    const raw = readPersistentValue(STORAGE_ATTEMPTS_KEY);
    if (!raw) return { clap: 0, scratch: 0, catch: 0 };
    const parsed = JSON.parse(raw);
    return {
      clap: Math.min(MAX_ATTEMPTS, Math.max(0, Number(parsed.clap) || 0)),
      scratch: Math.min(MAX_ATTEMPTS, Math.max(0, Number(parsed.scratch) || 0)),
      catch: Math.min(MAX_ATTEMPTS, Math.max(0, Number(parsed.catch) || 0)),
    };
  } catch {
    return { clap: 0, scratch: 0, catch: 0 };
  }
}

function saveAttempts(next: AttemptsMap) {
  writePersistentValue(STORAGE_ATTEMPTS_KEY, JSON.stringify(next));
}

function loadSavedClear(): ClearRecord | null {
  try {
    const raw = readPersistentValue(STORAGE_CLEAR_KEY);
    return raw ? (JSON.parse(raw) as ClearRecord) : null;
  } catch {
    return null;
  }
}

function saveClearRecord(rec: ClearRecord | null) {
  writePersistentValue(STORAGE_CLEAR_KEY, rec ? JSON.stringify(rec) : null);
}

function formatNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/* ============================================================================
   Web Audio 기반 인디 게임 효과음 (외부 음원 파일 불필요)
   ============================================================================ */
function useGameSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (freq: number, type: OscillatorType = "sine", duration = 0.14, gainVal = 0.08, delay = 0) => {
      if (!enabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!ctxRef.current) ctxRef.current = new AudioCtx();
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") ctx.resume();

        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      } catch {
        // 오디오 차단 환경 무시
      }
    },
    [enabled],
  );

  return {
    tap: () => playTone(523.25, "sine", 0.1, 0.07),
    countTick: () => playTone(440, "sine", 0.09, 0.06),
    countGo: () => playTone(880, "triangle", 0.14, 0.09),
    clap: () => {
      playTone(180, "triangle", 0.09, 0.14);
      playTone(680, "sine", 0.08, 0.08, 0.02);
    },
    catchGood: () => {
      playTone(587.33, "sine", 0.1, 0.07);
      playTone(880, "sine", 0.14, 0.07, 0.05);
    },
    combo: () => {
      playTone(659.25, "sine", 0.09, 0.08);
      playTone(987.77, "sine", 0.12, 0.08, 0.04);
      playTone(1318.5, "sine", 0.18, 0.08, 0.08);
    },
    catchBad: () => {
      playTone(190, "sawtooth", 0.18, 0.07);
      playTone(145, "sawtooth", 0.22, 0.07, 0.07);
    },
    win: () => {
      playTone(523.25, "sine", 0.18, 0.09, 0);
      playTone(659.25, "sine", 0.18, 0.09, 0.1);
      playTone(783.99, "sine", 0.22, 0.09, 0.2);
      playTone(1046.5, "sine", 0.4, 0.1, 0.32);
    },
  };
}

/* ============================================================================
   1. CLAP! 12.23 (정밀 타이밍 + 9.5초 이후 필름 암전 블라인드)
   ============================================================================ */
function ClapGame({
  remaining,
  onConsumeAttempt,
  onClear,
  sfx,
}: {
  remaining: number;
  onConsumeAttempt: () => void;
  onClear: (rec: ClearRecord) => void;
  sfx: ReturnType<typeof useGameSound>;
}) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ time: number; diff: number; win: boolean } | null>(null);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  const TARGET = 12.23;
  const TOLERANCE = 0.02;

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed * 1000;

    const tick = (now: number) => {
      const sec = ((now - startRef.current) / 1000) % 20;
      setElapsed(sec);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running]);

  const handleAction = () => {
    if (!running) {
      if (remaining <= 0) return;
      sfx.tap();
      onConsumeAttempt();
      setResult(null);
      setElapsed(0);
      setRunning(true);
      return;
    }

    sfx.clap();
    cancelAnimationFrame(rafRef.current);
    setRunning(false);
    const fixed = Number(elapsed.toFixed(2));
    const diff = Number((fixed - TARGET).toFixed(2));
    const win = Math.abs(diff) <= TOLERANCE;
    if (win) sfx.win();
    setResult({ time: fixed, diff, win });
  };

  const isFogged = running && elapsed >= 9.5;
  const exhausted = !running && remaining <= 0;

  return (
    <div className="ro-game-split">
      <div className={`ro-slate ${!running && result ? "is-closed" : ""}`}>
        <div className="ro-slate-top" />
        <div className="ro-slate-inner">
          <div className="ro-slate-meta">
            <span>
              SCENE 12-23 · 남은 기회 {remaining}/{MAX_ATTEMPTS}
            </span>
            <span>{result ? "CUT!" : running ? "ROLLING..." : "STANDBY"}</span>
          </div>
          <div className={`ro-slate-clock ${isFogged ? "is-fogged" : ""}`}>
            {isFogged ? "??.??s" : `${elapsed.toFixed(2).padStart(5, "0")}s`}
          </div>
          <p className="ro-slate-hint">
            {isFogged
              ? "필름 암전이 시작되었습니다! 속으로 박자를 세어 멈추세요"
              : "목표: 12.23s (±0.02s) · 9.5초부터 숫자가 가려집니다"}
          </p>
        </div>
      </div>

      <div className="ro-game-side">
        {result ? (
          <div className={`ro-panel-card ${result.win ? "is-win" : ""}`}>
            {result.win ? (
              <>
                <span className="ro-badge">PERFECT TAKE</span>
                <h3>{result.time.toFixed(2)}s 성공!</h3>
                <p>
                  오차{" "}
                  {result.diff === 0
                    ? "0.00"
                    : `${result.diff > 0 ? "+" : ""}${result.diff.toFixed(2)}`}
                  초로 완벽하게 맞췄습니다.
                </p>
                <button
                  type="button"
                  className="ro-pill-btn ro-pill-btn--accent"
                  onClick={() =>
                    onClear({
                      gameTitle: "CLAP! 12.23",
                      detail: `정밀 기록 ${result.time.toFixed(2)}초 (오차 ${result.diff >= 0 ? "+" : ""}${result.diff.toFixed(2)}초)`,
                      clearedAt: formatNow(),
                    })
                  }
                >
                  인증 티켓 발급받기 →
                </button>
              </>
            ) : (
              <>
                <span className="ro-badge">
                  NG TAKE · 남은 기회 {remaining}/{MAX_ATTEMPTS}
                </span>
                <h3>{result.time.toFixed(2)}s</h3>
                <p>
                  {exhausted
                    ? "이 게임의 도전 기회 3회를 모두 사용했습니다."
                    : `목표와 ${Math.abs(result.diff).toFixed(2)}초 차이났습니다.`}
                </p>
                <button
                  type="button"
                  className="ro-pill-btn ro-pill-btn--accent"
                  disabled={exhausted}
                  onClick={handleAction}
                >
                  {exhausted ? "도전 기회 소진" : `다시 촬영하기 (${remaining}회 남음)`}
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="ro-panel-card">
            <span className="ro-badge">
              CHANCE {remaining} / {MAX_ATTEMPTS}
            </span>
            <h3>12.23초에 슬레이트 내리기</h3>
            <p>
              {exhausted
                ? "이 기기에서 도전 가능한 3회 기회를 모두 사용했습니다."
                : "9.5초 이후 영사실 조명이 꺼집니다. 시작을 누르면 기회 1회가 차감됩니다."}
            </p>
            <button
              type="button"
              className="ro-pill-btn ro-pill-btn--accent"
              disabled={exhausted}
              onClick={handleAction}
            >
              {running
                ? "CLAP! 지금 정지"
                : exhausted
                  ? "도전 기회 소진"
                  : `ACTION! 시작하기 (${remaining}회 남음)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. SCRATCH TICKET (희귀 당첨 확률 12% · 기기당 3매 제한)
   ============================================================================ */
const TICKET_ICONS = ["🎬", "🍿", "🎟️", "🎞️"];

function rollScratchTicket(): { items: string[]; win: boolean } {
  if (Math.random() < 0.12) {
    return { items: ["🎬", "🎬", "🎬"], win: true };
  }
  const a = TICKET_ICONS[Math.floor(Math.random() * TICKET_ICONS.length)];
  const b = TICKET_ICONS[Math.floor(Math.random() * TICKET_ICONS.length)];
  let c = TICKET_ICONS[Math.floor(Math.random() * TICKET_ICONS.length)];
  if (a === b && b === c) {
    c = TICKET_ICONS[(TICKET_ICONS.indexOf(a) + 1) % TICKET_ICONS.length];
  }
  return { items: [a, b, c], win: false };
}

function ScratchGame({
  remaining,
  onConsumeAttempt,
  onClear,
  sfx,
}: {
  remaining: number;
  onConsumeAttempt: () => void;
  onClear: (rec: ClearRecord) => void;
  sfx: ReturnType<typeof useGameSound>;
}) {
  const [round, setRound] = useState(0);
  const [ticket, setTicket] = useState(() => rollScratchTicket());
  const [revealed, setRevealed] = useState(false);
  const [startedCurrent, setStartedCurrent] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const consumedRoundRef = useRef(false);

  const locked = !startedCurrent && remaining <= 0;

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#d2c4b4");
    grad.addColorStop(0.5, "#e8ddd0");
    grad.addColorStop(1, "#bfb09f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(28, 25, 24, 0.65)";
    ctx.font = "700 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      locked ? "티켓 3장을 모두 사용했습니다" : "손가락으로 문질러 긁어보세요",
      canvas.width / 2,
      canvas.height / 2 + 5,
    );
  }, [locked]);

  useEffect(() => {
    paintFoil();
  }, [round, paintFoil]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed || locked) return;

    if (!consumedRoundRef.current) {
      consumedRoundRef.current = true;
      setStartedCurrent(true);
      onConsumeAttempt();
    }

    const rect = canvas.getBoundingClientRect();
    const isPortraitRotated = window.innerHeight > window.innerWidth;

    const normX = isPortraitRotated
      ? (clientY - rect.top) / rect.height
      : (clientX - rect.left) / rect.width;
    const normY = isPortraitRotated
      ? 1 - (clientX - rect.left) / rect.width
      : (clientY - rect.top) / rect.height;

    const x = normX * canvas.width;
    const y = normY * canvas.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) transparent++;
    }
    if (transparent / (pixels.length / 16) > 0.52) {
      setRevealed(true);
      if (ticket.win) sfx.win();
      else sfx.tap();
    }
  };

  const nextTicket = () => {
    if (remaining <= 0) return;
    sfx.tap();
    consumedRoundRef.current = false;
    setStartedCurrent(false);
    setRound((r) => r + 1);
    setTicket(rollScratchTicket());
    setRevealed(false);
  };

  return (
    <div className="ro-game-split">
      <div className="ro-scratch-box">
        {!locked && (
          <div className="ro-scratch-symbols">
            {ticket.items.map((sym, idx) => (
              <span key={idx}>{sym}</span>
            ))}
          </div>
        )}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={340}
            height={150}
            className="ro-scratch-canvas"
            onPointerDown={(e) => {
              drawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
          />
        )}
      </div>

      <div className="ro-game-side">
        <div className={`ro-panel-card ${revealed && ticket.win ? "is-win" : ""}`}>
          {!revealed ? (
            <>
              <span className="ro-badge">
                TICKETS {remaining} / {MAX_ATTEMPTS}
              </span>
              <h3>🎬 슬레이트 3개 매칭</h3>
              <p>
                {locked
                  ? "이 기기에서 발급된 스크래치 티켓 3장을 모두 소진했습니다."
                  : "은박을 긁기 시작하면 티켓 1장이 사용됩니다. 🎬 3개가 나오면 당첨!"}
              </p>
            </>
          ) : ticket.win ? (
            <>
              <span className="ro-badge">RARE JACKPOT</span>
              <h3>트리플 슬레이트 당첨!</h3>
              <p>낮은 확률을 뚫고 비밀 영사 티켓을 획득했습니다.</p>
              <button
                type="button"
                className="ro-pill-btn ro-pill-btn--accent"
                onClick={() =>
                  onClear({
                    gameTitle: "SCRATCH TICKET",
                    detail: "희귀 티켓 🎬🎬🎬 당첨 성공",
                    clearedAt: formatNow(),
                  })
                }
              >
                인증 티켓 발급받기 →
              </button>
            </>
          ) : (
            <>
              <span className="ro-badge">
                TRY AGAIN · 남은 티켓 {remaining}/{MAX_ATTEMPTS}
              </span>
              <h3>꽝!</h3>
              <p>
                {remaining <= 0
                  ? "남은 스크래치 티켓이 없습니다."
                  : "아쉽게도 그림이 일치하지 않았습니다."}
              </p>
              <button
                type="button"
                className="ro-pill-btn ro-pill-btn--accent"
                disabled={remaining <= 0}
                onClick={nextTicket}
              >
                {remaining <= 0 ? "티켓 모두 소진" : `새 티켓 꺼내기 (${remaining}장 남음)`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. CATCH THE REEL (3초 카운트다운 + 25초 아케이드 · 목표 3,000점)
   ============================================================================ */
interface DropItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  emoji: string;
  points: number;
}

function CatchGame({
  remaining,
  onConsumeAttempt,
  onClear,
  sfx,
}: {
  remaining: number;
  onConsumeAttempt: () => void;
  onClear: (rec: ClearRecord) => void;
  sfx: ReturnType<typeof useGameSound>;
}) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<DropItem[]>([]);
  const [hurtFlash, setHurtFlash] = useState(false);

  const basketRef = useRef(50);
  basketRef.current = basketX;
  const timeLeftRef = useRef(25);
  timeLeftRef.current = timeLeft;
  const comboRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const GOAL = 3000;

  const startGame = () => {
    if (remaining <= 0 || countdown !== null) return;
    sfx.countTick();
    onConsumeAttempt();
    setScore(0);
    setCombo(0);
    comboRef.current = 0;
    setTimeLeft(25);
    timeLeftRef.current = 25;
    setItems([]);
    setFinished(false);
    setPlaying(false);
    setCountdown(3);
  };

  // 3초 카운트다운 진행 후 본 게임 시작
  useEffect(() => {
    if (countdown === null) return;

    const timer = window.setTimeout(() => {
      if (countdown > 1) {
        sfx.countTick();
        setCountdown(countdown - 1);
      } else {
        sfx.countGo();
        setCountdown(null);
        setPlaying(true);
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [countdown, sfx]);

  useEffect(() => {
    if (!playing) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPlaying(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    let nextId = 1;
    const spawner = window.setInterval(() => {
      const isRush = timeLeftRef.current <= 12;
      const pool = [
        { emoji: "🍿", points: 150, speedBoost: 0 },
        { emoji: "🎞️", points: 300, speedBoost: 0.35 },
        { emoji: "🎟️", points: 600, speedBoost: 0.85 },
        { emoji: "❌", points: -500, speedBoost: 0.3 },
        { emoji: "❌", points: -500, speedBoost: 0.45 },
        { emoji: "💥", points: -800, speedBoost: 0.7 },
      ];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const baseSpeed = isRush ? 3.1 : 2.5;

      setItems((prev) => [
        ...prev,
        {
          id: nextId++,
          x: 7 + Math.random() * 86,
          y: 0,
          speed: baseSpeed + pick.speedBoost + Math.random() * 1.4,
          emoji: pick.emoji,
          points: pick.points,
        },
      ]);
    }, 240);

    let raf = 0;
    const loop = () => {
      setItems((prev) => {
        const next: DropItem[] = [];
        let delta = 0;
        let hitBad = false;
        let gotComboBonus = false;

        for (const item of prev) {
          const ny = item.y + item.speed;
          if (ny >= 79 && ny <= 93 && Math.abs(item.x - basketRef.current) <= 7.5) {
            if (item.points < 0) {
              delta += item.points;
              hitBad = true;
              comboRef.current = 0;
            } else {
              comboRef.current += 1;
              let bonus = 0;
              if (comboRef.current % 5 === 0) {
                bonus = 250;
                gotComboBonus = true;
              }
              delta += item.points + bonus;
            }
            continue;
          }
          if (ny < 103) next.push({ ...item, y: ny });
        }

        if (delta !== 0) {
          setCombo(comboRef.current);
          if (hitBad) {
            sfx.catchBad();
            setHurtFlash(true);
            setTimeout(() => setHurtFlash(false), 180);
          } else if (gotComboBonus) {
            sfx.combo();
          } else {
            sfx.catchGood();
          }
          setScore((s) => Math.max(0, s + delta));
        }
        return next;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
      cancelAnimationFrame(raf);
    };
  }, [playing, sfx]);

  const moveByPointer = (clientX: number, clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const isPortraitRotated = window.innerHeight > window.innerWidth;
    const pct = isPortraitRotated
      ? ((clientY - rect.top) / rect.height) * 100
      : ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(7, Math.min(93, pct)));
  };

  const won = score >= GOAL;
  const exhausted = !playing && countdown === null && remaining <= 0;
  const isRush = playing && timeLeft <= 12;
  const canMove = playing || countdown !== null;

  useEffect(() => {
    if (finished && won) sfx.win();
  }, [finished, won, sfx]);

  return (
    <div className="ro-game-split">
      <div
        ref={areaRef}
        className={`ro-arena ${hurtFlash ? "is-hurt" : ""} ${isRush ? "is-rush" : ""}`}
        onPointerMove={(e) => canMove && moveByPointer(e.clientX, e.clientY)}
        onPointerDown={(e) => canMove && moveByPointer(e.clientX, e.clientY)}
      >
        <div className="ro-arena-hud">
          <span>
            {countdown !== null
              ? `READY ${countdown}s`
              : isRush
                ? `🔥 RUSH ${timeLeft}s`
                : `TIME ${timeLeft}s`}{" "}
            · 기회 {remaining}/{MAX_ATTEMPTS}
          </span>
          <span>
            {combo >= 2 && <em className="ro-combo-tag">{combo} COMBO! </em>}
            <strong>{score.toLocaleString()}</strong> / {GOAL.toLocaleString()}
          </span>
        </div>

        {countdown !== null && (
          <div className="ro-arena-cover ro-arena-cover--countdown">
            <div className="ro-countdown-num">{countdown}</div>
            <p>카메라 위치를 미리 잡아주세요!</p>
          </div>
        )}

        {!playing && !finished && countdown === null && (
          <div className="ro-arena-cover">
            <p>🍿 +150 · 🎞️ +300 · 🎟️ +600 (5연속 콤보 +250)</p>
            <p>❌ -500 · 💥 -800 (피하세요!)</p>
            <button
              type="button"
              className="ro-pill-btn ro-pill-btn--accent"
              disabled={exhausted}
              onClick={startGame}
            >
              {exhausted ? "도전 기회 소진" : `촬영 시작 (${remaining}회 남음)`}
            </button>
          </div>
        )}

        {items.map((it) => (
          <span key={it.id} className="ro-drop" style={{ left: `${it.x}%`, top: `${it.y}%` }}>
            {it.emoji}
          </span>
        ))}

        <div className="ro-boat" style={{ left: `${basketX}%` }}>
          🎥
        </div>
      </div>

      <div className="ro-game-side">
        <div className={`ro-panel-card ${finished && won ? "is-win" : ""}`}>
          {!finished ? (
            <>
              <span className="ro-badge">
                CHANCE {remaining} / {MAX_ATTEMPTS}
              </span>
              <h3>25초 안에 3,000점 돌파</h3>
              <p>
                {exhausted
                  ? "이 기기에서 도전 가능한 3회 기회를 모두 사용했습니다."
                  : countdown !== null
                    ? "3초 카운트다운 후 곧바로 필름이 떨어집니다!"
                    : "시작 후 3초 카운트다운 뒤 시작됩니다. 5연속 획득 시 +250 보너스!"}
              </p>
            </>
          ) : won ? (
            <>
              <span className="ro-badge">LEGEND CLEAR</span>
              <h3>{score.toLocaleString()}점 달성!</h3>
              <p>목표 점수 3,000점을 훌쩍 돌파했습니다.</p>
              <button
                type="button"
                className="ro-pill-btn ro-pill-btn--accent"
                onClick={() =>
                  onClear({
                    gameTitle: "CATCH THE REEL",
                    detail: `아케이드 ${score.toLocaleString()}점 돌파`,
                    clearedAt: formatNow(),
                  })
                }
              >
                인증 티켓 발급받기 →
              </button>
            </>
          ) : (
            <>
              <span className="ro-badge">
                FAILED · 남은 기회 {remaining}/{MAX_ATTEMPTS}
              </span>
              <h3>
                {score.toLocaleString()}점 (목표 {GOAL.toLocaleString()}점)
              </h3>
              <p>
                {exhausted
                  ? "이 게임의 도전 기회 3회를 모두 사용했습니다."
                  : `${(GOAL - score).toLocaleString()}점이 부족했습니다. 다시 도전해 보세요!`}
              </p>
              <button
                type="button"
                className="ro-pill-btn ro-pill-btn--accent"
                disabled={exhausted}
                onClick={startGame}
              >
                {exhausted ? "도전 기회 소진" : `다시 도전하기 (${remaining}회 남음)`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   메인 이스터에그 컨트롤러 (StrictMode 방어 3회 제한 + 디졸브 전환)
   ============================================================================ */
export function EasterEggArcade() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [game, setGame] = useState<GameId>("menu");
  const attemptsRef = useRef<AttemptsMap>(loadAttempts());
  const [attemptsUsed, setAttemptsUsed] = useState<AttemptsMap>(() => attemptsRef.current);
  const [savedClear, setSavedClear] = useState<ClearRecord | null>(() => loadSavedClear());
  const [clearRecord, setClearRecord] = useState<ClearRecord | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [toast, setToast] = useState("");
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 800,
    h: typeof window !== "undefined" ? window.innerHeight : 400,
  }));

  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number>(0);
  const toastTimerRef = useRef<number>(0);
  const closeTimerRef = useRef<number>(0);
  const resetTapRef = useRef(0);
  const pushedRef = useRef(false);

  const sfx = useGameSound(soundOn);

  const consumeAttempt = useCallback((gameKey: PlayableGameId) => {
    const current = loadAttempts();
    const base = Math.max(attemptsRef.current[gameKey], current[gameKey]);
    const next: AttemptsMap = {
      ...current,
      [gameKey]: Math.min(MAX_ATTEMPTS, base + 1),
    };
    attemptsRef.current = next;
    saveAttempts(next);
    setAttemptsUsed(next);
  }, []);

  const handleGameClear = useCallback((rec: ClearRecord) => {
    setClearRecord(rec);
    setSavedClear(rec);
    saveClearRecord(rec);
  }, []);

  // 제작자 테스트용: 타이틀 배지 5회 연타 시 기회 초기화
  const handleSecretResetTap = () => {
    resetTapRef.current += 1;
    if (resetTapRef.current >= 5) {
      resetTapRef.current = 0;
      const fresh: AttemptsMap = { clap: 0, scratch: 0, catch: 0 };
      attemptsRef.current = fresh;
      setAttemptsUsed(fresh);
      saveAttempts(fresh);
      setSavedClear(null);
      saveClearRecord(null);
      sfx.win();
      setToast("테스트 초기화 완료: 모든 게임 기회 3/3 복구됨");
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(""), 2000);
    }
  };

  // 뷰포트 크기 실시간 추적
  useEffect(() => {
    const syncSize = () => {
      const w = document.documentElement.clientWidth || window.innerWidth;
      const h = document.documentElement.clientHeight || window.innerHeight;
      setViewport({ w, h });
    };
    syncSize();
    window.addEventListener("resize", syncSize);
    window.addEventListener("orientationchange", syncSize);
    window.visualViewport?.addEventListener("resize", syncSize);
    return () => {
      window.removeEventListener("resize", syncSize);
      window.removeEventListener("orientationchange", syncSize);
      window.visualViewport?.removeEventListener("resize", syncSize);
    };
  }, [open]);

  const openArcade = useCallback(() => {
    clearTimeout(closeTimerRef.current);
    const loaded = loadAttempts();
    attemptsRef.current = loaded;
    setAttemptsUsed(loaded);
    setSavedClear(loadSavedClear());
    setToast("");
    setGame("menu");
    setClearRecord(null);

    const w = document.documentElement.clientWidth || window.innerWidth;
    const h = document.documentElement.clientHeight || window.innerHeight;
    setViewport({ w, h });

    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      orientation?.lock?.("landscape")?.catch(() => {});
    } catch {
      // iOS Safari 등 미지원 환경은 자동 90도 회전으로 처리
    }

    if (!pushedRef.current) {
      history.pushState({ cjdfEasterEgg: true }, "", location.href);
      pushedRef.current = true;
    }

    setOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  }, []);

  const closeArcade = useCallback(() => {
    try {
      screen.orientation?.unlock?.();
    } catch {
      // 무시
    }

    setVisible(false);
    if (pushedRef.current) {
      pushedRef.current = false;
      history.back();
    }

    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setGame("menu");
      setClearRecord(null);
    }, 360);
  }, []);

  // 푸터 내 'CJDF 2026' 타이틀 7번 연속 터치 감지
  useEffect(() => {
    const TARGET_TAPS = 7;

    const footerEl = document.querySelector("footer, .footer");
    if (footerEl) {
      footerEl.querySelectorAll<HTMLElement>("*").forEach((el) => {
        if ((el.textContent || "").trim().replace(/\s+/g, " ") === "CJDF 2026") {
          el.style.userSelect = "none";
          el.style.webkitUserSelect = "none";
        }
      });
    }

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;

      const inFooter = target.closest("footer, .footer");
      if (!inFooter) return;

      let cur: Element | null = target;
      let matched = false;
      while (cur && cur !== inFooter) {
        const text = (cur.textContent || "").trim().replace(/\s+/g, " ");
        if (text === "CJDF 2026") {
          matched = true;
          break;
        }
        cur = cur.parentElement;
      }
      if (!matched) return;

      tapCountRef.current += 1;
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = window.setTimeout(() => {
        tapCountRef.current = 0;
      }, 1800);

      const remaining = TARGET_TAPS - tapCountRef.current;
      if (remaining > 0 && remaining <= 4) {
        setToast(`비밀 영사실 입장까지 ${remaining}번 남았습니다...`);
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => setToast(""), 1500);
      } else if (remaining <= 0) {
        tapCountRef.current = 0;
        openArcade();
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [openArcade]);

  // 뒤로가기 연동
  useEffect(() => {
    const onPopState = () => {
      if (pushedRef.current) {
        pushedRef.current = false;
        setVisible(false);
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = window.setTimeout(() => {
          setOpen(false);
          setGame("menu");
          setClearRecord(null);
        }, 360);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // 열림 시 배경 스크롤 + iOS 사파리 바운스 스크롤 잠금
  useEffect(() => {
    if (!open) return;

    const scrollY = window.scrollY;
    const prevBodyStyle = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
      overscrollBehavior: document.body.style.overscrollBehavior,
    };
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.documentElement.style.overscrollBehavior = "none";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    const preventTouchBounce = (e: TouchEvent) => {
      e.preventDefault();
    };
    document.addEventListener("touchmove", preventTouchBounce, { passive: false });

    return () => {
      document.removeEventListener("touchmove", preventTouchBounce);
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.position = prevBodyStyle.position;
      document.body.style.top = prevBodyStyle.top;
      document.body.style.left = prevBodyStyle.left;
      document.body.style.right = prevBodyStyle.right;
      document.body.style.width = prevBodyStyle.width;
      document.body.style.overflow = prevBodyStyle.overflow;
      document.body.style.overscrollBehavior = prevBodyStyle.overscrollBehavior;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  const remClap = Math.max(0, MAX_ATTEMPTS - attemptsUsed.clap);
  const remScratch = Math.max(0, MAX_ATTEMPTS - attemptsUsed.scratch);
  const remCatch = Math.max(0, MAX_ATTEMPTS - attemptsUsed.catch);

  const isPortrait = viewport.h > viewport.w;
  const stageStyle: React.CSSProperties = isPortrait
    ? {
        position: "fixed",
        top: "50%",
        left: "50%",
        right: "auto",
        bottom: "auto",
        width: `${viewport.h}px`,
        height: `${viewport.w}px`,
        transform: "translate(-50%, -50%) rotate(90deg)",
        transformOrigin: "center center",
      }
    : {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
        transform: "none",
      };

  return (
    <>
      <style>{`
        .ro-toast {
          position: fixed;
          bottom: 78px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10002;
          background: #1c1918;
          color: #f4ebdc;
          border: 1px solid #9e3540;
          padding: 10px 18px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          box-shadow: 0 8px 24px rgba(28, 25, 24, 0.35);
          pointer-events: none;
        }

        .ro-backdrop-shield {
          position: fixed;
          inset: -120px;
          z-index: 9998;
          background-color: #efe4d2;
          opacity: 0;
          transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1);
          touch-action: none;
          overscroll-behavior: none;
        }
        .ro-backdrop-shield.is-visible {
          opacity: 1;
        }

        .ro-fullscreen {
          z-index: 9999;
          background-color: #efe4d2;
          background-image:
            radial-gradient(rgba(158, 53, 64, 0.08) 1px, transparent 0),
            radial-gradient(rgba(28, 25, 24, 0.05) 1px, transparent 0),
            linear-gradient(180deg, #f5ede0 0%, #eadbc6 68%, #dfc9ae 100%);
          background-size: 24px 24px, 19px 19px, 100% 100%;
          background-position: 0 0, 9px 9px, 0 0;
          color: #1c1918;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 16px 24px;
          box-sizing: border-box;
          overflow: hidden;
          user-select: none;
          touch-action: none;
          overscroll-behavior: none;
          opacity: 0;
          transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ro-fullscreen.is-visible {
          opacity: 1;
        }

        .ro-wave-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .ro-topbar {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .ro-sound-note {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
          font-weight: 600;
          color: #1c1918;
          background: rgba(255, 250, 242, 0.85);
          border: 1px solid rgba(158, 53, 64, 0.35);
          padding: 5px 12px;
          border-radius: 999px;
          cursor: pointer;
        }
        .ro-sound-note strong {
          color: #9e3540;
        }

        .ro-exit-btn {
          background: #9e3540;
          color: #fffaf2;
          border: 1.5px solid #1c1918;
          border-radius: 999px;
          padding: 6px 16px;
          font-size: 12.5px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 2px 0 #1c1918;
          flex-shrink: 0;
        }
        .ro-exit-btn:active {
          transform: translateY(2px);
          box-shadow: none;
        }

        /* 타이틀 화면 */
        .ro-title-stage {
          position: relative;
          z-index: 2;
          flex: 1;
          min-height: 0;
          display: grid;
          grid-template-columns: 230px 1fr;
          align-items: center;
          gap: 20px;
          padding: 6px 0;
        }

        .ro-menu-pills {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .ro-pill-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          text-align: left;
          background: #fffaf2;
          color: #1c1918;
          border: 1.5px solid rgba(158, 53, 64, 0.45);
          border-radius: 999px;
          padding: 9px 15px;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: transform 0.12s ease, background 0.12s ease;
          box-shadow: 0 2px 6px rgba(158, 53, 64, 0.1);
        }
        .ro-pill-btn:hover:not(:disabled) {
          background: #ffffff;
          border-color: #9e3540;
          transform: translateX(3px);
        }
        .ro-pill-btn:active:not(:disabled) {
          transform: scale(0.97);
        }
        .ro-pill-btn:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }
        .ro-pill-btn.is-depleted {
          background: #e7dccb;
          border-color: rgba(28, 25, 24, 0.25);
        }

        .ro-chance-tag {
          font-size: 10.5px;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(158, 53, 64, 0.12);
          color: #9e3540;
          flex-shrink: 0;
        }
        .ro-pill-btn.is-depleted .ro-chance-tag {
          background: rgba(28, 25, 24, 0.1);
          color: #5c534c;
        }

        .ro-pill-btn--accent {
          justify-content: center;
          background: #9e3540;
          color: #fffaf2;
          border-color: #1c1918;
          text-align: center;
        }
        .ro-pill-btn--accent:hover:not(:disabled) {
          background: #872b35;
          transform: none;
        }

        .ro-hero-center {
          position: relative;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding-right: 125px;
        }

        .ro-brush-title {
          position: relative;
          text-align: center;
          z-index: 2;
        }

        .ro-brush-line {
          display: inline-block;
          background: rgba(255, 250, 242, 0.92);
          border: 1px solid rgba(158, 53, 64, 0.2);
          padding: 2px 16px;
          border-radius: 999px;
          font-size: clamp(22px, 4vw, 36px);
          font-weight: 900;
          color: #1c1918;
          letter-spacing: -0.02em;
          line-height: 1.15;
          margin: 3px 0;
          box-shadow: 0 2px 10px rgba(158, 53, 64, 0.12);
        }

        .ro-brush-sub {
          margin-top: 8px;
          font-size: 11.5px;
          font-weight: 800;
          color: #9e3540;
          background: rgba(255, 250, 242, 0.85);
          border: 1px solid rgba(158, 53, 64, 0.3);
          padding: 3px 12px;
          border-radius: 999px;
          display: inline-block;
        }

        .ro-lighthouse-art {
          position: absolute;
          right: 0;
          bottom: -16px;
          width: 155px;
          height: auto;
          pointer-events: none;
          z-index: 1;
        }

        /* 개별 게임 스테이지 */
        .ro-play-stage {
          position: relative;
          z-index: 2;
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 10px;
        }

        .ro-play-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ro-back-pill {
          background: #fffaf2;
          border: 1.5px solid #9e3540;
          color: #9e3540;
          border-radius: 999px;
          padding: 4px 14px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .ro-play-title {
          font-size: 17px;
          font-weight: 900;
          margin: 0;
          color: #1c1918;
        }

        .ro-game-split {
          display: grid;
          grid-template-columns: 1.25fr 1fr;
          gap: 14px;
          align-items: stretch;
          flex: 1;
          max-height: 220px;
          min-height: 0;
        }

        .ro-panel-card {
          background: rgba(255, 250, 242, 0.94);
          border: 1.5px solid rgba(158, 53, 64, 0.45);
          border-radius: 16px;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 5px;
        }
        .ro-panel-card.is-win {
          background: #fffaf2;
          border-color: #9e3540;
          box-shadow: 0 0 0 3px rgba(158, 53, 64, 0.2);
        }
        .ro-panel-card h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 900;
          color: #1c1918;
        }
        .ro-panel-card p {
          margin: 0 0 4px;
          font-size: 11.5px;
          line-height: 1.4;
          color: #4b423d;
        }

        .ro-badge {
          display: inline-block;
          align-self: flex-start;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.1em;
          padding: 2px 8px;
          border-radius: 999px;
          background: #9e3540;
          color: #fffaf2;
        }

        /* 1번 슬레이트 */
        .ro-slate {
          background: #1c1918;
          color: #f4ebdc;
          border-radius: 16px;
          border: 2px solid #1c1918;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .ro-slate-top {
          height: 20px;
          background: repeating-linear-gradient(
            -45deg,
            #f4ebdc,
            #f4ebdc 12px,
            #9e3540 12px,
            #9e3540 24px
          );
          transform-origin: left bottom;
          transform: rotate(-3deg);
          transition: transform 0.12s ease;
        }
        .ro-slate.is-closed .ro-slate-top {
          transform: rotate(0deg);
        }
        .ro-slate-inner {
          flex: 1;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: center;
        }
        .ro-slate-meta {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          letter-spacing: 0.1em;
          opacity: 0.75;
        }
        .ro-slate-clock {
          font-size: 40px;
          font-weight: 900;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.02em;
        }
        .ro-slate-clock.is-fogged {
          color: #d8a2a8;
          filter: blur(1.5px);
        }
        .ro-slate-hint {
          margin: 0;
          font-size: 11px;
          color: #e4a3aa;
        }

        /* 2번 스크래치 */
        .ro-scratch-box {
          position: relative;
          border-radius: 16px;
          border: 2px dashed #9e3540;
          background: #fffaf2;
          overflow: hidden;
          touch-action: none;
        }
        .ro-scratch-symbols {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: space-around;
          font-size: 44px;
        }
        .ro-scratch-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }

        /* 3번 캐치 아레나 */
        .ro-arena {
          position: relative;
          border-radius: 16px;
          border: 2px solid #1c1918;
          background: linear-gradient(180deg, #1c1918 0%, #3a2326 100%);
          overflow: hidden;
          touch-action: none;
        }
        .ro-arena.is-rush {
          background: linear-gradient(180deg, #2b1316 0%, #5c1e26 100%);
        }
        .ro-arena.is-hurt {
          box-shadow: inset 0 0 0 4px #ff6b7a;
        }
        .ro-arena-hud {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          padding: 7px 12px;
          font-size: 11.5px;
          font-weight: 700;
          color: #f4ebdc;
          background: rgba(0, 0, 0, 0.35);
        }
        .ro-combo-tag {
          font-style: normal;
          color: #ffd166;
          font-weight: 900;
          margin-right: 4px;
        }
        .ro-arena-cover {
          position: absolute;
          inset: 0;
          z-index: 3;
          background: rgba(28, 25, 24, 0.86);
          color: #f4ebdc;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 14px;
          text-align: center;
          font-size: 11.5px;
        }
        .ro-arena-cover--countdown {
          background: rgba(28, 25, 24, 0.52);
          pointer-events: none;
        }
        .ro-countdown-num {
          font-size: 54px;
          font-weight: 900;
          line-height: 1;
          color: #ffd166;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.65);
        }
        .ro-arena-cover p {
          margin: 0;
        }
        .ro-drop {
          position: absolute;
          transform: translate(-50%, -50%);
          font-size: 21px;
          pointer-events: none;
        }
        .ro-boat {
          position: absolute;
          bottom: 8px;
          transform: translateX(-50%);
          font-size: 26px;
          pointer-events: none;
        }

        /* 클리어 인증서 화면 */
        .ro-cert-stage {
          position: relative;
          z-index: 2;
          flex: 1;
          min-height: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ro-cert-ticket {
          width: 100%;
          max-width: 540px;
          background: #fffaf2;
          border: 2px solid #9e3540;
          border-radius: 18px;
          padding: 16px 22px;
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 18px;
          align-items: center;
          box-shadow: 0 12px 32px rgba(28, 25, 24, 0.2);
        }
        .ro-cert-stamp {
          display: inline-block;
          border: 2px solid #9e3540;
          color: #9e3540;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.14em;
          padding: 3px 10px;
          border-radius: 6px;
          transform: rotate(-2deg);
          margin-bottom: 6px;
        }
        .ro-cert-ticket h2 {
          margin: 0 0 4px;
          font-size: 20px;
          font-weight: 900;
        }
        .ro-cert-record {
          margin: 0 0 8px;
          font-size: 13.5px;
          font-weight: 800;
          color: #9e3540;
        }
        .ro-cert-time {
          font-size: 11px;
          color: #5a504a;
        }
        .ro-cert-right {
          border-left: 1.5px dashed rgba(158, 53, 64, 0.4);
          padding-left: 18px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ro-cert-guide {
          font-size: 11.5px;
          font-weight: 700;
          line-height: 1.4;
          color: #1c1918;
          margin: 0 0 4px;
        }
      `}</style>

      {toast && <div className="ro-toast">{toast}</div>}

      {open &&
        createPortal(
          <>
            <div className={`ro-backdrop-shield ${visible ? "is-visible" : ""}`} />

            <div
              className={`ro-fullscreen ${visible ? "is-visible" : ""}`}
              style={stageStyle}
              role="dialog"
              aria-modal="true"
            >
              <svg className="ro-wave-bg" viewBox="0 0 800 400" preserveAspectRatio="none">
                <path
                  d="M40 70 Q70 58 100 70 T160 70 M260 110 Q290 98 320 110 T380 110 M80 190 Q115 176 150 190 T220 190 M320 250 Q350 238 380 250 T440 250 M60 320 Q95 308 130 320"
                  fill="none"
                  stroke="#9e3540"
                  strokeOpacity="0.22"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              {/* 상단 바 */}
              <div className="ro-topbar">
                <button
                  type="button"
                  className="ro-sound-note"
                  onClick={() => setSoundOn((prev) => !prev)}
                >
                  <span>
                    {soundOn
                      ? "※ 소리를 켜면 더 몰입해서 즐길 수 있습니다."
                      : "※ 현재 음소거 상태입니다. (탭하여 켜기)"}
                  </span>
                  <strong>{soundOn ? "♪ ON" : "♪ OFF"}</strong>
                </button>

                <button type="button" className="ro-exit-btn" onClick={closeArcade}>
                  나가기 ×
                </button>
              </div>

              {/* 화면 1: 클리어 인증 티켓 */}
              {clearRecord ? (
                <div className="ro-cert-stage">
                  <div className="ro-cert-ticket">
                    <div>
                      <span className="ro-cert-stamp">VERIFIED CLEAR</span>
                      <h2>{clearRecord.gameTitle}</h2>
                      <p className="ro-cert-record">{clearRecord.detail}</p>
                      <div className="ro-cert-time">
                        2026 초지드림페스티벌 : 비밀 영사실
                        <br />
                        달성 시각: {clearRecord.clearedAt}
                      </div>
                    </div>
                    <div className="ro-cert-right">
                      <p className="ro-cert-guide">
                        이 화면을 캡처해서 운영 부스에 보여주시면 확인 후 경품을 드립니다!
                      </p>
                      <button
                        type="button"
                        className="ro-pill-btn ro-pill-btn--accent"
                        onClick={() => {
                          sfx.tap();
                          setClearRecord(null);
                          setGame("menu");
                        }}
                      >
                        타이틀로 돌아가기
                      </button>
                    </div>
                  </div>
                </div>
              ) : game === "menu" ? (
                /* 화면 2: 인디게임 타이틀 메뉴 */
                <div className="ro-title-stage">
                  <div className="ro-menu-pills">
                    <button
                      type="button"
                      className={`ro-pill-btn ${remClap === 0 ? "is-depleted" : ""}`}
                      onClick={() => {
                        sfx.tap();
                        setGame("clap");
                      }}
                    >
                      <span>01. CLAP! 12.23</span>
                      <span className="ro-chance-tag">
                        {remClap}/{MAX_ATTEMPTS}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`ro-pill-btn ${remScratch === 0 ? "is-depleted" : ""}`}
                      onClick={() => {
                        sfx.tap();
                        setGame("scratch");
                      }}
                    >
                      <span>02. Scratch Ticket</span>
                      <span className="ro-chance-tag">
                        {remScratch}/{MAX_ATTEMPTS}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`ro-pill-btn ${remCatch === 0 ? "is-depleted" : ""}`}
                      onClick={() => {
                        sfx.tap();
                        setGame("catch");
                      }}
                    >
                      <span>03. Catch the Reel</span>
                      <span className="ro-chance-tag">
                        {remCatch}/{MAX_ATTEMPTS}
                      </span>
                    </button>

                    {savedClear && (
                      <button
                        type="button"
                        className="ro-pill-btn ro-pill-btn--accent"
                        onClick={() => {
                          sfx.tap();
                          setClearRecord(savedClear);
                        }}
                      >
                        🎟️ 내 인증 티켓 보기
                      </button>
                    )}
                  </div>

                  <div className="ro-hero-center">
                    <div className="ro-brush-title">
                      <div>
                        <span className="ro-brush-line">Resonance</span>
                      </div>
                      <div>
                        <span className="ro-brush-line">of the Screen</span>
                      </div>
                      <div className="ro-brush-sub" onClick={handleSecretResetTap}>
                        CJDF 2026 · 비밀 등대 영사실
                      </div>
                    </div>

                    <svg className="ro-lighthouse-art" viewBox="0 0 200 260">
                      <path
                        d="M30 260 Q70 175 200 185 L200 260 Z"
                        fill="#b8b596"
                        stroke="#1c1918"
                        strokeWidth="2"
                      />
                      <polygon
                        points="115,75 165,75 178,225 102,225"
                        fill="#fffaf2"
                        stroke="#1c1918"
                        strokeWidth="2.2"
                      />
                      <rect x="135" y="105" width="10" height="16" rx="2" fill="#1c1918" />
                      <rect x="135" y="145" width="10" height="16" rx="2" fill="#1c1918" />
                      <rect
                        x="108"
                        y="68"
                        width="64"
                        height="8"
                        rx="3"
                        fill="#fffaf2"
                        stroke="#1c1918"
                        strokeWidth="2"
                      />
                      <rect
                        x="118"
                        y="44"
                        width="44"
                        height="24"
                        fill="#f2d6d9"
                        stroke="#1c1918"
                        strokeWidth="2"
                      />
                      <path
                        d="M114 44 C114 18, 166 18, 166 44 Z"
                        fill="#9e3540"
                        stroke="#1c1918"
                        strokeWidth="2.2"
                      />
                      <ellipse
                        cx="88"
                        cy="176"
                        rx="22"
                        ry="14"
                        fill="#9e3540"
                        stroke="#1c1918"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>
              ) : (
                /* 화면 3: 선택한 미니게임 플레이 화면 */
                <div className="ro-play-stage">
                  <div className="ro-play-header">
                    <button
                      type="button"
                      className="ro-back-pill"
                      onClick={() => {
                        sfx.tap();
                        setGame("menu");
                      }}
                    >
                      ← 타이틀로
                    </button>
                    <h2 className="ro-play-title">
                      {game === "clap"
                        ? "01. CLAP! 12.23"
                        : game === "scratch"
                          ? "02. SCRATCH TICKET"
                          : "03. CATCH THE REEL"}
                    </h2>
                  </div>

                  {game === "clap" && (
                    <ClapGame
                      remaining={remClap}
                      onConsumeAttempt={() => consumeAttempt("clap")}
                      onClear={handleGameClear}
                      sfx={sfx}
                    />
                  )}
                  {game === "scratch" && (
                    <ScratchGame
                      remaining={remScratch}
                      onConsumeAttempt={() => consumeAttempt("scratch")}
                      onClear={handleGameClear}
                      sfx={sfx}
                    />
                  )}
                  {game === "catch" && (
                    <CatchGame
                      remaining={remCatch}
                      onConsumeAttempt={() => consumeAttempt("catch")}
                      onClear={handleGameClear}
                      sfx={sfx}
                    />
                  )}
                </div>
              )}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
