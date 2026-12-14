import config from '@payload-config'
import { getPayload } from 'payload'

export const getClient = () => getPayload({ config })

export const SITE_URL = 'https://trip.pinda.kr'
// The search term this site owns on Naver, so it stays in the title of every page.
export const SITE_NAME = '핀다여행쿠폰'
// The earlier name, without the space: people type it as one word into Naver.
export const SITE_NAME_COMPACT = '여행할인정보센터'
export const SITE_TITLE = `${SITE_NAME} | 호텔·항공권·투어·이심 할인코드, ${SITE_NAME_COMPACT}`
export const SITE_DESCRIPTION =
  '핀다여행쿠폰(여행할인정보센터)은 아고다·트립닷컴·클룩 등 호텔·항공권·투어 액티비티·이심(eSIM)·렌터카 공식 할인코드와 여행 쿠폰, 최신 특가 프로모션을 모아 정리하는 여행 경비 절약 가이드입니다.'
export const DISCLOSURE =
  '이 페이지의 링크에는 제휴 링크가 포함되어 있어, 구매 시 크리에이터에게 수익이 발생할 수 있지만 구매가격에는 전혀 영향이 없으며, 할인 받을 수 있는 정보가 많습니다.'

export const publishedWhere = () => ({
  and: [
    { _status: { equals: 'published' as const } },
    { publishedAt: { less_than_equal: new Date().toISOString() } },
  ],
})

// Media URLs already carry serverURL in production and are relative elsewhere.
export const absoluteUrl = (url: string): string => (url.startsWith('http') ? url : `${SITE_URL}${url}`)
