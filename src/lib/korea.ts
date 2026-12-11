import type { Destination } from '@/payload-types'

// Domestic cities carry their region in the country field: '국내 · 강원'.
export const isDomestic = (item: Pick<Destination, 'country'>) => item.country.startsWith('국내')
export const regionOf = (item: Pick<Destination, 'country'>) => item.country.split('·')[1]?.trim() ?? ''
export const REGIONS = ['수도권', '강원', '충청', '전라', '경상', '제주']

// Posts have no city field, and a title like "해운대 오션뷰 호텔" does not name its city.
export const REVIEWS_BY_CITY: Record<string, string[]> = {
  seoul: ['signiel-seoul-review', 'grand-walkerhill-review', 'lotte-hotel-seoul-review', 'josun-palace-review', 'shilla-stay-gwanghwamun-review'],
  incheon: ['inspire-resort-review', 'paradise-city-review'],
  busan: ['signiel-busan-review', 'grand-josun-busan-review', 'paradise-busan-review', 'ananti-busan-cove-review', 'homers-hotel-review'],
  jeju: ['grand-josun-jeju-review', 'parnas-jeju-review', 'shilla-jeju-review', 'lotte-jeju-review', 'haevichi-jeju-review'],
  gangneung: ['st-johns-gangneung-review', 'skybay-gyeongpo-review'],
  sokcho: ['kasia-sokcho-review', 'lotte-resort-sokcho-review'],
  yangyang: ['solbeach-yangyang-review'],
  gyeongju: ['lahan-gyeongju-review'],
  yeosu: ['sono-calm-yeosu-review', 'hiddenbay-yeosu-review'],
  jeonju: ['lahan-jeonju-review'],
  daegu: ['marriott-daegu-review'],
  daejeon: ['onoma-daejeon-review'],
  geoje: ['sono-calm-geoje-review'],
  namhae: ['ananti-namhae-review'],
}
export const ALL_REVIEWS = Object.values(REVIEWS_BY_CITY).flat()

// noluga.com covers these cities with situation lists (rainy day, kids, free parking...).
// One followed body link on the city page only: not in the header, footer or other pages.
export const LOCAL_GUIDES: Record<string, { before: string; anchor: string; after: string; url: string }> = {
  gangneung: {
    before: '숙소를 정했다면 주변 일정도 미리 골라 두세요. 비 오는 날 들를 실내 명소, 반려견과 갈 곳, 무료로 주차할 수 있는 명소는 놀러가의 ',
    anchor: '강릉 가볼 만한 곳 상황별 정리',
    after: '에서 찾을 수 있습니다.',
    url: 'https://noluga.com/gangneung',
  },
  sokcho: {
    before: '설악산과 바닷가 사이에서 일정을 짜고 있다면 아이와 갈 곳, 아침 식사 되는 식당, 반나절 코스를 상황별로 나눠 둔 놀러가의 ',
    anchor: '속초 가볼 만한 곳 안내',
    after: '를 함께 보세요.',
    url: 'https://noluga.com/sokcho',
  },
  cheonan: {
    before: '천안에서 하룻밤 묵는다면 비 오는 날 실내 명소와 아이와 갈 곳, 주차가 편한 대형 카페까지 모은 놀러가의 ',
    anchor: '천안 가볼 만한 곳 정리',
    after: '에서 주변 일정을 골라 보세요.',
    url: 'https://noluga.com/cheonan',
  },
}
