import { useEffect, useRef, useState } from "react";

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzJ3w2Fvu0b-SZQRb3BtsoVGUU7a0vbNTBk242QSDFpppFD7lrs_6w4QknM77J44CP7bw/exec";

type ModalType = "entry" | "privacy" | "success" | null;

export function LotteryEntry() {
  const [modal, setModal] = useState<ModalType>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [ticketNumber, setTicketNumber] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const modalRef = useRef<ModalType>(null);
  modalRef.current = modal;
  const pushedCountRef = useRef(0);

  useEffect(() => {
    const onPopState = () => {
      if (modalRef.current === "privacy") {
        pushedCountRef.current = Math.max(0, pushedCountRef.current - 1);
        setModal("entry");
      } else if (modalRef.current !== null) {
        pushedCountRef.current = 0;
        setModal(null);
        setError("");
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openEntryModal = () => {
    setError("");
    if (pushedCountRef.current === 0) {
      history.pushState({ cjdfLottery: "entry" }, "", location.href);
      pushedCountRef.current = 1;
    }
    setModal("entry");
  };

  const openPrivacyModal = () => {
    if (pushedCountRef.current === 1) {
      history.pushState({ cjdfLottery: "privacy" }, "", location.href);
      pushedCountRef.current = 2;
    }
    setModal("privacy");
  };

  const backToEntryFromPrivacy = () => {
    if (pushedCountRef.current === 2) {
      history.back();
    } else {
      setModal("entry");
    }
  };

  const closeAllModals = (resetFields = false) => {
    if (loading) return;
    const count = pushedCountRef.current;
    pushedCountRef.current = 0;
    setModal(null);
    setError("");

    if (resetFields) {
      setName("");
      setPhone("");
      setTicketNumber("");
      setAgreed(false);
    }

    if (count > 0) {
      history.go(-count);
    }
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);

    if (digits.length <= 3) return digits;
    if (digits.length <= 7) {
      return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }

    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  };

  const submit = async () => {
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanTicketNumber = ticketNumber.trim();

    if (!cleanName) {
      setError("이름을 입력해 주세요.");
      return;
    }

    if (!/^01[016789]\d{7,8}$/.test(cleanPhone)) {
      setError("올바른 휴대전화 번호를 입력해 주세요.");
      return;
    }

    if (!/^\d{1,20}$/.test(cleanTicketNumber)) {
      setError("올바른 응모권 번호를 입력해 주세요.");
      return;
    }

    if (!agreed) {
      setError("개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    if (!SCRIPT_URL.startsWith("https://script.google.com/")) {
      setError("아직 스프레드시트 연결이 설정되지 않았습니다.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          ticketNumber: cleanTicketNumber,
          agreed: true,
        }),
      });

      setModal("success");
    } catch {
      setError("등록 요청에 실패했습니다. 인터넷 연결을 확인해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="lottery-entry-area" data-reveal>
        <p className="lottery-entry-caption">
          JOIN THE EVENT · LUCKY DRAW
        </p>

        <button
          type="button"
          className="lottery-entry-trigger"
          onClick={openEntryModal}
        >
          응모권 등록하기 <span>→</span>
        </button>
      </div>

      {modal && (
        <div
          className="lottery-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              modal !== "success"
            ) {
              closeAllModals(false);
            }
          }}
        >
          <div
            className="lottery-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lottery-title"
          >
            {modal === "entry" && (
              <>
                <div className="lottery-modal-top">
                  <span>ON AIR</span>
                  <span>LUCKY DRAW</span>
                </div>

                <h2 id="lottery-title">LUCKY DRAW ENTRY</h2>
                <p className="lottery-subtitle">응모권 등록</p>

                <div className="lottery-form">
                  <label htmlFor="lottery-name">이름</label>
                  <input
                    id="lottery-name"
                    type="text"
                    placeholder="이름을 입력하세요"
                    value={name}
                    maxLength={30}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                  />

                  <label htmlFor="lottery-phone">전화번호</label>
                  <input
                    id="lottery-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="010-0000-0000"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                  />

                  <label htmlFor="lottery-ticket-number">
                    응모권 번호
                  </label>
                  <input
                    id="lottery-ticket-number"
                    type="text"
                    inputMode="numeric"
                    placeholder="티켓에 적힌 번호를 입력하세요 (예: 001)"
                    value={ticketNumber}
                    maxLength={20}
                    onChange={(e) =>
                      setTicketNumber(
                        e.target.value.replace(/\D/g, "").slice(0, 20)
                      )
                    }
                  />

                  <div className="lottery-consent">
                    <label className="lottery-check">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                      />
                      <span>개인정보 수집 및 이용에 동의합니다.</span>
                    </label>

                    <button
                      type="button"
                      className="lottery-privacy-link"
                      onClick={openPrivacyModal}
                    >
                      개인정보 수집 동의 내용 보기 →
                    </button>
                  </div>

                  {error && (
                    <p className="lottery-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    className="lottery-submit"
                    onClick={submit}
                    disabled={loading}
                  >
                    {loading ? "등록 중..." : "등록하기"}
                  </button>

                  <button
                    type="button"
                    className="lottery-cancel"
                    onClick={() => closeAllModals(false)}
                    disabled={loading}
                  >
                    취소 <span>×</span>
                  </button>
                </div>
              </>
            )}

            {modal === "privacy" && (
              <>
                <div className="lottery-modal-top">
                  <span>PRIVACY</span>
                  <span>NOTICE</span>
                </div>

                <h2 id="lottery-title">PRIVACY POLICY</h2>
                <p className="lottery-subtitle">
                  개인정보 수집 및 이용 안내
                </p>

                <div className="lottery-privacy-content">
                  <h3>1. 개인정보 수집 목적</h3>
                  <p>
                    2026 초지드림페스티벌 응모권 접수, 경품 추첨,
                    당첨자 확인 및 경품 전달을 위해 수집합니다.
                  </p>

                  <h3>2. 수집 항목</h3>
                  <p>이름, 휴대전화 번호, 응모권 번호</p>

                  <h3>3. 보유 및 이용 기간</h3>
                  <p>
                    경품 전달이 완료될 때까지 보유하며, 완료 후 지체 없이 파기합니다.
                  </p>

                  <h3>4. 개인정보의 제3자 제공</h3>
                  <p>
                    안내된 수집 목적 외에는 이용하지 않으며,
                    별도의 동의나 법적 근거 없이 제3자에게 제공하지 않습니다.
                  </p>

                  <h3>5. 동의 거부 권리</h3>
                  <p>
                    개인정보 수집 및 이용에 동의하지 않을 권리가 있습니다.
                    다만 동의하지 않을 경우 응모권 등록이 제한됩니다.
                  </p>

                  <h3>6. 개인정보 처리 담당자</h3>
                  <p>
                    초지고등학교 학생안전생활부
                  </p>

                  <h3>7. 개인정보 처리 및 보관</h3>
                  <p>
                    수집한 정보는 학교 관리 계정의 Google 스프레드시트에 저장하며,
                    학생안전생활부 담당자만 열람할 수 있습니다.
                    경품 전달이 완료되면 저장된 정보를 삭제합니다.
                  </p>

                </div>

                <button
                  type="button"
                  className="lottery-submit"
                  onClick={backToEntryFromPrivacy}
                >
                  확인
                </button>
              </>
            )}

            {modal === "success" && (
              <div className="lottery-success">
                <span className="lottery-success-icon">✓</span>
                <p className="lottery-success-en">
                  REGISTRATION COMPLETE
                </p>
                <h2 id="lottery-title">등록이 완료되었습니다</h2>
                <p className="lottery-success-caption">
                  2026 CHOJI DREAM FESTIVAL
                </p>

                <p>
                  응모권 번호: <strong>{ticketNumber}</strong>
                </p>

                <button
                  type="button"
                  className="lottery-submit"
                  onClick={() => closeAllModals(true)}
                >
                  확인
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
