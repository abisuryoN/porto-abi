import { useEffect } from 'react'
import useMediaQuery from './useMediaQuery'

export default function useReveal() {
  const compact = useMediaQuery('(max-width: 860px)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.dataset.revealLoaded = 'true'
          observer.unobserve(target)
        }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 })
    document.documentElement.classList.add('with-reveal')
    document.querySelectorAll('.reveal:not([data-reveal-loaded])').forEach(el => observer.observe(el))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('with-reveal')
    }
  }, [compact, reduced])
}
