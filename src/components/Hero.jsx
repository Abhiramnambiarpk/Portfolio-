import { useState } from 'react';
import { education, orbitChips, profile } from '../content.js';
import photo from '../assets/abhiram.jpg';

/** Photo in a spinning ring. Click it to flip to a quick student card. */
function Photo() {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="hero-photo">
      <div className="photo-ring-dashed" aria-hidden="true" />
      <div className="photo-glow" aria-hidden="true" />
      <div className="photo-ring" aria-hidden="true" />
      <button
        type="button"
        className={`photo-flip${flipped ? ' is-flipped' : ''}`}
        aria-pressed={flipped}
        aria-label={flipped ? 'Show photo' : 'Flip to see student details'}
        onClick={() => setFlipped((f) => !f)}
      >
        <span className="photo-flip-inner">
          <span className="photo-face">
            <img src={photo} alt={`${profile.name} ${profile.nameHighlight}`} width="320" height="320" />
          </span>
          <span className="photo-back">
            <strong>{profile.name}</strong>
            <span>B.Tech CSE · 3rd year</span>
            <span>SRM IST</span>
            <span className="photo-gpa">{education.gpa.toFixed(1)}</span>
            <span>CGPA / 10</span>
            <small>click to flip back</small>
          </span>
        </span>
      </button>
      {orbitChips.map((chip, i) => (
        <span key={chip} className={`orbit-chip c${i + 1}`} aria-hidden="true">
          {chip}
        </span>
      ))}
      <span className="photo-hint" aria-hidden="true">
        {flipped ? '' : 'click me ↺'}
      </span>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero-canvas" id="profile">
      <Photo />
      <p className="hero-tagline">
        <span className="code-prompt">$</span> {profile.tagline}
      </p>
      <h1 className="hero-title-huge">
        {profile.name} <span className="highlight-green">{profile.nameHighlight}</span>
        <span className="blinking-cursor">_</span>
      </h1>
      <p className="hero-bio-lead">{profile.bio}</p>

      <div className="hero-actions-row">
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary-sb">
          <span className="code-prompt">$</span> view github profile
        </a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
          <span className="code-prompt">$</span> linkedin
        </a>
        <a href="#contact" className="btn">
          <span className="code-prompt">$</span> contact me
        </a>
      </div>

      <div className="code-window">
        <div className="code-window-header">
          <span className="win-dot red" />
          <span className="win-dot yellow" />
          <span className="win-dot green" />
          <span className="win-title">profile.config.json</span>
        </div>
        <ul className="info-panel-lines">
          <InfoLine label="location" value={profile.location} />
          <InfoLine label="email" value={profile.email} />
          <InfoLine label="github" value={profile.githubLabel} />
          <InfoLine label="linkedin" value={profile.linkedinLabel} />
          <InfoLine label="study" value={`${profile.year} @ SRM IST`} />
        </ul>
      </div>
    </section>
  );
}

function InfoLine({ label, value }) {
  return (
    <li>
      <span className="code-prompt">$</span>
      <strong>{label}:</strong> {value}
    </li>
  );
}
