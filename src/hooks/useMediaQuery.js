import { useEffect, useState } from 'react';

/**
 * A media query as state.
 *
 * The first value is read during render rather than in an effect: a phone must
 * paint the layout it is going to keep, not the desktop one and then a swap a
 * frame later.
 */
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);

    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
