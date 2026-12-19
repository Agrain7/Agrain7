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

- **결제**: `js/config.js`의 `simulatedPayment`를 `false`로 바꾸고 `IL.Pay.provider = { purchase(productId) → Promise<boolean>, restore() }`를 연결합니다. 지금은 테스트 결제(실제 청구 없음)입니다. 유료 앱으로만 판매한다면 `paywall: false`로 체험판 제한을 끄면 됩니다.
- **광고 SDK**: `simulatedAds`를 `false`로 바꾸고 `IL.Ads.provider = { showRewarded() → Promise<boolean> }`를 연결합니다. 보상 지급 로직(`G.claimAdReward`)은 그대로 재사용됩니다.
- **서버 저장**: `IL.Store.adapter`(get/set/del)를 교체합니다.
- 서비스 워커는 배포 때마다 `sw.js`의 `CACHE` 버전을 올려 주세요.
