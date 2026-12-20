/* 출시 설정 — 결제·광고 SDK를 붙일 때 이 파일과 core/services.js만 수정하면 된다. */
(function (g) {
  const IL = (g.IL = g.IL || {});
  IL.CONFIG = {
    version: '1.8.0',
    price: 0,               // 무료 배포(수익: 보상형 광고 + 인앱결제)
    paywall: false,         // true로 바꾸면 체험판 → 유료 전환 모델로 동작
    trialFollowers: 1000,   // 체험판에서 도달 가능한 팔로워 수
    simulatedPayment: true, // true: 테스트 결제(실제 청구 없음). 출시 시 실제 결제 모듈 연결 후 false
    simulatedAds: true,     // true: 광고 시청 시뮬레이션. 출시 시 광고 SDK 연결 후 false
    adSeconds: 5,           // 시뮬레이션 광고 길이(초)
    secondsPerGameHour: 60  // 반응이 들어오는 동안 게임 1시간 = 실제 몇 초 (3600이면 실제 시간 그대로)
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
