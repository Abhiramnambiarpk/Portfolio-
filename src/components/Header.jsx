import { navLinks } from '../content.js';

export default function Header({ scrolled, active }) {
  return (
    <header className={`app-header${scrolled ? ' is-scrolled' : ''}`}>
      <a href="#profile" className="logo-monogram">
        AN<span className="green">.</span>
        <span className="blinking-cursor-sm">_</span>
      </a>

      <div className="status-pill">
        <span className="status-dot" />
        <span>available for internships</span>
      </div>

      <nav className="nav-menu">
        {navLinks.map(({ id, label }) => (
          <a key={id} href={`#${id}`} className={`nav-link${active === id ? ' active' : ''}`}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
