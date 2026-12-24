import { useEffect, useState } from "react";

const TOP_ZONE = 70; // header height: always show the header near the top
const THRESHOLD = 8; // ignore tiny scroll jitters

/** Returns true while the user is scrolling down the page, false while scrolling up. */
export default function useScrollDirection(pathname) {
  const [down, setDown] = useState(false);

  // A new page starts at the top with the header visible.
  useEffect(() => {
    window.scrollTo(0, 0);
    setDown(false);
  }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;

    const onScroll = () => {
      // Clamp so the rubber-band bounce on phones does not flip the bars.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));

      if (y <= TOP_ZONE) setDown(false);
      else if (Math.abs(y - last) < THRESHOLD) return;
      else setDown(y > last);

      last = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return down;
}
