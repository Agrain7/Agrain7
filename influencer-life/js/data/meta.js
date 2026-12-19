/* achievementData (46개), endingData (13개) */
(function (g) {
  const D = g.IL.D;
  const F = function (n) { return function (s) { return s.peakF >= n; }; };
  const H = function (k, n) { return function (s) { return (s.hist[k] || 0) >= n; }; };

  /* id, 그룹, 이름, 설명, 칭호, 조건 */
  D.achievements = [
    /* 성장 */
    { id: 'a01', g: '성장', emoji: '👤', name: '첫 팔로워', desc: '팔로워 1명 달성', title: '시작이 반', check: F(1) },
    { id: 'a02', g: '성장', emoji: '🌱', name: '이제 시작이다', desc: '팔로워 100명 달성', title: '새싹 크리에이터', check: F(100) },
    { id: 'a03', g: '성장', emoji: '🌿', name: '천 명의 관객', desc: '팔로워 1,000명 달성', title: '동네 유명인', check: F(1000) },
    { id: 'a04', g: '성장', emoji: '🌟', name: '마이크로 인플루언서', desc: '팔로워 1만 명 달성', title: '만 명의 선택', check: F(10000) },
    { id: 'a05', g: '성장', emoji: '💫', name: '유명세', desc: '팔로워 5만 명 달성', title: '요즘 뜨는 사람', check: F(50000) },
    { id: 'a06', g: '성장', emoji: '🥈', name: '실버 버튼', desc: '팔로워 10만 명 달성', title: '실버 버튼 보유자', check: F(100000) },
    { id: 'a07', g: '성장', emoji: '👑', name: '대형 계정', desc: '팔로워 50만 명 달성', title: '대형 인플루언서', check: F(500000) },
    { id: 'a08', g: '성장', emoji: '💎', name: '전국구 스타', desc: '팔로워 100만 명 달성', title: '전국구 스타', check: F(1000000) },
    { id: 'a09', g: '성장', emoji: '📝', name: '첫 게시물', desc: '첫 콘텐츠 업로드', title: '용기 있는 첫걸음', check: H('posts', 1) },
    { id: 'a10', g: '성장', emoji: '📚', name: '성실의 아이콘', desc: '콘텐츠 50개 업로드', title: '성실의 아이콘', check: H('posts', 50) },
    { id: 'a11', g: '성장', emoji: '🏭', name: '콘텐츠 공장', desc: '콘텐츠 150개 업로드', title: '콘텐츠 공장장', check: H('posts', 150) },
    { id: 'a12', g: '성장', emoji: '👁️', name: '백만 뷰', desc: '누적 조회수 100만 달성', title: '백만 뷰의 주인공', check: function (s) { return s.totalViews >= 1e6; } },
    { id: 'a13', g: '성장', emoji: '🌌', name: '1억 뷰', desc: '누적 조회수 1억 달성', title: '1억 뷰 클럽', check: function (s) { return s.totalViews >= 1e8; } },
    /* 바이럴 */
    { id: 'a14', g: '바이럴', emoji: '✨', name: '알고리즘의 선택', desc: '첫 바이럴 달성', title: '알고리즘의 총아', check: H('virals', 1) },
    { id: 'a15', g: '바이럴', emoji: '🚀', name: '오늘의 주인공', desc: '실시간 인기 게시물 진입', title: '오늘의 주인공', check: H('hot', 1) },
    { id: 'a16', g: '바이럴', emoji: '💥', name: '인터넷을 뒤집다', desc: '대형 바이럴 달성', title: '인터넷을 뒤집은 자', check: H('bigVirals', 1) },
    { id: 'a17', g: '바이럴', emoji: '🌏', name: '전 국민이 봤다', desc: '전국구 화제 달성', title: '국민 콘텐츠', check: H('megaVirals', 1) },
    { id: 'a18', g: '바이럴', emoji: '🤡', name: '밈 제조기', desc: '게시물이 밈으로 확산', title: '밈 제조기', check: H('memes', 1) },
    { id: 'a19', g: '바이럴', emoji: '🎰', name: '바이럴 중독', desc: '바이럴 10회 달성', title: '바이럴 장인', check: H('virals', 10) },
    { id: 'a20', g: '바이럴', emoji: '📉', name: '쓴맛도 경험', desc: '게시물이 폭망', title: '폭망도 콘텐츠', check: H('flops', 1) },
    /* 인간관계 */
    { id: 'a21', g: '관계', emoji: '💕', name: '찐팬 등장', desc: '찐팬의 첫 댓글', title: '누군가의 최애', check: function (s) { return !!s.flags.firstFan; } },
    { id: 'a22', g: '관계', emoji: '🏰', name: '팬덤 형성', desc: '팬 계정이 생김', title: '팬덤의 주인', check: function (s) { return !!s.flags.fanAccount; } },
    { id: 'a23', g: '관계', emoji: '🥰', name: '팬들의 사랑', desc: '팬덤 충성도 80 달성', title: '사랑받는 사람', check: function (s) { return s.stats.loyal >= 80; } },
    { id: 'a24', g: '관계', emoji: '🤝', name: '인플루언서 친구', desc: '라이벌과 관계 50 이상', title: '인싸 중의 인싸', check: function (s) { return Object.keys(s.rivals).some(function (k) { return s.rivals[k].rel >= 50; }); } },
    { id: 'a25', g: '관계', emoji: '🎬', name: '합방의 맛', desc: '합방·공동 콘텐츠 성사', title: '케미 요정', check: H('collabs', 1) },
    { id: 'a26', g: '관계', emoji: '💬', name: '소통왕', desc: '댓글에 답글 30회', title: '소통왕', check: H('replies', 30) },
    { id: 'a27', g: '관계', emoji: '📡', name: '첫 라이브', desc: '라이브 방송 진행', title: '생방송 체질', check: H('lives', 1) },
    { id: 'a28', g: '관계', emoji: '🎙️', name: '방송 장인', desc: '라이브 방송 15회', title: '방송 장인', check: H('lives', 15) },
    { id: 'a29', g: '관계', emoji: '⚔️', name: '숙명의 라이벌', desc: '라이벌과 관계 -50 이하', title: '싸움닭', check: function (s) { return Object.keys(s.rivals).some(function (k) { return s.rivals[k].rel <= -50; }); } },
    { id: 'a30', g: '관계', emoji: '🏁', name: '추월', desc: '나보다 컸던 라이벌 5명 추월', title: '추월 차선', check: H('overtakes', 5) },
    /* 논란 */
    { id: 'a31', g: '논란', emoji: '👿', name: '악플도 관심이다', desc: '첫 악플을 받음', title: '악플 수집가', check: function (s) { return !!s.flags.firstHate; } },
    { id: 'a32', g: '논란', emoji: '🙇', name: '해명의 신', desc: '논란 대응 대성공 3회', title: '해명의 신', check: H('greatResp', 3) },
    { id: 'a33', g: '논란', emoji: '🧨', name: '논란 제조기', desc: '논란 5회 발생', title: '논란 제조기', check: H('contros', 5) },
    { id: 'a34', g: '논란', emoji: '🔄', name: '여론 반전', desc: '억울한 논란에서 여론 반전', title: '반전의 주인공', check: H('reversals', 1) },
    { id: 'a35', g: '논란', emoji: '🧊', name: '강철 멘탈', desc: '논란 3회를 넘기고 10만 명 달성', title: '강철 멘탈', check: function (s) { return s.hist.contros >= 3 && s.peakF >= 100000; } },
    { id: 'a36', g: '논란', emoji: '😇', name: '청정 계정', desc: '논란 없이 5만 명 달성', title: '청정 계정', check: function (s) { return s.hist.contros === 0 && s.peakF >= 50000; } },
    { id: 'a37', g: '논란', emoji: '🤫', name: '아슬아슬', desc: '협찬 사실을 숨기고 광고', title: '아슬아슬 줄타기', check: H('hiddenAds', 1) },
    /* 수익 */
    { id: 'a38', g: '수익', emoji: '🪙', name: '첫 수익', desc: '처음으로 돈을 벌었어요', title: '이게 돈이 되네', check: function (s) { return s.totalMoney > 0; } },
    { id: 'a39', g: '수익', emoji: '📣', name: '첫 광고', desc: '광고 1회 진행', title: '광고 모델', check: H('ads', 1) },
    { id: 'a40', g: '수익', emoji: '💼', name: '광고계의 블루칩', desc: '광고 10회 진행', title: '광고계의 블루칩', check: H('ads', 10) },
    { id: 'a41', g: '수익', emoji: '🛒', name: '공구의 여왕', desc: '공동구매 5회 성공', title: '공구의 제왕', check: H('gbs', 5) },
    { id: 'a42', g: '수익', emoji: '💰', name: '억대 연봉', desc: '누적 수익 1억 원', title: '억대 크리에이터', check: function (s) { return s.totalMoney >= 1e8; } },
    { id: 'a43', g: '수익', emoji: '🏝️', name: '경제적 자유', desc: '누적 수익 10억 원', title: '경제적 자유인', check: function (s) { return s.totalMoney >= 1e9; } },
    { id: 'a44', g: '수익', emoji: '🎁', name: '후원 받는 사람', desc: '라이브 후원 누적 100만 원', title: '후원 부자', check: function (s) { return (s.hist.donations || 0) >= 1e6; } },
    { id: 'a45', g: '수익', emoji: '🛍️', name: '장비병', desc: '상점 아이템 5개 구매', title: '장비 수집가', check: function (s) { return s.inv.length >= 5; } },
    { id: 'a46', g: '수익', emoji: '🙅', name: '소신 있는 거절', desc: '광고 제안 5회 거절', title: '돈보다 소신', check: H('adRejects', 5) }
  ];

  /* 엔딩: score(s)가 가장 높은 엔딩이 선택된다 (0 이하는 후보 제외) */
  const st = function (s) { return s.stats; };
  D.endings = [
    { id: 'fallen', emoji: '🥀', name: '논란으로 몰락한 인플루언서', type: '추락한 별',
      text: '한때 모두가 당신의 이름을 불렀지만, 거듭된 논란 끝에 사람들은 등을 돌렸습니다. 텅 빈 댓글창을 바라보며 당신은 조용히 계정을 닫습니다. 하지만 인터넷은 금방 잊는 곳. 언젠가 다시 시작할 수 있을지도 모릅니다.',
      score: function (s) { return s.flags.collapsed ? 1000 : (st(s).contro >= 85 && s.f < s.peakF * 0.5 ? 500 : 0); } },
    { id: 'comeback', emoji: '🔥', name: '재기에 성공한 인플루언서', type: '불사조',
      text: '무너질 뻔한 순간이 있었습니다. 하지만 당신은 도망치지 않았고, 사람들은 결국 당신의 진심을 알아봤습니다. "한 번 넘어져 본 사람이 더 단단하다"는 말을 증명한 당신에게 팬들은 더 큰 박수를 보냅니다.',
      score: function (s) { return (s.flags.bigDrop && s.f >= 100000 && st(s).like >= 50) ? 240 + s.hist.reversals * 20 : 0; } },
    { id: 'celebvid', emoji: '🏆', name: '100만 구독자 크리에이터', type: '골드 버튼의 주인',
      text: '구독자 100만. 택배 상자에서 금빛 버튼을 꺼내던 날, 당신은 첫 영상을 올리던 날을 떠올렸습니다. 조회수 23회짜리 영상에서 시작된 이야기가 여기까지 왔습니다.',
      score: function (s) { return s.plat === 'video' && s.f >= 1000000 ? 200 : 0; } },
    { id: 'national', emoji: '🌈', name: '국민 호감형 인플루언서', type: '국민 호감',
      text: '남녀노소 누구에게 물어도 "그 사람 괜찮더라"는 말이 돌아옵니다. 논란 없이, 한결같이. 당신은 인터넷에서 가장 어려운 일, 모두에게 사랑받는 일을 해냈습니다.',
      score: function (s) { return s.f >= 300000 && st(s).like >= 75 && st(s).contro <= 25 ? 150 + st(s).like : 0; } },
    { id: 'meme', emoji: '🤣', name: '밈과 유머의 제왕', type: '인간 밈',
      text: '당신의 한마디는 다음 날 유행어가 되고, 당신의 표정은 온 국민의 짤이 됩니다. 사람들은 힘든 날이면 당신의 계정을 찾아옵니다. 웃음을 주는 일, 그게 당신의 천직이었습니다.',
      score: function (s) { return s.f >= 100000 && s.hist.memes >= 3 && st(s).buzz >= 65 ? 110 + Math.min(60, s.hist.memes * 8) + st(s).buzz / 2 + (['humor', 'meme', 'zzal', 'prank', 'variety'].indexOf(s.profile.cat) >= 0 ? 40 : 0) : 0; } },
    { id: 'beauty', emoji: '💄', name: '뷰티·패션 셀럽', type: '트렌드세터',
      text: '당신이 바르면 품절, 당신이 입으면 유행. 브랜드들은 신제품을 들고 당신에게 줄을 섭니다. 당신의 취향이 곧 시대의 취향이 되었습니다.',
      score: function (s) { return s.f >= 200000 && ['beauty', 'fashion', 'celeb'].indexOf(s.profile.cat) >= 0 ? 190 + st(s).like / 2 : 0; } },
    { id: 'expert', emoji: '🎓', name: '전문 지식 크리에이터', type: '믿고 보는 전문가',
      text: '"이건 그 사람이 말했으면 맞는 거야." 당신의 콘텐츠는 교과서보다 쉽고 뉴스보다 믿을 만합니다. 팔로워 수보다 값진 것, 신뢰를 쌓았습니다.',
      score: function (s) { return s.f >= 100000 && st(s).exp >= 70 && st(s).trust >= 65 ? 130 + st(s).exp + st(s).trust / 2 : 0; } },
    { id: 'icon', emoji: '🌶️', name: '논란의 아이콘', type: '트러블 메이커',
      text: '좋아하는 사람만큼 싫어하는 사람도 많습니다. 하지만 아무도 당신을 무시하지는 못합니다. 당신이 글 하나를 올리면 인터넷이 둘로 갈라집니다. 관심이 곧 권력인 세상에서 당신은 왕입니다.',
      score: function (s) { return s.f >= 100000 && st(s).contro >= 60 ? 140 + st(s).contro + s.hist.contros * 5 : 0; } },
    { id: 'community', emoji: '📢', name: '커뮤니티 스타', type: '인터넷의 화제',
      text: '커뮤니티 어디를 가도 당신의 이야기가 있습니다. 글 하나에 수천 개의 인용이 달리고, 당신의 말투는 인터넷의 말투가 됐습니다. 당신은 온라인 세상의 주인공입니다.',
      score: function (s) { return s.f >= 150000 && (s.plat === 'text' ? 60 : 0) + st(s).buzz + s.hist.virals * 4 >= 150 ? 120 + st(s).buzz + s.hist.virals * 2 : 0; } },
    { id: 'fandom', emoji: '💕', name: '팬덤 중심의 셀럽', type: '팬들의 스타',
      text: '숫자는 중요하지 않습니다. 당신에게는 무슨 일이 있어도 곁을 지키는 사람들이 있으니까요. 팬들은 당신의 생일에 지하철 광고를 걸고, 당신은 그들의 이름을 기억합니다.',
      score: function (s) { return s.f >= 100000 && st(s).loyal >= 80 ? 140 + st(s).loyal + st(s).friend / 3 : 0; } },
    { id: 'bluechip', emoji: '💼', name: '광고계의 블루칩', type: '완판 보증수표',
      text: '광고주들이 가장 먼저 찾는 이름. 당신이 소개하면 팔리고, 당신이 웃으면 브랜드 이미지가 오릅니다. 통장 잔고가 당신의 영향력을 증명합니다.',
      score: function (s) { return s.f >= 100000 && s.hist.ads + s.hist.gbs >= 12 && s.totalMoney >= 5e7 ? 150 + Math.min(80, s.totalMoney / 1e7) : 0; } },
    { id: 'celeb', emoji: '💎', name: '100만 팔로워 셀럽', type: '톱 인플루언서',
      text: '100만 명이 당신의 일상을 지켜봅니다. 팔로워 0명이던 그 계정이 이제는 누구나 아는 이름이 되었습니다. 이건 운이 아니라, 당신이 매일 올린 게시물 하나하나가 만든 결과입니다.',
      score: function (s) { return s.plat !== 'video' && s.f >= 1000000 ? 195 : 0; } },
    { id: 'small', emoji: '🍵', name: '조용히 사랑받는 소규모 크리에이터', type: '소확행 크리에이터',
      text: '세상을 뒤집지는 못했습니다. 하지만 당신의 게시물을 기다리는 사람들이 있고, 댓글창은 늘 따뜻합니다. 유명해지는 것보다 좋아하는 일을 오래 하는 것. 그것도 충분히 멋진 인생입니다.',
      score: function () { return 10; } }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
