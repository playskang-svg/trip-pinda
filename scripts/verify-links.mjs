// Follows every 3ha.in link one hop and checks it lands at the partner it was issued for, carrying this account's AID.
// Run: node scripts/verify-links.mjs   Exits 1 on any mismatch.
import { readFileSync } from 'node:fs'

const AID = '136206'
// Program id -> hosts its tracking redirect may start at.
const HOSTS = {
  agoda: ['agoda.com'],
  tripcom: ['trip.com'],
  klook: ['klook.com'],
  kkday: ['kkday.com'],
  yeogi: ['yeogi', 'onelink.me'],
  partnerize_traveloka: ['prf.hn', 'traveloka.com'],
  partnerize_hotelscom: ['hotels.com', 'prf.hn'],
  partnerize_expedia: ['expedia', 'prf.hn'],
  bookingcom: ['booking.com', 'awin', 'prf.hn'],
  linkprice_yanolja: ['linkprice.com'],
  linkprice_ttang: ['linkprice.com'],
  usimsa: ['usimsa.com'],
  impactcom_holafly: ['holafly', 'impact', 'sjv.io', 'pxf.io'],
  ebridge: ['theloungemembers.com', 'ebridge'],
  hanatour: ['hanatour.com'],
  stay_and_more: ['staynmore.com'],
  rakuten: ['rakuten'],
  minda: ['theminda.com'],
  tripstore: ['tripstore.kr'],
  zoomzoomtour: ['zoomzoomtour.com'],
  waug: ['waug.com'],
  tiqets: ['tiqets.com'],
  kayak: ['kayak'],
  kayak_hotelscombined: ['hotelscombined', 'kayak'],
  zzimcar: ['zzimcar'],
  myrealtrip: ['myrealtrip.com', 'myrealt.rip'],
}

// 경고(2026-12-10): 3ha.in 에 요청을 보내면 HEAD·GET 모두 세시간전에서 '클릭'으로 집계된다.
// 이 스크립트가 207개 링크를 한 번에 열어 실적을 부풀렸다(자기 클릭 = 약관 위반 위험).
// 기본은 네트워크 없이 형식만 검사한다. 리다이렉트 확인은 스튜디오 API(/affiliate-links 의 productUrl)로 하고,
// 정말 실제 요청이 필요하면 ALLOW_AFFILIATE_CLICK=1 node scripts/verify-links.mjs --live (링크 몇 개만, 자기 클릭임을 알고).
const LIVE = process.argv.includes('--live') && process.env.ALLOW_AFFILIATE_CLICK === '1'
const links = JSON.parse(readFileSync('scripts/links.json', 'utf8'))
if (!LIVE) {
  let badFmt = 0
  const all = Object.entries(links).filter(([, l]) => l.url)
  for (const [slug, l] of all) {
    const ok = /^https:\/\/3ha\.in\/r\/\d+$/.test(l.url) || !l.url.includes('3ha.in')
    if (!ok || (l.url.includes('3ha.in') && !HOSTS[l.program])) { badFmt += 1; console.log('FORMAT', slug, l.url, l.program) }
  }
  console.log(`offline check ${all.length}, format issues ${badFmt} (3ha.in 은 요청하지 않음)`)
  process.exit(badFmt ? 1 : 0)
}
let bad = 0
let checked = 0
const entries = Object.entries(links).filter(([, link]) => link.url)
for (let i = 0; i < entries.length; i += 8) {
  await Promise.all(
    entries.slice(i, i + 8).map(async ([slug, link]) => {
      const res = await fetch(link.url, { redirect: 'manual', signal: AbortSignal.timeout(20000) }).catch((e) => ({ error: e.message }))
      const location = res.headers?.get('location') ?? ''
      const hosts = HOSTS[link.program] ?? []
      const hostOk = hosts.some((h) => location.includes(h))
      // Partner-specific redirects (onelink, partner pages) do not always expose the AID in the URL.
      const aidOk = location.includes(AID) || ['yeogi', 'usimsa', 'hanatour', 'ebridge', 'myrealtrip'].includes(link.program)
      checked += 1
      if (!hostOk || !aidOk) {
        bad += 1
        console.log('MISMATCH', slug, link.url, res.status ?? res.error, location.slice(0, 110))
      }
    }),
  )
}
console.log(`checked ${checked}, mismatched ${bad}`)
process.exit(bad ? 1 : 0)
