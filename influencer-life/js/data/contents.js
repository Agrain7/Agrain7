/* contentTemplates — 플랫폼별 30개 이상
   행 형식: [id, emoji, 기본 제목, 후킹 제목, 아키타입, 어울리는 분야(공백 구분, * = 전체), 댓글 태그, 오버라이드] */
(function (g) {
  const D = g.IL.D;

  /* 아키타입: 콘텐츠 성격별 기본 속성
     reach 기본 노출 배수 / viral 바이럴 확률 / conv 팔로워 전환율 / hate 악플 확률 / risk 논란 확률 / rev 수익 배수 / cmt 댓글 배수 / fx 성향 변화 */
  D.archetypes = {
    safe:  { label: '무난', reach: 1.0, viral: 0.05, conv: 0.05, hate: 0.04, risk: 0.006, rev: 1, cmt: 1, fx: { friend: 1 } },
    emo:   { label: '공감', reach: 1.1, viral: 0.09, conv: 0.055, hate: 0.03, risk: 0.006, rev: 1, cmt: 1.2, fx: { like: 1 } },
    humor: { label: '유머', reach: 1.2, viral: 0.12, conv: 0.045, hate: 0.05, risk: 0.012, rev: 0.9, cmt: 1.1, fx: { buzz: 2 } },
    info:  { label: '정보', reach: 0.9, viral: 0.06, conv: 0.065, hate: 0.03, risk: 0.006, rev: 1.3, cmt: 0.8, fx: { exp: 2, trust: 1 } },
    spicy: { label: '자극', reach: 1.5, viral: 0.16, conv: 0.035, hate: 0.25, risk: 0.07, rev: 1, cmt: 1.8, fx: { buzz: 4, contro: 3, like: -1 } },
    drama: { label: '썰', reach: 1.35, viral: 0.13, conv: 0.04, hate: 0.14, risk: 0.035, rev: 1, cmt: 1.6, fx: { buzz: 3, contro: 1 } },
    fan:   { label: '소통', reach: 0.7, viral: 0.02, conv: 0.03, hate: 0.01, risk: 0, rev: 0.8, cmt: 1.5, fx: { loyal: 3, friend: 3 } },
    pro:   { label: '리뷰', reach: 0.95, viral: 0.05, conv: 0.05, hate: 0.05, risk: 0.01, rev: 1.5, cmt: 0.9, fx: { exp: 1, trust: 2 } },
    big:   { label: '대형 기획', reach: 1.45, viral: 0.15, conv: 0.05, hate: 0.07, risk: 0.02, rev: 1.2, cmt: 1.3, fx: { buzz: 2, like: 1 } },
    sorry: { label: '입장 발표', reach: 1.3, viral: 0.04, conv: 0.01, hate: 0.3, risk: 0, rev: 0.5, cmt: 2, fx: {} }
  };

  const rows = {
    video: [
      ['v01', '☕', '평범한 하루 브이로그', '아무도 안 궁금한 내 하루.vlog', 'safe', 'vlog daily variety', 'daily'],
      ['v02', '💔', '남자친구와 싸운 썰', '3년 사귄 애인이랑 대판 싸웠습니다', 'drama', 'story love talk', 'love story'],
      ['v03', '🤫', '충격적인 비밀 공개', '지금까지 숨겨왔던 얘기 할게요', 'spicy', 'story talk', 'story spicy', { minF: 300 }],
      ['v04', '⚖️', '다이어트 전후 공개', '-12kg 감량 전후 전부 공개합니다', 'emo', 'vlog daily challenge', 'fit'],
      ['v05', '💄', '솔직한 화장품 리뷰', '광고 아님. 이 돈 주고 사지 마세요', 'pro', 'beauty review', 'beauty review'],
      ['v06', '🙈', '친구와 몰래카메라', '10년지기 친구 속이기 (역대급 반응)', 'humor', 'prank variety challenge', 'humor'],
      ['v07', '🙇', '논란에 대한 입장 발표', '안녕하세요. 드릴 말씀이 있습니다', 'sorry', '*', 'apology', { crisis: 1 }],
      ['v08', '💌', '구독자 Q&A', '여러분이 궁금해한 것들 다 답해드림', 'fan', '*', 'qna', { minF: 100 }],
      ['v09', '🫂', '구독자 고민 상담', '사연 읽다가 저도 울었습니다', 'emo', 'talk story love', 'sad story'],
      ['v10', '📦', '신상 제품 언박싱 리뷰', '요즘 난리 난 그 제품, 직접 써봄', 'pro', 'review beauty fashion game', 'review'],
      ['v11', '🍜', '야식 먹방', '새벽 2시 라면 5봉지 먹방', 'safe', 'food', 'food', { over: { reach: 1.15 } }],
      ['v12', '🏝️', '하루 동안 무인도 생활하기', '무인도에서 24시간 버티기', 'big', 'challenge variety vlog', 'humor', { minF: 5000, cost: 300000 }],
      ['v13', '🌶️', '매운 음식 챌린지', '불닭 10단계 도전했다가 응급실 갈 뻔', 'humor', 'food challenge', 'food humor'],
      ['v14', '🎮', '신작 게임 첫 플레이', '이 게임 2시간 만에 접었습니다', 'safe', 'game', 'game', { over: { reach: 1.1 } }],
      ['v15', '🏆', '게임 랭크 도전기', '브론즈에서 다이아까지 (72시간)', 'big', 'game challenge', 'game', { minF: 1000 }],
      ['v16', '👗', '계절 옷장 정리 & 하울', '이번 달 카드값의 원인 (하울)', 'safe', 'fashion vlog daily', 'fashion'],
      ['v17', '📚', '5분 만에 이해하는 지식', '학교에서 절대 안 알려주는 것들', 'info', 'info talk', 'info'],
      ['v18', '🧠', '연애 심리 분석', '이런 사람은 100% 걸러야 합니다', 'info', 'love talk info', 'love info', { over: { viral: 0.09, hate: 0.07 } }],
      ['v19', '🎙️', '요즘 핫한 이슈 토크', '다들 이 얘기 하길래 저도 한마디', 'spicy', 'talk', 'spicy', { over: { risk: 0.06 } }],
      ['v20', '👀', '가족 관찰 카메라', '엄마 몰래 찍은 우리 집 하루', 'emo', 'variety vlog daily prank', 'daily humor'],
      ['v21', '🛒', '편의점 신상 털기', '편의점 신상 전부 먹어봤습니다', 'safe', 'food review', 'food review', { over: { reach: 1.1, viral: 0.07 } }],
      ['v22', '🏠', '룸투어', '6평 원룸 꾸미는 데 얼마 들었을까', 'safe', 'vlog daily', 'daily', { over: { conv: 0.06 } }],
      ['v23', '🌅', '갓생 루틴 브이로그', '새벽 5시 기상 30일 해본 후기', 'info', 'vlog daily info', 'daily fit'],
      ['v24', '💸', '수익 공개', '이 채널로 한 달에 얼마 버는지 공개', 'spicy', '*', 'spicy', { minF: 10000, over: { risk: 0.04, hate: 0.18, viral: 0.18 } }],
      ['v25', '😭', '힘들었던 시절 이야기', '사실 저… 채널 접으려고 했어요', 'emo', 'talk story vlog', 'sad', { minF: 1000, over: { viral: 0.1, fx: { like: 2, loyal: 2 } } }],
      ['v26', '🤝', '다른 크리에이터와 합방', '드디어 만났습니다 (합방)', 'big', '*', 'humor', { minF: 3000 }],
      ['v27', '🎁', '구독자 이벤트 & 선물 추첨', '구독자 감사 이벤트 합니다!!', 'fan', '*', 'qna', { minF: 1000, cost: 100000, over: { fx: { loyal: 5, friend: 3, like: 2 } } }],
      ['v28', '🧪', '직접 실험해 봤습니다', '인터넷 꿀팁 진짜 되는지 검증', 'info', 'info review challenge', 'info humor', { over: { viral: 0.1 } }],
      ['v29', '📞', '전 애인에게 전화 걸기', '헤어진 지 1년, 전화해 봤습니다', 'spicy', 'love prank story', 'love spicy', { over: { risk: 0.05 } }],
      ['v30', '🍱', '하루 식단 공개', '요즘 내가 먹는 것들 (What I eat)', 'safe', 'food vlog daily', 'food fit'],
      ['v31', '💋', '겟레디윗미', '소개팅 가기 전 준비하면서 수다', 'safe', 'beauty fashion talk', 'beauty'],
      ['v32', '🔥', '타 크리에이터 저격', '그 채널, 할 말 있습니다', 'spicy', 'talk', 'spicy', { minF: 3000, over: { reach: 1.8, viral: 0.22, risk: 0.16, hate: 0.35, fx: { buzz: 6, contro: 6, like: -3 } } }]
    ],
    photo: [
      ['p01', '🤳', '셀카', '오늘 상태 좋아서 한 장', 'safe', 'beauty fashion celeb daily', 'selfie'],
      ['p02', '👟', 'OOTD', '오늘의 출근룩', 'safe', 'fashion celeb daily', 'fashion'],
      ['p03', '☕', '일상 사진', '주말 카페에서', 'safe', 'daily empathy travel', 'daily'],
      ['p04', '💄', '화장품 추천', '파우치 속 진짜 찐템만 모음', 'pro', 'beauty info', 'beauty review'],
      ['p05', '✈️', '여행 사진', '여기 진짜 미쳤어요… 인생 여행지', 'emo', 'travel celeb daily', 'travel'],
      ['p06', '🫶', '공감 콘텐츠', '월요일 아침 직장인 특', 'emo', 'empathy meme daily', 'empathy humor'],
      ['p07', '💘', '연애 콘텐츠', '썸 탈 때 공감 100%', 'emo', 'love empathy', 'love'],
      ['p08', '📉', '다이어트 기록', '다이어트 30일차 눈바디', 'emo', 'fitness daily', 'fit'],
      ['p09', '📦', '제품 리뷰', '한 달 써본 솔직 후기', 'pro', 'beauty fashion info fitness food', 'review'],
      ['p10', '🆚', '밸런스 게임', '평생 하나만 먹어야 한다면?', 'humor', 'meme empathy love', 'humor qna', { over: { cmt: 2 } }],
      ['p11', '💋', 'GRWM', '데이트 준비 같이 해요', 'safe', 'beauty fashion celeb', 'beauty'],
      ['p12', '💃', '댄스 챌린지', '요즘 유행하는 그 챌린지', 'humor', 'dance celeb meme', 'dance', { over: { viral: 0.15 } }],
      ['p13', '🍝', '맛집 인증', '웨이팅 2시간 한 그 집', 'safe', 'food travel daily', 'food'],
      ['p14', '🏋️', '오운완 인증', '오늘도 운동 완료', 'safe', 'fitness daily', 'fit'],
      ['p15', '🤣', '웃긴 짤', '이거 나만 웃김?', 'humor', 'meme empathy', 'humor', { over: { reach: 1.3 } }],
      ['p16', '📝', '카드뉴스 꿀팁', '저장해 두면 무조건 쓰는 꿀팁', 'info', 'info beauty fitness', 'info'],
      ['p17', '🏡', '집 꾸미기', '자취방 인테리어 비포 애프터', 'safe', 'daily celeb info', 'daily'],
      ['p18', '🥂', '럭셔리 라이프', '호캉스 스위트룸에서', 'spicy', 'celeb travel fashion', 'flex', { minF: 1000, over: { reach: 1.25, viral: 0.08, risk: 0.03, hate: 0.16, fx: { buzz: 2, like: -1 } } }],
      ['p19', '👫', '커플 사진', '우리 2주년', 'emo', 'love daily celeb', 'love', { over: { hate: 0.06 } }],
      ['p20', '🐶', '반려동물 사진', '우리 집 막내 자랑', 'emo', 'daily empathy meme', 'daily', { over: { viral: 0.1, hate: 0.01 } }],
      ['p21', '🧴', '스킨케어 루틴', '피부 뒤집어졌을 때 루틴', 'info', 'beauty info', 'beauty info'],
      ['p22', '🛍️', '쇼핑 하울', '세일 기간에 털어온 것들', 'safe', 'fashion beauty celeb', 'fashion'],
      ['p23', '🎭', '상황극 숏폼', '알바생 vs 진상 손님', 'humor', 'meme empathy dance', 'humor', { over: { viral: 0.16 } }],
      ['p24', '🌅', '감성 풍경', '퇴근길 노을', 'safe', 'travel daily empathy', 'daily', { over: { conv: 0.04 } }],
      ['p25', '🥗', '식단 레시피', '5분 완성 다이어트 레시피', 'info', 'food fitness info', 'food fit'],
      ['p26', '💬', '무물 타임', '무엇이든 물어보세요', 'fan', '*', 'qna', { minF: 100 }],
      ['p27', '🎁', '팔로워 이벤트', '팔로워 감사 이벤트 🎁', 'fan', '*', 'qna', { minF: 1000, cost: 100000, over: { reach: 1.2, fx: { loyal: 5, friend: 3, like: 2 } } }],
      ['p28', '🔄', '비포 애프터', '메이크업 전후 차이 실화?', 'humor', 'beauty fashion fitness', 'beauty', { over: { viral: 0.15 } }],
      ['p29', '📸', '화보 촬영 비하인드', '프로필 촬영 다녀왔어요', 'big', 'celeb fashion beauty', 'selfie', { minF: 5000, cost: 200000 }],
      ['p30', '🙏', '입장문 게시', '안녕하세요. 말씀드릴 게 있습니다', 'sorry', '*', 'apology', { crisis: 1 }],
      ['p31', '🌶️', '솔직 발언 숏폼', '이 말 하면 욕먹겠지만', 'spicy', 'love empathy info meme', 'spicy'],
      ['p32', '🎶', '립싱크 숏폼', '요즘 이 노래에 꽂힘', 'safe', 'dance celeb meme', 'dance', { over: { viral: 0.09 } }]
    ],
    text: [
      ['t01', '🫠', '공감되는 일상', '출근했는데 벌써 퇴근하고 싶음', 'emo', 'daily empathy humor', 'empathy'],
      ['t02', '🎭', '웃긴 상황극', '엄마: 너 방 치웠니 / 나:', 'humor', 'humor meme zzal', 'humor'],
      ['t03', '💘', '연애에 관한 의견', '연락 문제는 결국 마음 문제임', 'emo', 'love psych', 'love', { over: { hate: 0.08, cmt: 1.5 } }],
      ['t04', '🧩', '인간관계에 대한 생각', '손절은 타이밍이다', 'info', 'psych empathy', 'info empathy', { over: { viral: 0.09 } }],
      ['t05', '⚔️', '논쟁적인 주장', '이건 솔직히 다들 틀렸음', 'spicy', 'debate issue', 'spicy'],
      ['t06', '🖼️', '유머 짤', '이 짤 볼 때마다 웃음', 'humor', 'zzal meme humor', 'humor', { over: { reach: 1.3 } }],
      ['t07', '❓', '팔로워에게 질문하기', '다들 저녁 뭐 먹음?', 'fan', '*', 'qna'],
      ['t08', '🔁', '인기 글 인용하기', '이 글 보고 한마디 얹자면', 'humor', '*', 'humor', { quote: 1 }],
      ['t09', '🥲', '솔직한 고백', '사실 요즘 좀 힘들었음', 'emo', 'daily empathy psych', 'sad', { over: { fx: { like: 1, loyal: 2 } } }],
      ['t10', '🎯', '저격성 글', '누구라고는 말 안 하는데', 'spicy', 'debate issue humor', 'spicy', { over: { reach: 1.7, viral: 0.2, risk: 0.14, hate: 0.32, fx: { buzz: 5, contro: 5, like: -2 } } }],
      ['t11', '📖', '일상 썰', '오늘 지하철에서 있었던 일', 'drama', 'daily love humor', 'story'],
      ['t12', '📢', '사회적 이슈에 대한 의견', '이 이슈에 대해 생각 정리해 봄', 'spicy', 'issue debate info', 'spicy info', { over: { risk: 0.09, fx: { buzz: 3, contro: 2, exp: 1 } } }],
      ['t13', '💡', '꿀팁 정보 타래', '알아두면 인생 편해지는 것들', 'info', 'info', 'info', { over: { conv: 0.07 } }],
      ['t14', '🌙', '새벽 감성 글', '잠이 안 와서 쓰는 글', 'emo', 'empathy daily psych', 'sad'],
      ['t15', '🤡', '자학 개그', '내 통장 잔고 근황', 'humor', 'humor daily meme', 'humor empathy'],
      ['t16', '🧠', '심리 테스트 공유', '이 중에 고르는 걸로 성격 나옴', 'humor', 'psych meme', 'qna', { over: { cmt: 2, viral: 0.13 } }],
      ['t17', '💬', '밸런스 게임 투표', '월 300 백수 vs 월 1000 주 7일', 'humor', '*', 'qna humor', { over: { cmt: 2.2 } }],
      ['t18', '🔥', '실시간 이슈 중계', '지금 난리 난 그 사건 정리', 'drama', 'issue info', 'info spicy', { over: { reach: 1.5, viral: 0.15 } }],
      ['t19', '📸', '오늘의 한 컷', '오늘 본 하늘', 'safe', 'daily empathy zzal', 'daily'],
      ['t20', '😤', '분노의 소비 후기', '이 돈이면 국밥이 몇 그릇', 'humor', 'daily info humor', 'review humor'],
      ['t21', '🫂', '위로의 한마디', '오늘도 버틴 사람들에게', 'emo', 'empathy psych', 'sad', { over: { viral: 0.11, hate: 0.01 } }],
      ['t22', '🧾', '연애 썰', '소개팅남이 계산대 앞에서 한 말', 'drama', 'love humor', 'love story'],
      ['t23', '🙋', '무물 받기', '무물 ㄱㄱ 다 답함', 'fan', '*', 'qna', { minF: 100 }],
      ['t24', '🧵', '전문 지식 타래', '전공자가 설명해 주는 타래', 'info', 'info psych issue', 'info', { over: { fx: { exp: 3, trust: 1 } } }],
      ['t25', '🤝', '다른 계정과 주접 티키타카', '옆 계정이랑 드립 배틀', 'humor', 'humor meme zzal', 'humor', { minF: 500 }],
      ['t26', '📊', '한 줄 통찰', '어른이 된다는 건', 'emo', 'psych empathy info', 'empathy info'],
      ['t27', '🙏', '사과문', '안녕하세요. 사과드립니다', 'sorry', '*', 'apology', { crisis: 1 }],
      ['t28', '🎁', '팔로워 이벤트', '팔로워 감사 치킨 쏩니다', 'fan', '*', 'qna', { minF: 1000, cost: 50000, over: { reach: 1.3, fx: { loyal: 5, friend: 3, like: 2 } } }],
      ['t29', '🕵️', '폭로 타래', '이제는 말할 수 있다', 'spicy', 'issue debate love', 'story spicy', { minF: 2000, over: { reach: 1.8, viral: 0.24, risk: 0.15 } }],
      ['t30', '😺', '귀여운 동물 짤', '오늘의 힐링', 'humor', 'zzal meme daily', 'daily', { over: { hate: 0.01, risk: 0 } }],
      ['t31', '📚', '책·영화 한 줄 평', '올해 본 것 중 최고였음', 'info', 'info daily empathy', 'review'],
      ['t32', '🗯️', '세대 공감 글', '90년대생만 아는 것', 'emo', 'meme empathy humor', 'empathy humor', { over: { viral: 0.13 } }]
    ]
  };

  D.contents = {};
  D.contentList = { video: [], photo: [], text: [] };
  Object.keys(rows).forEach(function (plat) {
    rows[plat].forEach(function (r) {
      const o = r[7] || {};
      const arche = D.archetypes[r[4]];
      const over = o.over || {};
      const tpl = Object.assign({}, arche, over, {
        id: r[0], plat: plat, emoji: r[1], title: r[2], hook: r[3], arche: r[4],
        cats: r[5] === '*' ? null : r[5].split(' '), tags: r[6].split(' '),
        minF: o.minF || 0, cost: o.cost || 0, crisis: !!o.crisis, quote: !!o.quote,
        fx: Object.assign({}, over.fx || arche.fx)
      });
      D.contents[tpl.id] = tpl;
      D.contentList[plat].push(tpl);
    });
  });

  /* 어그로 제목 장식 */
  D.aggroDeco = ['(충격주의)', '…결국 터졌습니다', '(실화)', '역대급', '이거 올려도 되나', '(끝까지 보세요)', '진짜 미쳤습니다', '(눈물주의)'];

  /* 인용 대상이 되는 화제의 글(텍스트 플랫폼) */
  D.quoteTargets = [
    '"요즘 애들은 끈기가 없다"는 글', '"연애는 지능순"이라는 글', '"월급 300이면 충분하다"는 글', '"민트초코는 치약맛"이라는 글',
    '"퇴사는 도망"이라는 글', '"깻잎 떼어 주는 건 바람"이라는 글', '"아침형 인간이 성공한다"는 글', '"탕수육은 찍먹"이라는 글',
    '"MBTI 맹신하지 말라"는 글', '"더치페이는 기본"이라는 글'
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
