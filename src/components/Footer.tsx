import { festival, footer, schedule } from "../content";
import { Stretch } from "./Stretch";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="cinema footer-line" data-reveal>
          {footer.line}
        </p>

        <div className="footer-title-row" data-reveal>
          <span className="cinema vertical footer-vertical">{footer.verticalLeft}</span>
          <Stretch size="display" className="footer-title">
            {footer.big}
          </Stretch>
          <span className="cinema vertical footer-vertical">{footer.verticalRight}</span>
        </div>

        <div className="footer-info" data-reveal>
          <p className="footer-date">{festival.dateKo}</p>
          <p>
            {schedule.club.time} {schedule.club.name} / {schedule.festival.time}{" "}
            {schedule.festival.name}
          </p>
          <p>
            {schedule.club.name}: {schedule.club.place}
          </p>
          <p>
            {schedule.festival.name}: {schedule.festival.place} ({schedule.festival.placeDetail})
          </p>
        </div>

        <a className="btn btn--cream footer-top-btn" href="#main">
          <span>REWIND</span>
          <span className="btn-arrow" aria-hidden="true">
            ↑
          </span>
        </a>
        <p className="cinema footer-copy">
          {footer.copyright} · {festival.school}
        </p>
      </div>
    </footer>
  );
}
