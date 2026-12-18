import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@mui/material';
import Grid2 from '@mui/material/Unstable_Grid2';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SectionBox from '../../components/common/SectionBox';
import burnrateIcon from '../../Assets/images/burnrate/burnrate-icon.jpg';
import {
  ARCHITECTURE_ROWS,
  BURNRATE_REPO_URL,
  BURNRATE_STATS,
  DEMO_SCENARIOS,
  ENGINE_CARDS,
} from './data/caseStudyData';
import PhoneFrame from './components/PhoneFrame';
import BurnRateDemoApp from './components/BurnRateDemoApp';
import './BurnRate.css';

function BurnRatePage() {
  const [scenarioCommand, setScenarioCommand] = useState(null);
  const [activeScenarioId, setActiveScenarioId] = useState('compare-airport');
  const [resetSignal, setResetSignal] = useState(0);
  const phoneRef = useRef(null);

  const handleLaunchScenario = (id) => {
    setActiveScenarioId(id);
    setScenarioCommand((prev) => ({ id, seq: (prev?.seq || 0) + 1 }));
    if (typeof window !== 'undefined' && window.innerWidth < 1200 && phoneRef.current) {
      phoneRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleResetDemo = () => {
    setActiveScenarioId('compare-airport');
    setResetSignal((n) => n + 1);
  };

  return (
    <SectionBox
      width="90%"
      height="100%"
      display="flex"
      sx={{ p: { xs: '1.5rem 0.75rem', sm: '2rem 1.5rem', md: '2.75rem 2rem' } }}
    >
      <Container maxWidth="lg" className="br-page-root" sx={{ px: { xs: 1, sm: 2 } }}>
        {/* Hero split: Case study overview on the left, interactive Android phone demo on the right */}
        <Grid2 container spacing={{ xs: 4, lg: 6 }} alignItems="center">
          <Grid2 xs={12} lg={7}>
            <p className="br-hero-kicker">
              Android · Kotlin &amp; Jetpack Compose · Personal Project
            </p>

            <div className="br-hero-lockup">
              <img
                src={burnrateIcon}
                alt="BurnRate app icon"
                className="br-hero-icon"
                width={56}
                height={56}
                referrerPolicy="no-referrer"
              />
              <h1 className="br-hero-title">BurnRate</h1>
            </div>

            <p className="br-hero-lead">
              A map-first Android companion that calculates what Route A vs. Route B actually costs
              before you drive—combining calibrated vehicle efficiency, stop-and-go idle burn, and
              fill-up receipt reconciliation.
            </p>
            <p className="br-hero-sublead">
              The interactive preview on the right ports BurnRate’s guest-only demo build directly
              into the browser using the same four modeling engines from the Kotlin repository.
              Search any destination, switch vehicles or currencies, run a simulated drive with a
              red-light idle toggle, or scan a sample gas receipt.
            </p>

            <p className="br-scenarios-label">Try a walkthrough in the demo:</p>
            <div className="br-scenarios-grid">
              {DEMO_SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  className={`br-scenario-btn ${activeScenarioId === scenario.id ? 'is-active' : ''}`}
                  onClick={() => handleLaunchScenario(scenario.id)}
                >
                  <span className="br-scenario-title">{scenario.label}</span>
                  <span className="br-scenario-hint">{scenario.hint}</span>
                </button>
              ))}
            </div>

            <div className="br-hero-actions">
              <a
                href={BURNRATE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="br-cta-primary"
              >
                <span>View on GitHub</span>
                <OpenInNewIcon sx={{ fontSize: 16 }} />
              </a>
              <button type="button" className="br-cta-secondary" onClick={handleResetDemo}>
                <RestartAltIcon sx={{ fontSize: 16 }} />
                <span>Reset Demo Session</span>
              </button>
            </div>

            <p className="br-hero-note">
              Scope note: this is a browser port of the native Android demo mode so it loads
              instantly without emulator boot time or API keys. Live camera OCR runs through
              Firebase AI in the Android build and is shown here as a sample-receipt walkthrough plus
              manual entry.
            </p>
          </Grid2>

          <Grid2 xs={12} lg={5}>
            <PhoneFrame frameRef={phoneRef}>
              <BurnRateDemoApp scenarioCommand={scenarioCommand} resetSignal={resetSignal} />
            </PhoneFrame>
          </Grid2>
        </Grid2>

        {/* Full-width factual summary strip */}
        <div className="br-stats-strip">
          {BURNRATE_STATS.map((stat) => (
            <div key={stat.label}>
              <div className="br-stat-value">{stat.value}</div>
              <div className="br-stat-label">{stat.label}</div>
              <div className="br-stat-detail">{stat.detail}</div>
            </div>
          ))}
        </div>

        {/* Section 1: Modeling engines */}
        <div className="br-case-section">
          <h2 className="br-case-heading">How the Cost Modeling Works</h2>
          <p className="br-case-intro">
            Most of the analytical value sits inside four pure, unit-tested domain engines kept
            separate from Android UI and storage code. The exact same equations power the route
            estimates, live idle burn, and receipt previews in the demo above.
          </p>

          <div className="br-engine-grid">
            {ENGINE_CARDS.map((card) => (
              <article key={card.index} className="br-engine-card">
                <div className="br-engine-head">
                  <h3 className="br-engine-title">
                    <span className="br-engine-index">{card.index}.</span>
                    {card.title}
                  </h3>
                </div>
                <p className="br-engine-summary">{card.summary}</p>
                <div className="br-engine-formula">{card.formula}</div>
                <ul className="br-engine-notes">
                  {card.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Section 2: Keyless architecture comparison */}
        <div className="br-case-section">
          <h2 className="br-case-heading">Keyless Architecture and Demo Scope</h2>
          <p className="br-case-intro">
            BurnRate was designed so core routing, search, and station discovery degrade cleanly to
            free OpenStreetMap services whenever optional paid keys aren’t present. Its Gradle{' '}
            <code>demo</code> build type also forces guest-only local sessions for safe public
            testing.
          </p>

          <div className="br-arch-table-wrap">
            <table className="br-arch-table">
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Android (Full)</th>
                  <th>Android (Keyless Fallback)</th>
                  <th>This Web Demo</th>
                </tr>
              </thead>
              <tbody>
                {ARCHITECTURE_ROWS.map((row) => (
                  <tr key={row.layer}>
                    <td className="br-arch-layer">{row.layer}</td>
                    <td>{row.android}</td>
                    <td>{row.keyless}</td>
                    <td>{row.webDemo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="br-case-footer">
          <Link to="/" className="br-footer-link">
            ← Back to Home
          </Link>
          <div className="br-footer-nav">
            <Link to="/capstone-design" className="br-footer-link">
              Capstone Design
            </Link>
            <Link to="/fatality-predictor" className="br-footer-link">
              Fatality Predictor
            </Link>
          </div>
        </footer>
      </Container>
    </SectionBox>
  );
}

export default BurnRatePage;
