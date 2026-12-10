// Renders share thumbnails with the snsogg skill: one per post (og/<slug>.png) plus the site default.
// Run: pnpm exec tsx scripts/og.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

import { blogPosts } from './seed-blog.ts'
import { trendPosts } from './seed-trends.ts'
import { categories, posts as guidePosts } from './seed-data.ts'

const reviews = JSON.parse(readFileSync('scripts/reviews.json', 'utf8'))
// Country batches (scripts/posts/*.json). Pass --only-new to skip posts that already have a card.
const countryPosts = existsSync('scripts/posts')
  ? readdirSync('scripts/posts').filter((f) => f.endsWith('.json')).sort().flatMap((f) => JSON.parse(readFileSync(`scripts/posts/${f}`, 'utf8')))
  : []
const onlyNew = process.argv.includes('--only-new')
const posts = [...countryPosts, ...reviews, ...trendPosts, ...blogPosts, ...guidePosts].filter((post) => !onlyNew || !existsSync(`og/${post.slug}.png`))

const SKILL = 'C:/Window_DEV/.claude/skills/snsogg/render.mjs'
const { renderCard } = await import(pathToFileURL(SKILL).href)

const theme = {
  brand: '#ffffff',
  accent: '#ffc9a3',
  cta: '#d9480f',
}
const fontFiles = { 400: 'C:/Windows/Fonts/malgun.ttf', 700: 'C:/Windows/Fonts/malgunbd.ttf' }
// Backgrounds come from og/bg/<name>.jpg; a missing one is made once from public/photos/<name>.webp.
// sharp is not a direct dependency, so load the copy pnpm installed for Next.js.
const sharpDir = readdirSync('node_modules/.pnpm').find((d) => d.startsWith('sharp@'))
const sharp = createRequire(import.meta.url)(`${process.cwd()}/node_modules/.pnpm/${sharpDir}/node_modules/sharp`)
const photo = async (name) => {
  const file = `og/bg/${name}.jpg`
  if (!existsSync(file)) {
    mkdirSync('og/bg', { recursive: true })
    await sharp(`public/photos/${name}.webp`).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(file)
  }
  return `data:image/jpeg;base64,${readFileSync(file).toString('base64')}`
}
const badge = (slug) => categories.find((c) => c.slug === slug)?.title

mkdirSync('og', { recursive: true })
for (const post of posts) {
  const png = await renderCard({
    layout: 'article',
    badge: badge(post.category),
    title: post.title,
    hook: post.hook,
    excerpt: post.summary,
    bgImage: await photo(post.hero),
    footerText: 'trip.pinda.kr',
    cta: '할인코드 확인하기 →',
    theme,
    fontFiles,
  })
  writeFileSync(`og/${post.slug}.png`, png)
  console.log(post.slug, png.length)
}
const fallback = await renderCard({
  layout: 'article',
  badge: '호텔·항공·투어 할인',
  title: '결제 전에 코드부터 넣으세요',
  hook: '클룩, 트립닷컴, 트래블로카, KKday 할인코드를 조건과 기간까지 한곳에 모았습니다.',
  excerpt: '복사해서 바로 쓰는 여행 할인코드 모음',
  bgImage: await photo('hero'),
  footerText: 'trip.pinda.kr',
  cta: '할인코드 보기 →',
  theme,
  fontFiles,
})
writeFileSync('public/og-default.png', fallback)
