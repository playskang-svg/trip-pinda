# trip.pinda.kr 나라별 블로그 작성 지시서 (2026-12-10)

사이트: https://trip.pinda.kr (여행할인 정보센터). Payload CMS. 글은 JSON으로 만들고 부모 에이전트가 시드로 넣는다.
저장소: C:\Window_DEV\trip-pinda (읽기는 자유, 쓰기는 자기 출력 파일 하나만)

## 네가 할 일
1. 배정된 나라/도시 범위 안에서 **글 25편**을 쓴다.
2. 키워드는 `scripts/keywords/<country>.json` (네이버 검색광고 월간 검색량 vol = PC+모바일, comp = 광고 경쟁도) 에서 고른다.
   - 배정된 도시가 들어간 키워드만 쓴다(나라 전체 키워드는 A파트 담당).
   - 검색량 큰 대표 키워드(예: 오사카여행)를 정면으로 노리지 말고, 그 키워드를 포함한 **롱테일**(도시+대상+상황+궁금한 점)로 좁힌다. 예: "오사카 1월 날씨, 옷차림과 실내 일정 짜기", "후쿠오카 부모님 여행 2박 3일, 걷는 거리 줄이는 숙소 위치".
   - 지금 시기(12월 중순 작성, 1~2월 출발·2027년 설 연휴(2월 초, 날짜를 쓸 땐 공식 달력으로 확인)·겨울방학) 트렌드 키워드를 25편 중 최소 8편에 반영한다(겨울, 1월, 2월, 설 연휴, 눈, 온천, 일루미네이션, 연말 등).
   - 한 편 = 메인 키워드 1개 + 보조 키워드 3~5개(같은 파일에서 검색량 있는 연관어). 25편끼리 메인 키워드가 겹치지 않게.
   - `scripts/keywords/_existing-posts.txt` 의 기존 글과 주제가 겹치지 않게(겹치면 다른 각도로 좁히고 related 로 연결).
3. 출력: `scripts/posts/<country>-<part>.json` (JSON 배열, 25개 객체). 다른 파일은 만들거나 고치지 않는다.
4. 다 쓰면 `node scripts/check-posts.mjs scripts/posts/<country>-<part>.json` 를 실행해 errors 0 이 될 때까지 고친다. (저장소 폴더에서 실행)
5. 최종 답변: 파일 경로, 편수, 글 제목 25개와 각 메인 키워드(검색량), 확인 못 한 사실이 있으면 목록. 짧게.

## 글 객체 형식 (TypeScript 타입 그대로)
```
{
  slug: string        // 영문 소문자-하이픈, 나라·도시·주제 (예: 'osaka-january-weather-outfit'). 고유해야 함
  title: string       // 메인 키워드를 맨 앞에. 32~45자. 질문형/숫자형 권장. '여기어때', '찜카' 절대 금지
  hook: string        // 제목 아래 한 줄. 독자가 놓치면 손해 보는 사실 하나 (40자 안팎)
  summary: string     // 검색 결과 설명문. 메인 키워드 포함, 답을 먼저 (90~140자)
  category: 'blog' | 'hotels' | 'flights' | 'tours' | 'transport' | 'rentcar' | 'esim' | 'package'
  hero: string        // public/photos 파일명. 쓸 수 있는 값: tokyo osaka kyoto fukuoka sapporo okinawa danang nhatrang phuquoc hanoi hochiminh bangkok phuket chiangmai taipei shanghai hongkong seoul busan jeju gangneung sokcho gyeongju yeosu incheon yangyang jeonju gapyeong tongyeong chuncheon pyeongchang namhae geoje daegu daejeon suwon cheonan gwangju ulsan pohang hotels flights tours transport rentcar esim package posts hero deals
  deals: string[]     // 글과 맞는 할인 0~3개. scripts/keywords/_deals.txt 의 'deal key' 값만
  related: string[]   // 2~3개. 기존 글 slug(_existing-posts.txt) 또는 같은 파일 안 다른 글 slug
  body: Block[]
}
Block =
 | { h2: string } | { h3: string }
 | { p: string } | { p: (string | { text: string, link: string })[] }   // 인라인 링크는 링크 키
 | { ul: string[] } | { ol: string[] }
 | { cta: { hook: string, name: string, button: string, link: string } } // link = 링크 키
 | { compare: { caption: string, columns: string[], rows: { label: string, cells: string[] }[] } } // 표. columns 개수 = cells 개수
```
예시 글은 `scripts/seed-trends.ts`, `scripts/seed-blog.ts` 를 열어 문체와 구조를 따라 한다.

