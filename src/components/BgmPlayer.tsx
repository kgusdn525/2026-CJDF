import { useCallback, useEffect, useRef, useState } from "react";

interface Track {
  title: string;
  src: string;
}

const bgmAsset = (fileName: string) =>
  `${import.meta.env.BASE_URL}bgm/${fileName}`;

const TRACKS: Track[] = [
  {
    title: "Mariah Carey - All I Want For Christmas Is You",
    src: bgmAsset("bgm1.mp3"),
  },
  {
    title: "릴보이 - CREDIT (Feat. 염따, 기리보이, Zion.T)",
    src: bgmAsset("bgm2.mp3"),
  },
  {
    title: "Wham! - Last Christmas",
    src: bgmAsset("bgm3.mp3"),
  },
  {
    title: "태연 (TAEYEON) - 엔딩 크레딧 (Ending Credits)",
    src: bgmAsset("bgm4.mp3"),
  },
  {
    title: "Ariana Grande - Santa Tell Me",
    src: bgmAsset("bgm5.mp3"),
  },
  {
    title: "엄정화 - Ending Credit",
    src: bgmAsset("bgm6.mp3"),
  },
];

interface EqBand {
  label: string;
  freq: number;
  type: BiquadFilterType;
}

const EQ_BANDS: EqBand[] = [
  { label: "60", freq: 60, type: "lowshelf" },
  { label: "230", freq: 230, type: "peaking" },
  { label: "910", freq: 910, type: "peaking" },
  { label: "3.6K", freq: 3600, type: "peaking" },
  { label: "14K", freq: 14000, type: "highshelf" },
];

const EQ_PRESETS: { name: string; gains: number[] }[] = [
  { name: "FLAT", gains: [0, 0, 0, 0, 0] },
  { name: "CINEMA", gains: [5, 2, -2, 2, 4] },
  { name: "BASS", gains: [7, 4, -1, 0, 1] },
  { name: "LO-FI", gains: [-3, 2, 3, -4, -8] },
  { name: "VOCAL", gains: [-2, -1, 3, 4, 2] },
];

