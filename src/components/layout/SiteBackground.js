import React from 'react';
import './SiteBackground.css';

const CONTOUR_PATHS = [
  // Upper-left contour cluster
  { d: 'M -120 345 C 40 320, 190 230, 240 65 C 265 -15, 245 -70, 210 -120', opacity: 0.16 },
  { d: 'M -120 420 C 80 390, 260 280, 320 90 C 350 -10, 330 -80, 290 -140', opacity: 0.13 },
  { d: 'M -120 495 C 120 455, 330 325, 405 110 C 445 -5, 420 -95, 375 -160', opacity: 0.1 },
  { d: 'M -120 570 C 165 520, 405 375, 495 130 C 540 5, 510 -105, 460 -180', opacity: 0.075 },
  { d: 'M -120 650 C 210 590, 485 425, 585 155 C 635 15, 605 -115, 550 -200', opacity: 0.055 },
  { d: 'M -120 735 C 260 660, 565 480, 680 180 C 735 30, 700 -125, 640 -220', opacity: 0.04 },

  // Lower-right contour cluster
  { d: 'M 1560 520 C 1395 550, 1245 645, 1190 815 C 1160 905, 1175 960, 1210 1010', opacity: 0.16 },
  { d: 'M 1560 440 C 1350 475, 1170 590, 1100 790 C 1065 890, 1085 965, 1125 1030', opacity: 0.13 },
  { d: 'M 1560 365 C 1310 405, 1095 540, 1010 765 C 970 880, 995 975, 1040 1050', opacity: 0.1 },
  { d: 'M 1560 285 C 1265 335, 1020 490, 920 740 C 875 870, 900 985, 955 1070', opacity: 0.075 },
  { d: 'M 1560 200 C 1215 260, 940 435, 825 715 C 775 855, 805 995, 865 1090', opacity: 0.05 },

  // Subtle upper-right balancing arcs
  { d: 'M 920 -120 C 980 80, 1190 190, 1540 160', opacity: 0.06 },
  { d: 'M 1015 -120 C 1070 40, 1245 128, 1540 96', opacity: 0.085 },
  { d: 'M 1110 -120 C 1160 0, 1300 70, 1540 36', opacity: 0.11 },
];

/**
 * Full-viewport editorial maroon-red background combining layered oxblood lighting,
 * a subtle drafting dot grid, optimization-inspired contour curves, and matte grain.
 */
function SiteBackground() {
  return (
    <div className="site-background" aria-hidden="true">
      <div className="site-background__dots" />
      <svg
        className="site-background__contours"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {CONTOUR_PATHS.map(({ d, opacity }) => (
          <path
            key={d}
            d={d}
            stroke="#e896a8"
            strokeOpacity={opacity}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <svg className="site-background__grain">
        <filter id="site-bg-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#site-bg-grain)" />
      </svg>
    </div>
  );
}

export default SiteBackground;
