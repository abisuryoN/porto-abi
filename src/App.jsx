import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import Skills from './components/Skills';
import TeachingBook from './components/TeachingBook';
import Projects from './components/Projects';
import CTA from './components/CTA';
import Footer from './components/Footer';

const WAVE = 'M0 52 C 120 18 240 86 360 52 C 480 18 600 86 720 52 C 840 18 960 86 1080 52 C 1200 18 1320 86 1440 52 L1440 90 L0 90 Z';

/**
 * The top edge of the section that follows it: the wave is filled with that
 * section's own ground and pulled up over the section above, so the crests cut
 * into the colour you are leaving instead of hanging off the colour you left.
 * It sits still — a moving edge under a page that is being read is a distraction.
 */
function SectionWave({ color = '#060606' }) {
  return (
    <div className="section-wave" style={{ '--wave-color': color }} aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
        <path fill="currentColor" d={WAVE} />
      </svg>
    </div>
  );
}

function App() {
  return (
    <div className="page">
      <Navbar />
      <main>
        <Hero />
        <SectionWave color="#060606" />
        <About />
        <Education />
        <Skills />
        <SectionWave color="#141414" />
        <TeachingBook />
        <SectionWave color="#060606" />
        <Projects />
        <SectionWave color="#141414" />
        <CTA />
        <SectionWave color="#060606" />
      </main>
      <Footer />
    </div>
  );
}

export default App;
