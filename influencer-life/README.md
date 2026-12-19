# 인플루언서 되기 (INFLUENCER LIFE)

가상의 인터넷 세계에서 팔로워 0명으로 시작해 유명인이 되어 가는 인생 시뮬레이션 게임.
모바일 우선 웹앱(PWA)이며, 빌드 과정과 외부 의존성, AI API 호출이 전혀 없습니다.

## 실행

정적 파일만으로 동작합니다. 이 폴더를 아무 정적 서버로 열면 됩니다.

```bash
cd influencer-life
python3 -m http.server 8080     # 또는: npx serve .
# 브라우저(모바일 화면 권장)에서 http://localhost:8080
```

`index.html`을 파일로 직접 열어도 플레이할 수 있습니다(이 경우 PWA 설치·오프라인 캐시만 꺼집니다).
PWA 설치는 HTTPS 또는 localhost에서 "홈 화면에 추가"로 가능합니다.

## 게임 구성

| 영역 | 내용 |
| --- | --- |
| 플랫폼 3종 | **비비드**(영상) · **모먼**(사진/숏폼/스토리) · **수다**(텍스트). 제작 시간, 선택 옵션, 조회수 꼬리, 바이럴 방식, 수익 모델이 서로 다릅니다. |
| 콘텐츠 | 플랫폼별 32개 템플릿 × 포맷 × 제목/썸네일/캡션/말투 선택. 분야 적합도·트렌드·시간대·업로드 피로도·소재 반복이 성과에 반영됩니다. |
| 댓글 | 가상 유저 페르소나 30종, 댓글 470여 개(+ 커뮤니티 댓글·라이브 채팅 190여 개). 계정 규모·호감도·논란 상황·콘텐츠 태그로 걸러 뽑고 중복을 막습니다. 답글(다정/재치/단호)과 좋아요 가능. |
| 바이럴 | 5단계(소규모 확산 → 전국구 화제), 22가지 바이럴 유형, 부정적 바이럴 포함. |
| 알림·커뮤니티 | 실제 게임 사건과 연결된 알림 센터, 7개 게시판의 가상 커뮤니티(내 바이럴·논란·광고·라이벌 사건이 글로 올라옴). |
| 라이벌 | 16명이 매일 독립적으로 성장. 응원·합방 제안·저격, 라이벌 이벤트 10종. |
| 논란 | 32종 사건 × 7가지 대응. 사건 종류, 실제 잘못 여부(속마음 힌트), 신뢰도·충성도에 따라 결과가 달라지고 여론 반전도 일어납니다. |
| 라이브 | 8가지 방송, 실시간 채팅·후원·시청자 수, 행동 5종, 돌발 이벤트 8종. |
| 수익 | 영상 수익, 광고 22종(진행 방식 5가지, 뒷광고 위험), 공동구매 13종(샘플 검수), 라이브 후원, 상점 18종. |
| 장기 요소 | 등급 8단계·해금 9단계, 업적/칭호 46개, 엔딩 13개, 성장 통계, 새 게임 재도전. |

## 수익 구조 (v1.1)

무료 배포 + 보상형 광고 + 인앱결제 모델입니다. 결제 없이도 모든 콘텐츠와 엔딩을 볼 수 있습니다.

- **보상형 광고**: 부스트·팔로워·다이아를 받는 선택형 광고(하루 5회, 패스 이용 시 10회).
- **인앱 상품**(`D.iap`): 광고 제거, 스타터 팩, 크리에이터 패스(30일), 다이아 3종.
- **다이아 상점**(`D.gemShop`): 부스트 묶음, 급전, 위기관리 컨설팅, 합방 확정권, 닉네임 변경권, 프레임. 다이아는 업적·출석·광고로도 모입니다.
- **게임머니 사용처(라이프)**: 집·차·직원(일급)·사업(일일 수익)·기부. 번 돈이 성과 보너스와 자산 등급으로 돌아옵니다.

## v1.1에서 추가된 것

- 갤러리에서 프로필 사진 선택(기기 안에서 160px로 줄여 세이브에 저장, 업로드 없음)
- 1만 명부터 팬 애칭 짓기 → 댓글·라이브 채팅에 반영
- DM함: 팬·악플러·부탁·수상한 제안·고민 상담·취재·선 넘는 DM. 답장에 따라 미담/박제로 커뮤니티에 올라가 평판이 오르내림
- 직접 입력: 댓글 답글, DM, 라이브에서 직접 쓴 말을 규칙 기반으로 톤(다정·재치·단호·사과·막말) 판별해 반응
- 현실 이벤트 12종 추가(병크 인플루언서 편들기, 사이버 렉카, 단톡방 유출, 뒷광고 유혹 등)
- 그라데이션을 걷어낸 플랫 디자인, 선형 아이콘 탭바

## 스토어 출시

웹앱이므로 Capacitor로 감싸 Android/iOS 패키지를 만들 수 있습니다(아직 이 저장소에는 포함하지 않았습니다).
`IL.Pay.provider`에 스토어 결제(예: RevenueCat), `IL.Ads.provider`에 AdMob 보상형 광고를 연결하고 `js/config.js`의 시뮬레이션 플래그를 끄면 됩니다.

## 프로젝트 구조

```
index.html            앱 셸
manifest.webmanifest  PWA 매니페스트
sw.js                 서비스 워커(오프라인 캐시)
css/style.css         스타일
js/config.js          가격·체험판·광고/결제 시뮬레이션 설정
js/core/
  util.js             난수·포맷 유틸
  store.js            저장 모듈(어댑터 교체로 서버 저장 전환 가능, 백업 슬롯·내보내기/불러오기)
  engine.js           규칙 기반 게임 엔진(DOM 비의존, 상태는 순수 JSON)
  services.js         광고 보상(Ads) · 결제(Pay) · 사운드(Sfx) 모듈
js/core/extra.js      말투 판별·DM·박제·라이프·다이아(엔진 확장)
js/data/extra.js      DM, 라이프, 스토어 상품, 추가 이벤트
js/data/              사전 제작 데이터
  base.js             platformTypes, creatorCategories, 등급/해금, userPersonas, 상점, 광고 보상
  contents.js         contentTemplates
  comments.js         commentTemplates
  events.js           viralEvents, controversyEvents, 랜덤/라이벌 이벤트, trendEvents
  world.js            communityPosts, communityComments, rivalCreators, brandOffers, productOffers, notificationTemplates
  live.js             liveChatTemplates, 라이브 행동·돌발 이벤트
  meta.js             achievementData, endingData
js/ui/                화면(core, setup, tabs, pages, live, popups)
js/main.js            부트스트랩
```

엔진(`IL.G`)은 화면과 분리되어 있어 Node에서 그대로 불러 밸런스 시뮬레이션을 돌릴 수 있습니다.

## 출시 전 연결 지점

- **결제**: `js/config.js`의 `simulatedPayment`를 `false`로 바꾸고 `IL.Pay.provider = { purchase(productId) → Promise<boolean>, restore() }`를 연결합니다. 지금은 테스트 결제(실제 청구 없음)입니다.
- **광고 SDK**: `simulatedAds`를 `false`로 바꾸고 `IL.Ads.provider = { showRewarded() → Promise<boolean> }`를 연결합니다. 보상 지급 로직(`G.claimAdReward`)은 그대로 재사용됩니다.
- **서버 저장**: `IL.Store.adapter`(get/set/del)를 교체합니다.
- 서비스 워커는 배포 때마다 `sw.js`의 `CACHE` 버전을 올려 주세요.
