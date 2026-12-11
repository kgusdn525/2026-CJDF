import { About } from "./components/About";
import { Cast } from "./components/Cast";
import { Clubs } from "./components/Clubs";
import { Footer } from "./components/Footer";
import { Location } from "./components/Location";
import { Main } from "./components/Main";
import { Nav } from "./components/Nav";
import { Program } from "./components/Program";
import { Timeline } from "./components/Timeline";
import { Video } from "./components/Video";
import { useReveal } from "./hooks";
import { BgmPlayer } from "./components/BgmPlayer";
import { EasterEggArcade } from "./components/EasterEggArcade";

export default function App() {
  useReveal();

  return (
    <>
      <Nav />
      <main>
        <Main />
        <About />
        <Program />
        <Clubs />
        <Timeline />
        <Cast />
        <Video />
        <Location />
      </main>
      <Footer />
      <BgmPlayer />
      <EasterEggArcade />
    </>
  );
}
