import { readFile, writeFile, rename } from 'node:fs/promises'

const file = new URL('../src/data/repositories.json', import.meta.url)
const selected = ['lms-sman1','etika-profesi','ProjectPenggajianKaryawan','mlbb-tournament']
try {
  const response = await fetch('https://api.github.com/users/abisuryoN/repos?per_page=100', {
    headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('GitHub HTTP ' + response.status)
  const rows = await response.json()
  const repos = selected.map(name => {
    const match = rows.find(r => r.full_name === 'abisuryoN/' + name && r.private === false && !r.fork)
    if (!match?.language || !Number.isFinite(Date.parse(match.pushed_at)) || !Number.isFinite(Date.parse(match.updated_at))) throw new Error('Check ' + name)
    return { name, language: match.language, updated: match.updated_at, pushed: match.pushed_at, license: match.license?.spdx_id || null }
  })
  const tmp = new URL('repositories.tmp', file)
  await writeFile(tmp, JSON.stringify(repos, null, 2) + '\n')
  await rename(tmp, file)
  console.log('Saved metadata for', repos.length, 'public repositories')
} catch (error) {
  console.warn('Keeping local GitHub snapshot.', error.message)
  JSON.parse(await readFile(file, 'utf8'))
}
