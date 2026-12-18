import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Scrolls to the element referenced by the URL hash (offset by the fixed app bar),
 * or smoothly returns to the top of the page when navigating to a new route.
 */
function useScrollToHash(headerId = 'app-bar') {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const header = document.getElementById(headerId);
      const target = document.getElementById(location.hash.slice(1));
      if (target && header) {
        const scrollY = target.offsetTop - header.scrollHeight;
        window.scrollTo({ top: scrollY, left: 0, behavior: 'smooth' });
      }
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [location, headerId]);
}

export default useScrollToHash;
