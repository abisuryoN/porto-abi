// Production already has HTML for the first paint. Hydrate only its route.
export async function resolvePage(project) {
  const page = project ? await import('./components/CaseStudy') : await import('./Home')
  return page.default
}
