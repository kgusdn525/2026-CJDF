import { Fragment } from "react";
import { program, schedule, type Scene } from "../content";
import { Barcode, SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";

function SceneCard({ scene }: { scene: Scene }) {
  return (
    <li className="scene-card" data-reveal>
      <div className="sc-stub sc-stub--left">
        <span className="cinema vertical">SCENE {scene.scene}</span>
      </div>
      <div className="sc-main">
        <span className="cinema sc-when">
          SCENE {scene.scene} · {scene.when}
        </span>
        <Stretch className="sc-en">{scene.titleEn}</Stretch>
        <h3 className="sc-title">{scene.title}</h3>
        <dl className="sc-meta">
          <div>
            <dt className="cinema">TIME</dt>
            <dd>{scene.time}</dd>
          </div>
          <div>
            <dt className="cinema">PLACE</dt>
            <dd>{scene.place}</dd>
          </div>
        </dl>
      </div>
      <div className="sc-stub sc-stub--right" aria-hidden="true">
        <Barcode />
      </div>
    </li>
  );
}

export function Program() {
  return (
    <section className="section section--rose" id="program">
      <div className="container">
        <SectionHead {...program} />
        <ol className="scene-list">
          {program.scenes.map((scene) => (
            <Fragment key={scene.scene}>
              <SceneCard scene={scene} />
              {scene.scene === program.intermissionAfter && (
                <li className="intermission" data-reveal>
                  <span className="cinema">{program.intermission}</span>
                </li>
              )}
            </Fragment>
          ))}
        </ol>
        <p className="small-note">{schedule.note}</p>
      </div>
    </section>
  );
}
