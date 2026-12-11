import { festival, media, video } from "../content";
import { SectionHead } from "./Ornaments";
import { Stretch } from "./Stretch";

/** 유튜브 주소(watch, youtu.be, shorts, embed, live)에서 영상 ID 추출 */
function youtubeId(url: string) {
  const value = url.trim();
  if (!value) return null;
  const match = value.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/,
  );
  return match ? match[1] : /^[\w-]{11}$/.test(value) ? value : null;
}

export function Video() {
  const id = youtubeId(media.youtubeUrl);

  return (
    <section className="section section--dark" id="video">
      <div className="container">
        <SectionHead {...video} />
        <div className="video-frame" data-reveal>
          {id ? (
            <iframe
              src={`https://www.youtube.com/embed/${id}?rel=0&playsinline=1`}
              title={`${festival.name} ${festival.year} 엔딩 영상`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          ) : (
            <div className="video-soon">
              <span className="cinema video-soon-top">
                {festival.short} {festival.year} PRESENTS
              </span>
              <Stretch size="display" className="video-soon-title">
                {video.soonTitle}
              </Stretch>
              <span className="cinema video-soon-sub">ENDING FILM</span>
              <p>{video.soonText}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
