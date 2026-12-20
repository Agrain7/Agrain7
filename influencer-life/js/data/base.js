/* 인플루언서 되기 — 기본 데이터: 플랫폼, 분야, 등급, 페르소나, 장비 */
(function (g) {
  const IL = (g.IL = g.IL || {});
  const D = (IL.D = IL.D || {});

  /* ───────── platformTypes ───────── */
  D.platforms = {
    video: {
      id: 'video', name: '비비드', en: 'VIVID', emoji: '🎬', unit: '구독자', color: '#ff0033',
      tagline: '영상으로 세상을 사로잡는 곳',
      desc: '영상 하나에 공이 많이 들지만, 한번 터지면 오래오래 조회수가 쌓여요. 조회수가 곧 수익!',
      traits: ['제작 6시간', '롱런하는 조회수', '영상 광고 수익'],
      metrics: ['조회수', '좋아요', '댓글', '공유'],
      formats: [{ id: 'video', name: '영상', emoji: '🎬', h: 6, reach: 1.45, desc: '기획·촬영·편집까지 6시간' }],
      opts: [
        { key: 'title', label: '제목 스타일', items: [
          { id: 'honest', name: '정직한 제목', hint: '신뢰 ↑ · 전환 ↑', reach: 0.9, conv: 1.2, fx: { trust: 1 } },
          { id: 'curious', name: '궁금증 유발', hint: '클릭률 ↑', reach: 1.15 },
          { id: 'aggro', name: '어그로 제목', hint: '조회수 ↑↑ · 악플·논란 위험', reach: 1.45, viral: 1.3, hate: 1.6, risk: 1.6, fx: { trust: -2, contro: 2 } } ] },
        { key: 'thumb', label: '썸네일', items: [
          { id: 'clean', name: '깔끔한 디자인', hint: '전문성 ↑', fx: { exp: 1 } },
          { id: 'face', name: '표정 클로즈업', hint: '친근함 ↑ · 클릭 ↑', reach: 1.1, fx: { friend: 1 } },
          { id: 'shock', name: '자극적인 썸네일', hint: '클릭 ↑↑ · 호감 ↓', reach: 1.3, hate: 1.3, fx: { like: -1 } } ] }
      ],
      fatigueFree: 2, tailShare: 0.5, tailHours: 72, revPerView: 1.3, revMinF: 1000, offerMinF: 5000, payMult: 1.0
    },
    photo: {
      id: 'photo', name: '모먼', en: 'MOMEN', emoji: '📸', unit: '팔로워', color: '#d6336c',
      tagline: '한 장의 순간, 15초의 중독',
      desc: '사진은 꾸준한 저장과 팬을, 숏폼은 한 방의 바이럴을 노려요. 협찬 제안이 가장 빨리 와요.',
      traits: ['사진·숏폼·스토리', '저장과 공유', '협찬이 주 수익'],
      metrics: ['좋아요', '조회수', '저장', '공유'],
      formats: [
        { id: 'photo', name: '사진 게시물', emoji: '🖼️', h: 2, reach: 0.85, viral: 0.5, conv: 1.25, desc: '안정적 · 저장 많음 · 전환 좋음' },
        { id: 'short', name: '숏폼', emoji: '🎞️', h: 3, reach: 1.15, viral: 1.7, conv: 0.8, vari: 1.6, desc: '복불복 · 터지면 크게 터짐' },
        { id: 'story', name: '스토리', emoji: '⭕', h: 1, reach: 0.22, viral: 0, conv: 0.4, fx: { friend: 2, loyal: 1 }, desc: '가벼운 소통 · 친근함 ↑' }
      ],
      opts: [
        { key: 'cap', label: '캡션 톤', items: [
          { id: 'mood', name: '감성 캡션', hint: '좋아요 ↑ · 호감 ↑', fx: { like: 1 }, likeR: 1.2 },
          { id: 'tip', name: '정보 캡션', hint: '저장 ↑ · 전문성 ↑', fx: { exp: 1 }, saveR: 1.6 },
          { id: 'fun', name: '웃긴 캡션', hint: '공유 ↑ · 화제성 ↑', fx: { buzz: 1 }, shareR: 1.5, viral: 1.15 } ] },
        { key: 'tag', label: '해시태그', items: [
          { id: 'few', name: '적당히', hint: '무난' },
          { id: 'trend', name: '트렌드 태그', hint: '트렌드와 맞으면 대박', trendRide: 1 },
          { id: 'spam', name: '태그 도배', hint: '노출 ↑ · 신뢰 ↓', reach: 1.3, fx: { trust: -1, like: -1 } } ] }
      ],
      fatigueFree: 3, tailShare: 0.25, tailHours: 36, revPerView: 0, revMinF: 0, offerMinF: 3000, payMult: 1.35
    },
    text: {
      id: 'text', name: '수다', en: 'SUDA', emoji: '💬', unit: '팔로워', color: '#1d9bf0',
      tagline: '한 줄이면 충분해',
      desc: '글 하나 쓰는 데 1시간! 재게시와 인용을 타고 순식간에 퍼지지만, 말 한마디에 불타기도 쉬워요.',
      traits: ['작성 1시간', '재게시 연쇄 확산', '말실수 주의'],
      metrics: ['노출', '좋아요', '재게시', '인용'],
      formats: [
        { id: 'post', name: '글쓰기', emoji: '✏️', h: 1, reach: 0.6, viral: 1.1, desc: '가볍게 한 줄' },
        { id: 'quote', name: '인용 글', emoji: '🔁', h: 1, reach: 0.7, viral: 1.25, hate: 1.3, conv: 0.85, desc: '화제의 글에 한마디 얹기' }
      ],
      opts: [
        { key: 'tone', label: '말투', items: [
          { id: 'plain', name: '담백하게', hint: '신뢰 ↑', fx: { trust: 1 }, conv: 1.1 },
          { id: 'wit', name: '드립 섞어서', hint: '화제성 ↑ · 확산 ↑', viral: 1.25, fx: { buzz: 1 } },
          { id: 'hot', name: '매운맛으로', hint: '노출 ↑↑ · 논란 위험', reach: 1.4, viral: 1.5, hate: 2, risk: 2, fx: { contro: 2 } } ] },
        { key: 'ride', label: '올리는 방식', items: [
          { id: 'solo', name: '그냥 올리기', hint: '무난' },
          { id: 'trend', name: '실시간 트렌드에 얹기', hint: '트렌드와 맞으면 대박', trendRide: 1 },
          { id: 'thread', name: '타래로 길게', hint: '전문성 ↑ · 전환 ↑', reach: 0.9, conv: 1.25, fx: { exp: 1 } } ] }
      ],
      fatigueFree: 6, tailShare: 0.12, tailHours: 12, revPerView: 0.12, revMinF: 5000, offerMinF: 5000, payMult: 0.8
    }
  };

  /* ───────── creatorCategories ───────── */
  D.cats = {
    vlog: ['브이로그', '🎒'], food: ['먹방', '🍜'], beauty: ['뷰티', '💄'], fashion: ['패션', '👗'], game: ['게임', '🎮'],
    daily: ['일상', '☕'], talk: ['토크', '🎙️'], story: ['썰·사연', '📖'], info: ['지식·정보', '📚'], love: ['연애·심리', '💘'],
    challenge: ['챌린지', '🔥'], review: ['리뷰', '🔍'], variety: ['관찰 예능', '👀'], prank: ['몰래카메라', '🙈'],
    travel: ['여행', '✈️'], fitness: ['운동·다이어트', '💪'], meme: ['웃긴 짤·밈', '🤣'], empathy: ['공감 콘텐츠', '🫶'],
    celeb: ['셀럽·라이프스타일', '✨'], dance: ['댄스·챌린지', '💃'], humor: ['유머 계정', '😆'], psych: ['심리·인간관계', '🧠'],
    debate: ['논쟁·토론', '⚔️'], issue: ['커뮤니티 이슈', '📢'], zzal: ['짤 계정', '🖼️'], pet: ['반려동물', '🐾']
  };
  D.platCats = {
    video: ['vlog', 'food', 'beauty', 'fashion', 'game', 'daily', 'talk', 'story', 'info', 'love', 'challenge', 'review', 'variety', 'prank', 'pet', 'travel', 'fitness'],
    photo: ['beauty', 'fashion', 'daily', 'travel', 'food', 'fitness', 'meme', 'empathy', 'love', 'info', 'celeb', 'dance', 'pet'],
    text: ['humor', 'daily', 'meme', 'psych', 'love', 'info', 'empathy', 'debate', 'issue', 'zzal', 'pet', 'travel', 'food']
  };

  /* 계정 콘셉트: 초기 성향 보정 */
  D.concepts = [
    { id: 'warm', name: '다정한 옆집 친구', emoji: '🌷', desc: '친근함과 호감으로 승부', fx: { friend: 12, like: 6 } },
    { id: 'pro', name: '믿고 보는 전문가', emoji: '🎓', desc: '전문성과 신뢰가 무기', fx: { exp: 14, trust: 8 } },
    { id: 'fun', name: '웃수저 드립러', emoji: '🤪', desc: '화제성 만렙, 가끔 선 넘음', fx: { buzz: 14, friend: 4, contro: 4 } },
    { id: 'hot', name: '할 말은 하는 매운맛', emoji: '🌶️', desc: '화제성 폭발, 논란도 함께', fx: { buzz: 18, contro: 10, trust: -4 } },
    { id: 'mood', name: '감성 가득 무드메이커', emoji: '🌙', desc: '충성 팬이 잘 붙는 타입', fx: { loyal: 10, like: 6 } }
  ];
  D.calls = ['언니', '오빠', '누나', '형', '님'];
  D.avatars = ['🐰', '🐱', '🐶', '🦊', '🐻', '🐼', '🐹', '🐥', '🦄', '🐧', '🍑', '🍓', '🌸', '⭐', '🌙', '🎀', '👾', '🧸', '🍀', '🫧'];
  D.avatarBgs = ['#ffd6e0', '#e0d4ff', '#cfe9ff', '#d3f5e4', '#fff1c1', '#ffdcc7', '#f8d0f0', '#d9f0ee'];

  /* ───────── 등급 ───────── */
  D.levels = [
    { min: 0, name: '무명 계정', emoji: '🌱' },
    { min: 100, name: '신규 크리에이터', emoji: '🌿' },
    { min: 1000, name: '마이크로 인플루언서', emoji: '🌼' },
    { min: 10000, name: '성장형 인플루언서', emoji: '🌟' },
    { min: 50000, name: '유명 인플루언서', emoji: '💫' },
    { min: 100000, name: '메가 인플루언서', emoji: '🔥' },
    { min: 500000, name: '대형 인플루언서', emoji: '👑' },
    { min: 1000000, name: '셀럽', emoji: '💎' }
  ];
  D.unlocks = [
    { f: 100, key: 'fan', name: '첫 팬 댓글', desc: '찐팬이 댓글을 달기 시작해요.' },
    { f: 500, key: 'viral', name: '바이럴 가능', desc: '이제 게시물이 본격적으로 바이럴을 탈 수 있어요.' },
    { f: 1000, key: 'live', name: '라이브 방송', desc: '실시간으로 팬들과 소통해 보세요.' },
    { f: 5000, key: 'ad', name: '협찬 제안', desc: '브랜드에서 광고 제안이 오기 시작해요.' },
    { f: 10000, key: 'gb', name: '공동구매', desc: '공동구매를 열 수 있어요.' },
    { f: 50000, key: 'bigad', name: '대형 브랜드 광고', desc: '대기업 광고 제안이 도착해요.' },
    { f: 100000, key: 'fandom', name: '팬덤 형성', desc: '팬 계정이 생기고 팬덤이 움직여요.' },
    { f: 500000, key: 'collab', name: '톱 인플루언서 합방', desc: '최정상 인플루언서와 합방할 수 있어요.' },
    { f: 1000000, key: 'celeb', name: '셀럽 등급', desc: '특별 엔딩을 볼 수 있어요.' }
  ];

  /* ───────── userPersonas (30종) ─────────
     tone: p 긍정 / x 중립 / n 부정,  w 기본 가중치, minF 등장 최소 규모 */
  D.personas = [
    { id: 'fan', name: '찐팬', tone: 'p', w: 10, minF: 100, fan: 1 },
    { id: 'follower', name: '일반 팔로워', tone: 'p', w: 14, minF: 0 },
    { id: 'passer', name: '지나가던 사람', tone: 'x', w: 12, minF: 0 },
    { id: 'infoer', name: '정보 공유형', tone: 'x', w: 5, minF: 0 },
    { id: 'nosy', name: '오지랖형', tone: 'x', w: 4, minF: 300 },
    { id: 'jealous', name: '질투형', tone: 'n', w: 3, minF: 3000 },
    { id: 'sarcastic', name: '비꼬는 사람', tone: 'n', w: 3, minF: 1000 },
    { id: 'hater', name: '악플러', tone: 'n', w: 3, minF: 1000 },
    { id: 'praiser', name: '무조건 칭찬하는 사람', tone: 'p', w: 7, minF: 0 },
    { id: 'logic', name: '논리적인 반박형', tone: 'n', w: 3, minF: 500 },
    { id: 'troll', name: '어그로형', tone: 'n', w: 2, minF: 2000 },
    { id: 'joker', name: '유머형', tone: 'p', w: 9, minF: 0 },
    { id: 'empath', name: '공감형', tone: 'p', w: 9, minF: 0 },
    { id: 'immersed', name: '과몰입형', tone: 'p', w: 5, minF: 0 },
    { id: 'oldfan', name: '오래전부터 지켜본 팬', tone: 'p', w: 5, minF: 3000, fan: 1 },
    { id: 'comparer', name: '타 계정과 비교하는 사람', tone: 'n', w: 2, minF: 5000 },
    { id: 'spreader', name: '논란을 퍼뜨리는 사람', tone: 'n', w: 0, minF: 1000, crisis: 1 },
    { id: 'demander', name: '해명을 요구하는 사람', tone: 'n', w: 0, minF: 1000, crisis: 1 },
    { id: 'fandom', name: '팬덤을 형성하는 사람', tone: 'p', w: 5, minF: 10000, fan: 1 },
    { id: 'indifferent', name: '무심한 사람', tone: 'x', w: 6, minF: 0 },
    { id: 'grammar', name: '맞춤법 지적형', tone: 'x', w: 2, minF: 200 },
    { id: 'buyer', name: '제품 구매 인증형', tone: 'p', w: 0, minF: 1000, tags: ['ad', 'review', 'beauty', 'fashion', 'food'] },
    { id: 'asker', name: '질문형', tone: 'x', w: 7, minF: 0 },
    { id: 'stalker', name: '지나친 사생활 관심형', tone: 'x', w: 2, minF: 5000 },
    { id: 'expert', name: '전문가형', tone: 'x', w: 3, minF: 500 },
    { id: 'memer', name: '밈 활용형', tone: 'p', w: 6, minF: 0 },
    { id: 'cynic', name: '냉소적인 사람', tone: 'n', w: 3, minF: 2000 },
    { id: 'moved', name: '감동받는 사람', tone: 'p', w: 5, minF: 0 },
    { id: 'rivalfan', name: '경쟁 계정 팬', tone: 'n', w: 2, minF: 8000 },
    { id: 'contrarian', name: '무조건 반대하는 사람', tone: 'n', w: 2, minF: 1500 }
  ];

  /* 가상 유저 닉네임 재료 */
  D.nickA = ['말랑', '퇴근', '새벽', '감자', '복숭아', '몽글', '졸린', '배고픈', '소심한', '행복한', '무념', '아아', '민트', '초코', '구름', '달빛', '귤', '치즈', '두부', '망고', '도토리', '햇살', '라떼', '젤리', '고양이', '쿼카', '수달', '토끼', '곰돌', '별사탕', '떡볶이', '마라', '단호박', '월요병', '집순이', '야근', '방구석', '소금빵', '붕어빵', '쫀득'];
  D.nickB = ['이', '러버', '요정', '집사', '마니아', '도리', '인간', '주의보', '단', '좋아', '중독', '_official', '._.', '99', '00', '01', '02', '77', 'zz', '__', '덕후', '쟁이', '꾼', '맘', '씨', '님', '킴', '팍', 'ee', '둥이'];
  D.nickAnon = ['ㅇㅇ', '익명', '지나가던행인', '눈팅러', '뉴비', 'user' , '손님', '방랑자'];

  /* ───────── 장비·상점 ───────── */
  D.shop = [
    { id: 'cam1', cat: '제작 장비', emoji: '📱', name: '최신 스마트폰', price: 300000, fx: { reach: 0.03 }, desc: '화질이 좋아져요. 성과 +3%' },
    { id: 'cam2', cat: '제작 장비', emoji: '📷', name: '미러리스 카메라', price: 1500000, fx: { reach: 0.05 }, desc: '프로 느낌 물씬. 성과 +5%' },
    { id: 'cam3', cat: '제작 장비', emoji: '🎥', name: '시네마 카메라', price: 8000000, fx: { reach: 0.07 }, desc: '영화 같은 퀄리티. 성과 +7%' },
    { id: 'bg1', cat: '촬영 배경', emoji: '🪴', name: '감성 소품 세트', price: 150000, fx: { like: 0.03 }, desc: '분위기가 살아요. 좋아요 +3%' },
    { id: 'bg2', cat: '촬영 배경', emoji: '🛋️', name: '홈 스튜디오', price: 2500000, fx: { conv: 0.05 }, desc: '내 공간이 곧 브랜드. 전환 +5%' },
    { id: 'edit1', cat: '편집 도구', emoji: '✂️', name: '편집 앱 프로 버전', price: 99000, fx: { viral: 0.05 }, desc: '컷 편집이 쫀득해져요. 바이럴 확률 +5%' },
    { id: 'edit2', cat: '편집 도구', emoji: '💻', name: '고성능 편집용 노트북', price: 3200000, fx: { viral: 0.08 }, desc: '편집 속도 = 트렌드 속도. 바이럴 확률 +8%' },
    { id: 'live1', cat: '라이브 장비', emoji: '💡', name: '링라이트', price: 80000, fx: { live: 0.1 }, desc: '얼굴이 환해져요. 라이브 시청자 +10%' },
    { id: 'live2', cat: '라이브 장비', emoji: '🎙️', name: '방송용 마이크', price: 450000, fx: { live: 0.15 }, desc: '목소리가 꿀. 라이브 시청자 +15%' },
    { id: 'live3', cat: '라이브 장비', emoji: '🎛️', name: '방송 송출 세트', price: 2800000, fx: { live: 0.2, donate: 0.2 }, desc: '후원 알림까지 화려하게. 시청자·후원 +20%' },
    { id: 'frame1', cat: '프로필 꾸미기', emoji: '🌸', name: '벚꽃 프레임', price: 50000, frame: 'sakura', desc: '프로필에 벚꽃 테두리' },
    { id: 'frame2', cat: '프로필 꾸미기', emoji: '🌈', name: '무지개 프레임', price: 200000, frame: 'rainbow', desc: '프로필에 무지개 테두리' },
    { id: 'frame3', cat: '프로필 꾸미기', emoji: '👑', name: '골드 프레임', price: 3000000, frame: 'gold', desc: '성공한 사람만의 금테' },
    { id: 'badge', cat: '프로필 꾸미기', emoji: '✅', name: '인증 배지', price: 1000000, badge: 1, minF: 10000, desc: '닉네임 옆 인증 마크 (1만 명부터)' },
    { id: 'sp1', cat: '특별 아이템', emoji: '📈', name: '트렌드 리포트', price: 60000, use: { boost: 'trendPeek', n: 3 }, consumable: 1, desc: '3일간 다음 트렌드를 미리 알려줘요' },
    { id: 'sp2', cat: '특별 아이템', emoji: '🎬', name: '전문 편집자 의뢰', price: 250000, use: { boost: 'quality', n: 1 }, consumable: 1, desc: '다음 게시물 성과 +40%' },
    { id: 'sp3', cat: '특별 아이템', emoji: '🎁', name: '팔로워 감사 이벤트', price: 400000, use: { fx: { loyal: 8, friend: 5, like: 3 } }, consumable: 1, desc: '팬 충성도·친근함이 올라요' },
    { id: 'sp4', cat: '특별 아이템', emoji: '🧑‍⚖️', name: '이미지 컨설팅', price: 1200000, use: { fx: { contro: -12, trust: 5 } }, consumable: 1, desc: '논란도를 낮추고 신뢰를 회복해요' }
  ];

  /* ───────── 광고 시청 보상 ───────── */
  D.adRewards = [
    { id: 'viral2', emoji: '🚀', name: '바이럴 확률 2배', desc: '다음 게시물 1개', boost: 'viral2', n: 1 },
    { id: 'reach3', emoji: '👁️', name: '노출 3배', desc: '다음 게시물 1개', boost: 'reach3', n: 1 },
    { id: 'fbonus', emoji: '👥', name: '팔로워 보너스', desc: '즉시 팔로워 지급', followers: 1 },
    { id: 'craft', emoji: '⚡', name: '제작 부스트', desc: '다음 게시물 제작 시간 0', boost: 'instant', n: 1 },
    { id: 'rush', emoji: '⏩', name: '반응 바로 보기', desc: '지금 들어오는 중인 반응을 한 번에 받기', rush: 1 },
    { id: 'gem2', emoji: '💎', name: '다이아 2개', desc: '스토어에서 쓸 수 있어요', gems: 2 },
    { id: 'live2x', emoji: '📡', name: '라이브 시청자 2배', desc: '다음 라이브 1회', boost: 'live2', n: 1 }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
