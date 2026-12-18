import { memo, useState } from 'react';
import Intro from './components/Intro.jsx';
import Background from './components/Background.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import {
  Skills,
  Projects,
  Education,
  Certifications,
  Achievements,
  Contact,
} from './components/Sections.jsx';
import Footer from './components/Footer.jsx';
import useScrollState from './hooks/useScrollState.js';
import { navLinks } from './content.js';

const sectionIds = navLinks.map((l) => l.id);

// Memoised so scroll-driven state (active link, header shadow) never
// re-renders the page content.
const Content = memo(function Content() {
  // A skill picked in Skills (or a tag in Projects) highlights matching projects.
  const [skill, setSkill] = useState(null);
  return (
    <>
      <main>
        <Hero />
        <Skills selected={skill} onSelect={setSkill} />
        <Projects selected={skill} onSelect={setSkill} />
        <Education />
        <Certifications />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
});

export default function App() {
  // Background animations start once the intro curtain lifts.
  const [introDone, setIntroDone] = useState(false);
  const { scrolled, active } = useScrollState(sectionIds);

  return (
    <>
      <Intro onReveal={() => setIntroDone(true)} />
      <Background active={introDone} />

      <div className="frame-primary">
        <Header scrolled={scrolled} active={active} />
        <Content />
      </div>
    </>
  );
}
