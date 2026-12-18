import { useEffect, useState } from 'react';

/**
 * Tracks whether the page has scrolled and which section is in view.
 * PERF: the old site ran several scroll listeners that each read every
 * section's offsetTop (forcing layout) on each scroll event. Here offsets are
 * cached, the work is batched into one rAF, and state only changes when the
 * value actually changes.
 */
export default function useScrollState(ids) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    let offsets = [];
    const measure = () => {
      offsets = sections.map((s) => s.getBoundingClientRect().top + window.scrollY);
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 30);
      let current = sections[0]?.id;
      for (let i = 0; i < offsets.length; i++) {
        if (y >= offsets[i] - 120) current = sections[i].id;
      }
      // At the very bottom, highlight the last section even if it's short.
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1]?.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    // Late fonts and content shift layout, so re-measure when they settle.
    document.fonts?.ready.then(onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { scrolled, active };
}
