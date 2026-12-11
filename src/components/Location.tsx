import { isPending, location } from "../content";
import { ArrowLink, PerfCard, Perforation, SectionHead } from "./Ornaments";

export function Location() {
  return (
    <section className="section section--cream paper" id="location">
      <div className="container">
        <SectionHead {...location} />

        <PerfCard className="location-card" data-reveal>
          <dl className="location-rows">
            <div>
              <dt className="cinema">PLACE</dt>
              <dd>
                <strong className="location-place">{location.place}</strong>
                <ul className="location-venues">
                  {location.venues.map((venue) => (
                    <li key={venue.label}>
                      <b>{venue.label}</b>
                      <span>{venue.value}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="cinema">PARKING</dt>
              <dd>
                <strong>{location.parking}</strong>
              </dd>
            </div>
          </dl>
          <Perforation />
          <dl className="location-rows">
            {location.pending.map((row) => (
              <div key={row.label}>
                <dt className="cinema">{row.label}</dt>
                <dd>
                  <strong>{row.value}</strong>
                  <span className={isPending(row.sub) ? "is-pending" : ""}>{row.sub}</span>
                </dd>
              </div>
            ))}
          </dl>
        </PerfCard>

        <div className="location-maps" data-reveal>
          {location.maps.map((map) => (
            <ArrowLink key={map.label} href={map.href} external pendingLabel={location.pendingMap}>
              {map.label}
            </ArrowLink>
          ))}
        </div>
      </div>
    </section>
  );
}
