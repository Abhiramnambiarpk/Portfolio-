import { useEffect, useRef, useState } from 'react';
import {
  achievements,
  certifications,
  education,
  lookingFor,
  profile,
  projects,
  skillGroups,
} from '../content.js';

export function Section({ id, tag, heading, children }) {
  return (
    <section className="section-block" id={id}>
      <span className="section-tag">{tag}</span>
      <h2 className="section-heading">{heading}</h2>
      {children}
    </section>
  );
}

/** A card that answers a click with a ripple from the click point and a small pop. */
function ClickCard({ className = '', children, ...rest }) {
  const [ripples, setRipples] = useState([]);
  const [pop, setPop] = useState(0);
  const onClick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 650);
    setPop((p) => p + 1);
    rest.onClick?.(e);
  };
  return (
    <div
      {...rest}
      className={`card-sb click-card ${pop % 2 ? 'pop-a' : pop ? 'pop-b' : ''} ${className}`}
      onClick={onClick}
    >
      {ripples.map((r) => (
        <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />
      ))}
      {children}
    </div>
  );
}

export function Skills({ selected, onSelect }) {
  const count = selected ? projects.filter((p) => p.tags.includes(selected)).length : 0;
  return (
    <Section id="skills" tag="02 // SKILLS.JSON" heading="Skills">
      <p className="section-hint">Click a skill to see which projects use it.</p>
      <div className="skills-grid">
        {skillGroups.map((g) => (
          <div className="card-sb skill-group" key={g.name}>
            <h3>{g.name}</h3>
            <div className="skill-chips">
              {g.skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`skill-chip${selected === s ? ' is-active' : ''}`}
                  aria-pressed={selected === s}
                  onClick={() => onSelect(selected === s ? null : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {selected && (
        <p className="skill-result" role="status">
          {count
            ? `${count} project${count > 1 ? 's' : ''} use${count > 1 ? '' : 's'} ${selected}. `
            : `No listed project uses ${selected} yet. `}
          {count > 0 && <a href="#projects">See them ↓</a>}
          <button type="button" className="link-btn" onClick={() => onSelect(null)}>
            clear
          </button>
        </p>
      )}
    </Section>
  );
}

export function Projects({ selected, onSelect }) {
  const [open, setOpen] = useState(() => new Set([0]));
  const toggle = (i) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <Section id="projects" tag="03 // PROJECTS.GIT" heading="Projects">
      <p className="section-hint">Click a project to see the details. Click a tag to filter by it.</p>
      <div className="projects-list">
        {projects.map((project, i) => {
          const match = !selected || project.tags.includes(selected);
          const isOpen = open.has(i);
          return (
            <div
              className={`project-item-sb${isOpen ? ' is-open' : ''}${match ? '' : ' is-dim'}${
                selected && match ? ' is-match' : ''
              }`}
              key={project.title}
            >
              <span className="project-index">{String(i + 1).padStart(2, '0')}.</span>
              <div className="project-info-main">
                <button
                  type="button"
                  className="project-toggle"
                  aria-expanded={isOpen}
                  onClick={() => toggle(i)}
                >
                  <span className="card-meta">{project.meta}</span>
                  <h3>
                    {project.title} <span className="toggle-sign">{isOpen ? '−' : '+'}</span>
                  </h3>
                  <p>{project.description}</p>
                </button>
                <div className="project-details">
                  <ul className="project-bullets">
                    {project.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="project-tags-row">
                  {project.tags.map((tag) => (
                    <button
                      type="button"
                      className={`tag-pill-sb${selected === tag ? ' is-active' : ''}`}
                      key={tag}
                      onClick={() => onSelect(selected === tag ? null : tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link-icon"
                aria-label={`${project.title} on GitHub`}
              >
                ↗
              </a>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/** Counts up to the GPA when it scrolls into view; click to count again. */
function GpaCounter({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRun((r) => r + 1);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      setShown(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, value]);

  return (
    <div ref={ref} className="stat-val-green" onClick={() => setRun((r) => r + 1)} title="Click to replay">
      {shown.toFixed(1)} / 10
    </div>
  );
}

export function Education() {
  return (
    <Section id="education" tag="04 // EDUCATION.JSON" heading="Education">
      <div className="cards-grid-sb">
        <ClickCard>
          <span className="card-meta">{education.meta}</span>
          <h3>{education.degree}</h3>
          <p>{education.college}</p>
          <p className="card-status">{education.status}</p>
        </ClickCard>

        <ClickCard>
          <h3>Cumulative GPA</h3>
          <GpaCounter value={education.gpa} />
          <p>Current overall CGPA</p>
        </ClickCard>

        <ClickCard>
          <h3>Relevant Coursework</h3>
          <ul className="mono-list">
            {education.coursework.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </ClickCard>
      </div>
    </Section>
  );
}

export function Certifications() {
  return (
    <Section id="certifications" tag="05 // CERTS.ENV" heading="Certifications">
      <div className="cards-grid-sb">
        {certifications.map((cert) => (
          <ClickCard key={cert.title}>
            <span className="mono-label">{cert.year}</span>
            <h3>{cert.title}</h3>
            <p>{cert.issuer}</p>
          </ClickCard>
        ))}
      </div>
    </Section>
  );
}

export function Achievements() {
  return (
    <Section id="achievements" tag="06 // ACHIEVEMENTS.LOG" heading="Achievements">
      <div className="cards-grid-sb">
        {achievements.map((item) => (
          <ClickCard key={item.title}>
            <span className="mono-label">{item.label}</span>
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
          </ClickCard>
        ))}
      </div>
    </Section>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <button type="button" className={`btn copy-btn${copied ? ' is-copied' : ''}`} onClick={copy}>
      <span className="code-prompt">$</span> {copied ? 'copied!' : 'copy email'}
    </button>
  );
}

export function Contact() {
  return (
    <Section id="contact" tag="07 // CONTACT.SH" heading="Contact">
      <div className="cards-grid-sb">
        <div className="card-sb card-wide">
          <div className="status-pill">
            <span className="status-dot" />
            <span>open to internships</span>
          </div>
          <h3>Looking for an internship</h3>
          <p>
            I&apos;m looking for internships in{' '}
            {lookingFor.map((area, i) => (
              <span key={area}>
                <strong>{area}</strong>
                {i < lookingFor.length - 2 ? ', ' : i === lookingFor.length - 2 ? ' and ' : ''}
              </span>
            ))}
            . Open to remote and on-site roles.
          </p>
          <div className="hero-actions-row contact-actions">
            <a href={`mailto:${profile.email}`} className="btn btn-primary-sb">
              email me
            </a>
            <CopyEmail />
          </div>
        </div>

        <div className="card-sb">
          <h3>Find me</h3>
          <ul className="mono-list contact-list">
            <li>
              email · <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              github ·{' '}
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                {profile.githubLabel}
              </a>
            </li>
            <li>
              linkedin ·{' '}
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                {profile.linkedinLabel}
              </a>
            </li>
            <li>based in · {profile.location}</li>
          </ul>
        </div>
      </div>
    </Section>
  );
}
