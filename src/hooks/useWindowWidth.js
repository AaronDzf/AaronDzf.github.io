import { useEffect, useState } from 'react';

function getWindowWidth() {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.innerWidth;
}

/**
 * Tracks the current viewport width across resize events.
 */
function useWindowWidth() {
  const [windowWidth, setWindowWidth] = useState(getWindowWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(getWindowWidth());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowWidth;
}

export default useWindowWidth;