## 링크(제휴) 규칙 — 수익이 걸린 부분
- 링크 키는 `scripts/keywords/_links.txt` 에 있는 키만. 없는 키를 지어내면 CTA가 통째로 빠진다.
- 한 글에 cta 3~5개. 글 흐름에 맞는 위치(숙소 이야기 뒤에 호텔 목록, 투어 이야기 뒤에 투어 등). 같은 링크 두 번 금지.
- 도시 전용 링크가 없으면 나라·상위 링크로 대체(예: 타이중 투어 → tour-klook-taipei 대신 trip-coupon-activity 나 trip-home 같은 범용, 파타야 호텔 → trip-hotels/agoda-home). 엉뚱한 도시 링크를 그 도시인 척 쓰지 말 것: name 은 링크가 실제로 여는 페이지 이름으로.
- 코드가 있는 할인은 본문에서 코드와 조건을 한 번 정확히 적고 해당 링크 cta 를 바로 붙인다(코드는 그 링크로 들어가야 적용됨). 코드·조건·기한은 `_deals.txt` 와 `scripts/seed-data.ts` 의 deals 와 글자 하나 다르지 않게. 12월 31일 종료 코드는 "2026년 12월 31일까지"라고 쓴다.
- 일본 글: JPTK15(일본 입장권 15%, USJ 제외)·JPTP15(일본 교통 15%, JR패스·주유패스 제외) → link 'trip-gojapan'. 일본 호텔 → '일본호텔20%KLK'(클룩, 최대 6만 원) → link 'klook-coupon'.
- 항공권 글: 트립닷컴 3HAFLT3(3%, 최대 1만 2천 원) + 도시별 flight-trip-* 링크, 트래블로카 3HRSN.
- 중국 글: 트래블로카 KRCN50/KRCNFL → 'traveloka-china', 클룩 중국 888 → 'klook-china'.
- 이심: 유심사 'usimsa-home'(코드 없이 20%), 마이리얼트립 마이심 'myrealtrip-mysim'/'myrealtrip-mysim-open'. 패키지: 'myrealtrip-pkc', 'hanatour-home', 땡처리 'ttang-home'.
- 국내(한국) 숙소는 hotel-yeogi-<도시> 와 yeogi-<번호>(개별 호텔) 링크, 쿠폰은 '국내 숙소 쿠폰팩'(link yeogi-coupon-1130). 이때도 제목·본문에 '여기어때' 대신 '숙소 쿠폰팩', '국내 숙소 앱' 같은 말을 쓴다(제목에는 절대 금지, 본문은 가급적 피함).

## 글쓰기 규칙
- 독자 = 30~60대 한국인(특히 가족·부모님 동반·커플 여행 준비자). 답을 먼저, 첫 2~3문장에 핵심.
- 본문 공백 제외 1,800~2,600자. h2 5~7개, 각 h2 아래 p 1~3개(문단 2~3문장), ul/ol/compare 적극 활용(모바일에서 읽기 쉽게).
- h2 에 보조 키워드를 자연스럽게 넣는다. 첫 p 에 메인 키워드.
- 마지막 두 섹션: `{ h2: '자주 묻는 질문' }` + ul 로 Q/A 3개("Q. …? A. …" 한 줄씩), 그다음 `{ h2: '결론' }` + `{ p: '✅ 한 줄 정리: …' }`.
- 직접 가 본 것처럼 쓰지 않는다(체험담·"제가 묵어보니" 금지). 공개 정보·판매처 정보·공식 안내를 정리한 글이다.
- 가격(원·엔·달러 숫자)은 쓰지 않는다. 할인코드의 할인액·조건만 예외. "가격은 날짜마다 바뀌니 링크에서 확인" 식으로.
- 바뀔 수 있는 사실(입국 제도, 운영 시간, 휴관일, 축제 날짜, 교통 패스 구성, 항공 노선 취항)은 웹 검색으로 확인하고 "2026년 12월 기준" + 확인할 공식처(관광청·운영사·대사관)를 적는다. 확인 못 한 건 단정하지 말고 빼거나 "출발 전 공식 사이트에서 확인" 으로 쓴다.
  - 확인된 최신 사실: 중국은 한국 일반여권 무비자(최장 30일)를 **2028년 12월 31일까지 연장**(중국 외교부 2026-12-01 발표, 주한중국대사관 2026-12-02 공지).
- 과장 금지('무조건', '최저가 보장', '100%'), 낚시 금지. 이모지는 결론의 ✅ 하나만.
- 문장은 존댓말 평서문(~입니다/~하세요). 번역투·같은 어미 반복 피하기.
- 같은 파일 25편이 서로 related 로 이어지게(같은 도시끼리), 기존 글과도 연결.
