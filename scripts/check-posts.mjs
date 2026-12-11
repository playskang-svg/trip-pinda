// Checks the country blog batches in scripts/posts/*.json before seeding.
// Run: node scripts/check-posts.mjs [file ...]   Exits 1 on any error.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const links = read('scripts/links.json')
const dealKeys = new Set(
  readFileSync('scripts/keywords/_deals.txt', 'utf8')
    .split('\n')
    .map((line) => line.match(/^- deal key: (.+?) \| partner (\S+) \| (.+?) \|/))
    .filter(Boolean)
    .flatMap((m) => [m[1], m[3]]),
)
for (const name of ['아고다', '트립닷컴', '여기어때', '클룩', 'KKday', '트래블로카', '유심사', 'Holafly', '마이리얼트립']) dealKeys.add(name)
const existing = new Set(
  readFileSync('scripts/keywords/_existing-posts.txt', 'utf8')
    .split('\n')
    .map((line) => line.match(/^- (\S+) \|/)?.[1])
    .filter(Boolean),
)
const HEROES = new Set(
  readdirSync('public/photos')
    .filter((f) => f.endsWith('.webp') && !f.includes('@2x') && !f.startsWith('hotel-'))
    .map((f) => f.replace('.webp', '')),
)
const CATEGORIES = new Set(['hotels', 'flights', 'tours', 'transport', 'rentcar', 'esim', 'package', 'blog'])

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : existsSync('scripts/posts')
    ? readdirSync('scripts/posts').filter((f) => f.endsWith('.json')).map((f) => `scripts/posts/${f}`)
    : []
const all = files.flatMap((f) => read(f).map((post) => ({ ...post, _file: f })))
const slugs = new Set(all.map((p) => p.slug))
const errors = []
const seen = new Set()
const textOf = (block) => {
  if (block.h2) return block.h2
  if (block.h3) return block.h3
  if (block.ul) return block.ul.join('')
  if (block.ol) return block.ol.join('')
  if (block.p) return typeof block.p === 'string' ? block.p : block.p.map((t) => (typeof t === 'string' ? t : t.text)).join('')
  if (block.cta) return block.cta.hook + block.cta.name
  if (block.compare) return block.compare.rows.map((r) => r.label + r.cells.join('')).join('')
  return ''
}
for (const post of all) {
  const at = `${post._file} ${post.slug}`
  for (const key of ['slug', 'title', 'hook', 'summary', 'category', 'hero', 'deals', 'related', 'body']) {
    if (post[key] === undefined) errors.push(`${at}: missing ${key}`)
  }
  if (!/^[a-z0-9-]+$/.test(post.slug ?? '')) errors.push(`${at}: slug must be lowercase ascii with dashes`)
  if (seen.has(post.slug) || existing.has(post.slug)) errors.push(`${at}: duplicate slug`)
  seen.add(post.slug)
  if (/여기어때|찜카/.test(post.title)) errors.push(`${at}: forbidden brand in title`)
  if (!CATEGORIES.has(post.category)) errors.push(`${at}: unknown category ${post.category}`)
  if (!HEROES.has(post.hero)) errors.push(`${at}: unknown hero ${post.hero}`)
  for (const deal of post.deals ?? []) if (!dealKeys.has(deal)) errors.push(`${at}: unknown deal ${deal}`)
  for (const slug of post.related ?? []) if (!slugs.has(slug) && !existing.has(slug)) errors.push(`${at}: unknown related ${slug}`)
  let chars = 0
  let ctas = 0
  for (const block of post.body ?? []) {
    chars += textOf(block).replace(/\s/g, '').length
    if (block.cta) {
      ctas += 1
      if (!links[block.cta.link]?.url) errors.push(`${at}: unknown cta link ${block.cta.link}`)
      for (const k of ['hook', 'name', 'button', 'link']) if (!block.cta[k]) errors.push(`${at}: cta missing ${k}`)
    }
    if (Array.isArray(block.p)) {
      for (const part of block.p) {
        if (typeof part === 'string') continue
        if (part.href) {
          // Own-site links only, never an affiliate tracker in an href part.
          if (!/^https:\/\/(noluga\.com|[a-z0-9-]+\.pinda\.kr)\//.test(part.href)) errors.push(`${at}: href must point at one of our own sites: ${part.href}`)
          if (!part.text?.trim()) errors.push(`${at}: empty link text for ${part.href}`)
        } else if (!links[part.link]?.url) errors.push(`${at}: unknown inline link ${part.link}`)
      }
    }
    if (block.compare) {
      const { caption, columns, rows } = block.compare
      const texts = [caption, ...columns, ...rows.flatMap((r) => [r.label, ...r.cells])]
      if (texts.some((t) => typeof t !== 'string' || !t.trim())) errors.push(`${at}: empty text in compare "${caption}" (Payload rejects it)`)
      if (rows.some((r) => r.cells.length !== columns.length)) errors.push(`${at}: compare "${caption}" rows and columns differ`)
    }
    for (const kind of ['h2', 'h3']) if (kind in block && !String(block[kind]).trim()) errors.push(`${at}: empty ${kind}`)
    const kinds = Object.keys(block)
    if (kinds.length !== 1 || !['h2', 'h3', 'p', 'ul', 'ol', 'cta', 'compare'].includes(kinds[0])) errors.push(`${at}: bad block ${JSON.stringify(block).slice(0, 80)}`)
  }
  if (chars < 1500) errors.push(`${at}: body too short (${chars} chars without spaces, need 1500+)`)
  if (ctas < 2) errors.push(`${at}: needs at least 2 cta blocks`)
}
console.log(`posts ${all.length}, errors ${errors.length}`)
for (const e of errors) console.log(e)
process.exit(errors.length ? 1 : 0)
