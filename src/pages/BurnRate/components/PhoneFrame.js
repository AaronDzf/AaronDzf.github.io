import React, { useMemo } from 'react';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import WifiIcon from '@mui/icons-material/Wifi';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';

function PhoneFrame({ children, frameRef }) {
  const statusTime = useMemo(() => {
    const now = new Date();
    const hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${h12}:${mins}`;
  }, []);

  return (
    <div className="br-phone-stage" ref={frameRef}>
      <div className="br-phone-chassis" role="region" aria-label="BurnRate interactive mobile demo">
        <div className="br-phone-btn br-phone-btn-power" aria-hidden="true" />
        <div className="br-phone-btn br-phone-btn-vol-up" aria-hidden="true" />
        <div className="br-phone-btn br-phone-btn-vol-down" aria-hidden="true" />

        <div className="br-phone-screen">
          <div className="br-status-bar" aria-hidden="true">
            <span className="br-status-time">{statusTime}</span>
            <span className="br-camera-cutout" />
            <span className="br-status-icons">
              <SignalCellularAltIcon sx={{ fontSize: 13 }} />
              <WifiIcon sx={{ fontSize: 13 }} />
              <BatteryFullIcon sx={{ fontSize: 14, transform: 'rotate(90deg)' }} />
            </span>
          </div>

          <div className="br-phone-viewport">{children}</div>

          <div className="br-gesture-bar-wrap" aria-hidden="true">
            <span className="br-gesture-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PhoneFrame;
