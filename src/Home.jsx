import { useLayoutEffect } from 'react'
import Hero from './components/Hero'
import Projects from './components/Projects'
import { Experience, Expertise } from './components/Experience'
import Skills from './components/Skills'
import Certifications from './components/Certifications'
import About from './components/About'
import Education from './components/Education'
import TeachingBook from './components/TeachingBook'
import CTA from './components/CTA'

const WAVE = 'M0 52 C 120 18 240 86 360 52 C 480 18 600 86 720 52 C 840 18 960 86 1080 52 C 1200 18 1320 86 1440 52 L1440 90 L0 90 Z';

/**
 * The top edge of the section that follows it: the wave is filled with that
 * section's own ground and pulled up over the section above, so the crests cut
 * into the colour you are leaving instead of hanging off the colour you left.
 * It sits still — a moving edge under a page that is being read is a distraction.
 */
function SectionWave({ color = '#060606' }) {
  return (
    <div className="section-wave" data-color={color} aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
        <path fill="currentColor" d={WAVE} />
      </svg>
    </div>
  );
}

export default function Home({ en, items }) {
  useLayoutEffect(() => { window.portfolioNavigation?.homeReady() }, [])

  return <>
    <Hero/>
    <SectionWave/>
    <About/>
    <SectionWave color="#141414"/>
    <Experience en={en}/>
    <SectionWave/>
    <Projects en={en} items={items}/>
    <SectionWave/>
    <Skills><Expertise en={en} items={items}/></Skills>
    <Certifications/>
    <SectionWave color="#141414"/>
    <TeachingBook/>
    <SectionWave/>
    <Education/>
    <SectionWave color="#141414"/>
    <CTA/>
    <SectionWave/>
  </>
}