export function BgmPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);
  const gainsRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const wasPlayingRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [eqOpen, setEqOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [gains, setGains] = useState<number[]>([0, 0, 0, 0, 0]);
  const [activePreset, setActivePreset] = useState<string>("FLAT");

  const currentTrack = TRACKS[trackIndex];

  // Web Audio API EQ 그래프 초기화 (최초 재생/조작 시 1회 연결)
  const ensureAudioGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioCtxRef.current) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaElementSource(audio);

        const nodes = EQ_BANDS.map((band, idx) => {
          const filter = ctx.createBiquadFilter();
          filter.type = band.type;
          filter.frequency.value = band.freq;
          if (band.type === "peaking") filter.Q.value = 1.0;
          filter.gain.value = gainsRef.current[idx] ?? 0;
          return filter;
        });

        source.connect(nodes[0]);
        for (let i = 0; i < nodes.length - 1; i++) {
          nodes[i].connect(nodes[i + 1]);
        }
        nodes[nodes.length - 1].connect(ctx.destination);

        audioCtxRef.current = ctx;
        filtersRef.current = nodes;
      } catch {
        // Web Audio 미지원 환경에서는 기본 오디오로 재생 유지
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  // 안전한 재생 헬퍼
  const safePlay = useCallback(
    (audio: HTMLAudioElement) => {
      ensureAudioGraph();
      return audio.play();
    },
    [ensureAudioGraph],
  );

  // 외부 호출용 일시정지 헬퍼 (유튜브 재생 감지 등)
  const pauseBgm = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    audio.pause();
    setPlaying(false);
    wasPlayingRef.current = false;
  }, []);

  // 최초 마운트 시 오디오 초기화 및 자동 재생 시도
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "auto";
    audio.src = TRACKS[0].src;
    audio.volume = 0.5;
    audioRef.current = audio;

    audio
      .play()
      .then(() => {
        ensureAudioGraph();
        setPlaying(true);
        wasPlayingRef.current = true;
      })
      .catch(() => {
        const startOnFirstInteract = () => {
          safePlay(audio)
            .then(() => {
              setPlaying(true);
              wasPlayingRef.current = true;
            })
            .catch(() => {});
          window.removeEventListener("pointerdown", startOnFirstInteract);
          window.removeEventListener("touchstart", startOnFirstInteract);
          window.removeEventListener("keydown", startOnFirstInteract);
        };
        window.addEventListener("pointerdown", startOnFirstInteract, { once: true });
        window.addEventListener("touchstart", startOnFirstInteract, { once: true });
        window.addEventListener("keydown", startOnFirstInteract, { once: true });
      });

    return () => {
      audio.pause();
      audio.src = "";
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
      filtersRef.current = [];
    };
  }, [ensureAudioGraph, safePlay]);

  // 유튜브 영상 재생 감지 시 배경음악 자동 정지
  useEffect(() => {
    const subscribeYouTubeIframes = () => {
      const iframes = document.querySelectorAll<HTMLIFrameElement>(
        'iframe[src*="youtube.com"], iframe[src*="youtube-nocookie.com"]',
      );
      iframes.forEach((iframe) => {
        // enablejsapi=1 파라미터가 없으면 자동으로 붙여서 상태 메시지 수신 활성화
        if (iframe.src && !iframe.src.includes("enablejsapi=1")) {
          const sep = iframe.src.includes("?") ? "&" : "?";
          iframe.src = `${iframe.src}${sep}enablejsapi=1`;
        }
        try {
          iframe.contentWindow?.postMessage(
            JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
            "*",
          );
        } catch {
          // 무시
        }
      });
    };

    subscribeYouTubeIframes();
    const interval = window.setInterval(subscribeYouTubeIframes, 1500);

    // 1) YouTube Player API postMessage 감지 (state === 1: 재생 시작)
    const handleMessage = (e: MessageEvent) => {
      if (
        typeof e.origin === "string" &&
        !e.origin.includes("youtube.com") &&
        !e.origin.includes("youtube-nocookie.com")
      ) {
        return;
      }

      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (!data) return;

        const state =
          data.event === "onStateChange"
            ? data.info
            : data.event === "infoDelivery"
              ? data.info?.playerState
              : null;

        if (state === 1) {
          pauseBgm();
        }
      } catch {
        // JSON이 아닌 일반 메시지는 무시
      }
    };

    // 2) 보조 감지: 사용자가 유튜브 iframe을 클릭/터치해 포커스가 넘어간 경우
    const handleWindowBlur = () => {
      window.setTimeout(() => {
        const active = document.activeElement as HTMLIFrameElement | null;
        if (
          active &&
          active.tagName === "IFRAME" &&
          (active.src.includes("youtube.com") || active.src.includes("youtube-nocookie.com"))
        ) {
          pauseBgm();
        }
      }, 50);
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      clearInterval(interval);
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [pauseBgm]);

  // 화면 잠금 / 앱 전환 / 탭 이동 시 자동 정지 및 복귀 시 자동 재개
  useEffect(() => {
    const handleVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (document.hidden) {
        if (!audio.paused) {
          wasPlayingRef.current = true;
          audio.pause();
          setPlaying(false);
        } else {
          wasPlayingRef.current = false;
        }
      } else {
        if (wasPlayingRef.current) {
          safePlay(audio)
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [safePlay]);

  // 곡 종료 시 자동으로 다음 곡 재생
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      const nextIdx = (trackIndex + 1) % TRACKS.length;
      setTrackIndex(nextIdx);
      audio.src = TRACKS[nextIdx].src;
      safePlay(audio)
        .then(() => {
          setPlaying(true);
          wasPlayingRef.current = true;
        })
        .catch(() => setPlaying(false));
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [trackIndex, safePlay]);

  // 개별 밴드 게인 변경
  const handleBandChange = (index: number, value: number) => {
    ensureAudioGraph();
    const next = [...gains];
    next[index] = value;
    gainsRef.current = next;
    setGains(next);
    setActivePreset("CUSTOM");

    const filter = filtersRef.current[index];
    if (filter && audioCtxRef.current) {
      filter.gain.setTargetAtTime(value, audioCtxRef.current.currentTime, 0.015);
    }
  };

  // 프리셋 적용
  const applyPreset = (preset: { name: string; gains: number[] }) => {
    ensureAudioGraph();
    const next = [...preset.gains];
    gainsRef.current = next;
    setGains(next);
    setActivePreset(preset.name);

    if (audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      filtersRef.current.forEach((filter, idx) => {
        filter.gain.setTargetAtTime(next[idx] ?? 0, now, 0.015);
      });
    }
  };

  // 재생 / 일시정지 토글
  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
      wasPlayingRef.current = false;
    } else {
      safePlay(audio)
        .then(() => {
          setPlaying(true);
          wasPlayingRef.current = true;
        })
        .catch(() => {});
    }
  };

  // < 버튼: 이전 곡으로 전환 후 즉시 재생
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    const prevIdx = (trackIndex - 1 + TRACKS.length) % TRACKS.length;
    setTrackIndex(prevIdx);
    audio.src = TRACKS[prevIdx].src;
    safePlay(audio)
      .then(() => {
        setPlaying(true);
        wasPlayingRef.current = true;
      })
      .catch(() => setPlaying(false));
  };

  // > 버튼: 다음 곡으로 전환 후 즉시 재생
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    const nextIdx = (trackIndex + 1) % TRACKS.length;
    setTrackIndex(nextIdx);
    audio.src = TRACKS[nextIdx].src;
    safePlay(audio)
      .then(() => {
        setPlaying(true);
        wasPlayingRef.current = true;
      })
      .catch(() => setPlaying(false));
  };

  const isEqModified = gains.some((g) => g !== 0);

  return (
    <>
      <style>{`
        @keyframes cjdfLpSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .cjdf-eq-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 74px;
          height: 18px;
          background: transparent;
          cursor: pointer;
          margin: 0;
          touch-action: none;
        }
        .cjdf-eq-slider::-webkit-slider-runnable-track {
          height: 3px;
          border-radius: 999px;
          background: rgba(184, 74, 73, 0.28);
        }
        .cjdf-eq-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #b84a49;
          border: 1.5px solid #f3e9dc;
          margin-top: -4.5px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
        }
        .cjdf-eq-slider::-moz-range-track {
          height: 3px;
          border-radius: 999px;
          background: rgba(184, 74, 73, 0.28);
        }
        .cjdf-eq-slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #b84a49;
          border: 1.5px solid #f3e9dc;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          right: "16px",
          bottom: "16px",
          zIndex: 999,
        }}
      >
        {!expanded ? (
          /* 접힌 상태: [ < | ♪ ON ] 알약 버튼 */
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              border: "1px solid #b84a49",
              backgroundColor: "rgba(243, 233, 220, 0.94)",
              color: "#b84a49",
              backdropFilter: "blur(8px)",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
              overflow: "hidden",
            }}
          >
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="LP 플레이어 열기"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "8px 10px 8px 13px",
                border: "none",
                borderRight: "1px solid rgba(184, 74, 73, 0.25)",
                background: "transparent",
                color: "#b84a49",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              &lt;
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "배경음악 끄기" : "배경음악 켜기"}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                padding: "8px 13px 8px 10px",
                border: "none",
                background: "transparent",
                color: "#b84a49",
                fontSize: "12px",
                fontWeight: 600,
                letterSpacing: "0.04em",
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              <span>{playing ? "♪ ON" : "♪ OFF"}</span>
            </button>
          </div>
        ) : (
          /* 펼쳐진 상태: LP 플레이어 카드 */
          <div
            style={{
              width: "260px",
              maxWidth: "calc(100vw - 32px)",
              padding: "14px 16px 16px",
              borderRadius: "18px",
              border: "1px solid #b84a49",
              backgroundColor: "rgba(243, 233, 220, 0.96)",
              color: "#b84a49",
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
            }}
          >
            {/* 상단 헤더 & EQ 토글 & 접기 버튼 */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  opacity: 0.75,
                }}
              >
                TRACK {String(trackIndex + 1).padStart(2, "0")} /{" "}
                {String(TRACKS.length).padStart(2, "0")}
              </span>

              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  type="button"
                  onClick={() => setEqOpen((prev) => !prev)}
                  aria-pressed={eqOpen}
                  aria-label="이퀄라이저 열기"
                  style={{
                    border: "1px solid #b84a49",
                    backgroundColor: eqOpen || isEqModified ? "#b84a49" : "transparent",
                    color: eqOpen || isEqModified ? "#f3e9dc" : "#b84a49",
                    borderRadius: "999px",
                    fontSize: "9.5px",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    padding: "2px 7px",
                    cursor: "pointer",
                    lineHeight: 1.2,
                  }}
                >
                  EQ
                </button>

                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="LP 플레이어 접기"
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#b84a49",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    padding: "2px 4px",
                    lineHeight: 1,
                  }}
                >
                  &gt;
                </button>
              </div>
            </div>

            {/* 회전하는 LP 레코드판 */}
            <div
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "50%",
                background:
                  "repeating-radial-gradient(circle, #1f1a19 0px, #1f1a19 3px, #2e2625 4px, #1f1a19 5px)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "12px",
                animation: "cjdfLpSpin 6s linear infinite",
                animationPlayState: playing ? "running" : "paused",
              }}
            >
              {/* LP 중앙 로즈 라벨 */}
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  backgroundColor: "#b84a49",
                  border: "2px solid #f3e9dc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* 센터 홀 */}
                <div
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: "#f3e9dc",
                  }}
                />
              </div>
            </div>

            {/* 컨트롤 버튼: < (이전 곡)  ||/▶ (정지/재생)  > (다음 곡) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "18px",
                marginBottom: "10px",
              }}
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="이전 곡"
                title="이전 곡"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  border: "1px solid rgba(184, 74, 73, 0.35)",
                  backgroundColor: "transparent",
                  color: "#b84a49",
                  fontSize: "13px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                &lt;
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "일시정지" : "재생"}
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  border: "1px solid #b84a49",
                  backgroundColor: "#b84a49",
                  color: "#f3e9dc",
                  fontSize: "13px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                {playing ? "||" : "▶"}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="다음 곡"
                title="다음 곡"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  border: "1px solid rgba(184, 74, 73, 0.35)",
                  backgroundColor: "transparent",
                  color: "#b84a49",
                  fontSize: "13px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                &gt;
              </button>
            </div>

            {/* 하단 곡 제목 */}
            <div
              style={{
                width: "100%",
                textAlign: "center",
                fontSize: "11.5px",
                fontWeight: 600,
                lineHeight: 1.35,
                wordBreak: "keep-all",
              }}
            >
              {currentTrack.title}
            </div>

            {/* 5밴드 EQ 패널 */}
            {eqOpen && (
              <div
                style={{
                  width: "100%",
                  marginTop: "12px",
                  paddingTop: "10px",
                  borderTop: "1px dashed rgba(184, 74, 73, 0.35)",
                }}
              >
                {/* 프리셋 버튼 */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: "4px",
                    marginBottom: "10px",
                  }}
                >
                  {EQ_PRESETS.map((preset) => {
                    const isSelected = activePreset === preset.name;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        style={{
                          border: "1px solid rgba(184, 74, 73, 0.45)",
                          backgroundColor: isSelected ? "#b84a49" : "transparent",
                          color: isSelected ? "#f3e9dc" : "#b84a49",
                          borderRadius: "999px",
                          fontSize: "9px",
                          fontWeight: 700,
                          padding: "2px 6px",
                          cursor: "pointer",
                          lineHeight: 1.2,
                        }}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                {/* 5밴드 세로 슬라이더 */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gap: "4px",
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  {EQ_BANDS.map((band, idx) => {
                    const val = gains[idx];
                    return (
                      <div
                        key={band.freq}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "2px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "9px",
                            fontWeight: 700,
                            fontVariantNumeric: "tabular-nums",
                            opacity: 0.85,
                          }}
                        >
                          {val > 0 ? `+${val}` : val}
                        </span>

                        <div
                          style={{
                            width: "24px",
                            height: "78px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <input
                            type="range"
                            min={-12}
                            max={12}
                            step={1}
                            value={val}
                            aria-label={`${band.label}Hz 게인`}
                            className="cjdf-eq-slider"
                            style={{ transform: "rotate(-90deg)" }}
                            onChange={(e) => handleBandChange(idx, Number(e.target.value))}
                          />
                        </div>

                        <span
                          style={{
                            fontSize: "9px",
                            fontWeight: 700,
                            opacity: 0.75,
                          }}
                        >
                          {band.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
