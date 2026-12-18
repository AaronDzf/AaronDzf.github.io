import React from 'react';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import SpeedIcon from '@mui/icons-material/Speed';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import burnrateIcon from '../../../Assets/images/burnrate/burnrate-icon.jpg';
import cockpitHero from '../../../Assets/images/burnrate/cockpit-hero.jpg';

const FEATURES = [
  {
    Icon: LocalGasStationIcon,
    title: 'Local Price & Brand Learning',
    subtitle: 'Uses regional fuel benchmarks and remembers the chains you visit most.',
  },
  {
    Icon: SpeedIcon,
    title: 'Live Speed & Idle Burn',
    subtitle: 'Counts stop-and-go traffic and red-light idling in real-time currency.',
  },
  {
    Icon: DirectionsCarIcon,
    title: 'Calibrated Garage & Receipts',
    subtitle: 'Adapts vehicle efficiency from fill-ups and reconciles past trip costs.',
  },
];

function AuthWelcomeView({ onEnterGuest }) {
  return (
    <div className="br-auth-view">
      <div className="br-auth-hero">
        <img
          src={cockpitHero}
          alt="Dark stylized city map highlighting two fuel-cost routes"
          className="br-auth-hero-img"
          referrerPolicy="no-referrer"
        />
        <div className="br-auth-hero-scrim" aria-hidden="true" />
        <img
          src={burnrateIcon}
          alt="BurnRate app icon"
          className="br-auth-app-icon"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="br-auth-body">
        <p className="br-auth-kicker">Web demo edition · Guest only</p>
        <h3 className="br-auth-title">BurnRate</h3>
        <p className="br-auth-subtitle">
          Know what Route A vs. Route B actually costs before you drive—with road preferences,
          receipts, and live trip tracking.
        </p>

        <div className="br-auth-features">
          {FEATURES.map(({ Icon, title, subtitle }) => (
            <div key={title} className="br-auth-feature-row">
              <span className="br-auth-feature-icon" aria-hidden="true">
                <Icon sx={{ fontSize: 18 }} />
              </span>
              <div>
                <div className="br-auth-feature-title">{title}</div>
                <div className="br-auth-feature-sub">{subtitle}</div>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="br-primary-btn" onClick={onEnterGuest}>
          Enter as Guest
        </button>
        <p className="br-auth-footnote">
          Guest login only—vehicles, routes, and receipts run locally in your browser session.
        </p>
      </div>
    </div>
  );
}

export default AuthWelcomeView;
