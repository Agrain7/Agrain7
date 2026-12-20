/* communityPosts, communityComments, rivalCreators, brandOffers, productOffers, notificationTemplates
   치환: {nick} 내 닉네임, {plat} 플랫폼명, {F} 팔로워 수, {rival} 라이벌, {title} 게시물 제목, {brand} 브랜드, {unit} 구독자/팔로워 */
(function (g) {
  const D = g.IL.D;

  D.boards = {
    hot: ['실시간 이슈', '🔥'], inf: ['인플루언서 갤러리', '🌟'], celeb: ['연예·셀럽', '🎤'], daily: ['일상 이야기', '☕'],
    beauty: ['뷰티 커뮤니티', '💄'], humor: ['유머 게시판', '🤣'], anon: ['익명 게시판', '🎭']
  };

  /* 커뮤니티 게시물 템플릿: trig 트리거, tone p/n/x(댓글 분위기), c 고정 댓글 */
  D.commPosts = [
    /* growth — 성장 중 언급 */
    { trig: 'growth', board: 'inf', tone: 'p', minF: 1000, t: '요즘 {plat}에서 자주 보이는 이 계정 뭐임?', b: '나 이 사람 어제 처음 봤는데 게시물마다 반응 엄청 좋네. {nick}이라는 계정인데 아는 사람?', c: ['나도 알고리즘에 계속 뜸ㅋㅋ', '초반에는 진짜 평범한 계정이었는데'] },
    { trig: 'growth', board: 'daily', tone: 'p', minF: 1000, t: '{nick} 보는 사람 있어?', b: '요즘 퇴근하고 이 계정 보는 게 낙임. 나만 아는 계정이었으면 좋겠는데 점점 유명해지는 중.', c: ['나만 알고 싶은 계정인데 ㅠ', '여기서 영업당하고 팔로우하러 감'] },
    { trig: 'growth', board: 'inf', tone: 'x', minF: 5000, t: '{nick} 성장 속도 실화냐', b: '한 달 전만 해도 몇백 명이었는데 지금 {F}명임. 요즘 제일 빨리 크는 계정인 듯.', c: ['말투가 은근 중독성 있음', '근데 가끔 너무 자극적이지 않나?'] },
    { trig: 'growth', board: 'anon', tone: 'x', minF: 3000, t: '솔직히 {nick} 왜 뜨는지 설명 좀', b: '싫다는 게 아니라 진짜 궁금해서. 뭐가 그렇게 매력임?', c: ['꾸준함이 무기인 듯', '그냥 타이밍이 좋았던 거 아님?'] },
    { trig: 'growth', board: 'inf', tone: 'p', minF: 10000, t: '{nick} {unit} {F}명 돌파', b: '초창기부터 봤는데 뭔가 뿌듯하다. 이제 광고도 들어오겠네.', c: ['{unit} 1만 넘었네 ㄷㄷ', '나 100명일 때부터 봄 (진짜임)'] },
    { trig: 'growth', board: 'humor', tone: 'p', minF: 2000, t: '{nick} 댓글창이 더 웃김', b: '본문도 웃긴데 댓글 드립이 미쳤음. 거기 팔로워들 다 개그맨임?', c: ['댓글 보러 가는 계정', '끼리끼리 모인다고…'] },
    /* viral — 바이럴 */
    { trig: 'viral', board: 'hot', tone: 'p', t: '지금 난리 난 {nick} 게시물 봄?', b: '"{title}" 이거 하루 종일 추천에 뜸. 안 본 사람 없을 듯.', c: ['단톡방에 세 번 올라옴', '이거 보고 팔로우함'] },
    { trig: 'viral', board: 'humor', tone: 'p', t: '{nick} 이번 거 레전드ㅋㅋㅋㅋ', b: '"{title}" 보다가 지하철에서 뿜음. 링크는 댓글에.', c: ['아 이거 나도 봄 ㅋㅋㅋㅋ', '짤로 만들어 왔다'] },
    { trig: 'viral', board: 'hot', tone: 'x', t: '"{title}" 이게 왜 이렇게 화제임?', b: '조회수 미쳤던데 나만 모르겠음. 설명해 줄 사람.', c: ['유행은 원래 이유가 없음', '보다 보면 중독됨'] },
    { trig: 'viral', board: 'inf', tone: 'p', t: '{nick} 드디어 터졌네', b: '언젠가 터질 줄 알았음. "{title}" 인기 게시물 올라감.', c: ['축하한다 진짜', '이제 광고 붙겠네'] },
    { trig: 'viral', board: 'anon', tone: 'n', t: '{nick} 그거 솔직히 과대평가 아님?', b: '다들 좋다길래 봤는데 나는 잘 모르겠음. 내가 이상한 건가.', c: ['나도 별로였음', '취향 차이지 뭐'] },
    { trig: 'viral', board: 'daily', tone: 'p', t: '우리 엄마가 {nick} 게시물 보내줌', b: '엄마 단톡방까지 퍼진 거면 진짜 전국구임.', c: ['부모님 단톡 진출이면 끝난 거임', '우리 부장님도 봄'] },
    { trig: 'viral', board: 'humor', tone: 'p', t: '{nick} 짤 모음', b: '이번에 터진 거에서 캡처 따옴. 저장해서 쓰셈.', c: ['짤 줍줍', '이 표정 진짜 만능임'] },
    { trig: 'viral', board: 'hot', tone: 'p', minF: 30000, t: '오늘 인터넷은 {nick}이 다 했다', b: '어딜 가나 "{title}" 얘기뿐임.', c: ['실검 있었으면 1위였음', '하루 종일 이것만 봄'] },
    /* contro — 논란 */
    { trig: 'contro', board: 'hot', tone: 'n', t: '{nick} 논란 정리', b: '모르는 사람들을 위해 정리함. 지금 댓글창 난리 났고 언팔 행렬 중.', c: ['실망이다 진짜', '중립기어 박고 지켜본다'] },
    { trig: 'contro', board: 'inf', tone: 'n', t: '{nick} 이번 건 좀 심하지 않냐', b: '팬이었는데 이번엔 쉴드 못 치겠음.', c: ['나도 언팔함', '해명은 들어보고 판단하자'] },
    { trig: 'contro', board: 'anon', tone: 'n', t: '{nick} 원래 그런 사람이었음', b: '뜨기 전부터 느낌이 좀 그랬는데 이제 드러나는 거지.', c: ['근거 없이 이러는 건 좀', '터질 게 터졌다'] },
    { trig: 'contro', board: 'hot', tone: 'x', t: '{nick} 논란 중립 정리 (양쪽 입장)', b: '한쪽 얘기만 돌아서 양쪽 다 정리해 봄. 판단은 각자.', c: ['이런 글이 필요했음', '아직 확실한 건 없네'] },
    { trig: 'contro', board: 'inf', tone: 'n', t: '{nick} 팔로워 빠지는 속도', b: '실시간으로 숫자 줄어드는 중. {F}명에서 얼마나 빠질지.', c: ['이 정도면 회복 힘들 듯', '며칠 지나면 다 잊음'] },
    { trig: 'contro', board: 'celeb', tone: 'n', t: '요즘 인플루언서들 왜 이러냐', b: '{nick}도 그렇고 요즘 하루가 멀다 하고 논란임.', c: ['뜨면 다 변함', '싸잡아서 욕하진 말자'] },
    { trig: 'contro', board: 'anon', tone: 'p', t: '{nick} 너무 몰아가는 거 아님?', b: '잘못한 건 맞는데 이 정도로 욕먹을 일인가 싶음.', c: ['인터넷은 원래 과함', '그래도 잘못은 잘못이지'] },
    { trig: 'contro', board: 'hot', tone: 'n', t: '{nick} 대응 실화냐', b: '대응 방식 보고 더 실망함. 저게 최선이었나.', c: ['대응이 더 문제', '뭘 해도 욕먹을 상황이긴 함'] },
    /* reversal — 여론 반전 */
    { trig: 'reversal', board: 'hot', tone: 'p', t: '{nick} 논란 반전 떴다', b: '알고 보니 사실이 아니었음. 처음 글 쓴 사람 글삭하고 사라짐.', c: ['욕한 사람들 사과해라', '이래서 중립기어가 중요함'] },
    { trig: 'reversal', board: 'inf', tone: 'p', t: '{nick}한테 사과하러 갈 사람', b: '나도 욕했는데 미안해서 좋아요 누르고 옴.', c: ['마녀사냥 좀 그만하자', '끝까지 믿은 팬들 대단하다'] },
    { trig: 'reversal', board: 'anon', tone: 'p', t: '이번 {nick} 사건으로 배운 것', b: '한쪽 말만 듣고 판단하지 말자. 진짜로.', c: ['맨날 배우고 맨날 까먹음', '억울했겠다 진짜'] },
    /* ad / gb — 광고와 공구 */
    { trig: 'ad', board: 'inf', tone: 'x', t: '{nick} 이번에 광고한 제품 써본 사람?', b: '{brand} 광고하던데 살까 말까 고민 중.', c: ['나는 괜찮았음.', '그래도 솔직하게 리뷰하는 편이던데.'] },
    { trig: 'ad', board: 'beauty', tone: 'p', t: '{nick} 추천템 후기', b: '광고인 거 알고 샀는데 생각보다 괜찮아서 놀람.', c: ['광고도 가려 받는 듯', '나도 재구매함'] },
    { trig: 'adover', board: 'inf', tone: 'n', t: '{nick} 요즘 광고 너무 많지 않음?', b: '세 개 중 두 개가 광고임. 초심 잃은 것 같다는 생각은 듦.', c: ['광고 너무 많이 하는 것 같아.', '먹고살아야지 뭐… 근데 좀 많긴 함'] },
    { trig: 'ad', board: 'anon', tone: 'x', t: '인플루언서 광고 믿고 사도 됨?', b: '{nick}이 추천한 거 사려는데 광고라 고민됨.', c: ['사람마다 다름', '협찬 표시 제대로 하는 계정은 그나마 믿음'] },
    { trig: 'hidden', board: 'hot', tone: 'n', t: '{nick} 뒷광고 의혹', b: '내돈내산이라던 게시물, 알고 보니 협찬이었다는 얘기가 돌고 있음.', c: ['이건 진짜 실망', '증거 있음?'] },
    { trig: 'gb', board: 'beauty', tone: 'p', t: '{nick} 공구 탑승한 사람 손', b: '이번 공구 가격 괜찮아서 두 개 삼. 배송 오면 후기 남김.', c: ['나도 탔음', '품절돼서 못 삼 ㅠ'] },
    { trig: 'gb', board: 'inf', tone: 'x', t: '{nick} 공구 솔직 후기', b: '제품은 무난. 가격은 인터넷 최저가랑 비슷한 듯.', c: ['팬심으로 사는 거지', '나는 만족'] },
    { trig: 'gbbad', board: 'hot', tone: 'n', t: '{nick} 공구 제품 후기 (비추)', b: '믿고 샀는데 품질이 영… 환불 문의 중.', c: ['나도 실망함', '검수는 하고 파는 거냐'] },
    /* rival — 라이벌 */
    { trig: 'rival', board: 'inf', tone: 'p', t: '{nick} X {rival} 조합 미쳤다', b: '둘이 같이 나온 거 봄? 케미 뭐임.', c: ['이 조합 고정으로 가자', '둘 다 팔로우함'] },
    { trig: 'rival', board: 'celeb', tone: 'p', t: '{nick}이랑 {rival} 친한가 봐', b: '서로 댓글 달고 노는 거 귀엽다.', c: ['훈훈하다', '비즈니스 우정 아님?'] },
    { trig: 'rivalwar', board: 'hot', tone: 'n', t: '{nick} vs {rival} 싸움 났음', b: '서로 저격하는 중. 팬들끼리도 난리.', c: ['팝콘 준비함', '둘 다 똑같다'] },
    { trig: 'rivalwar', board: 'inf', tone: 'x', t: '{nick}이랑 {rival} 누가 원조임?', b: '팬들끼리 싸우길래 정리해 봄. 사실 둘 다 흔한 포맷임.', c: ['원조 논쟁 지겹다', '재밌으면 그만임'] },
    { trig: 'rivalcmp', board: 'inf', tone: 'x', minF: 5000, t: '{nick} vs {rival} 누가 더 나음?', b: '같은 분야인데 스타일이 달라서 궁금. 다들 누구 봄?', c: ['나는 {nick} 쪽이 더 편함', '{rival}이 더 전문적이긴 함'] },
    /* fan — 팬덤 */
    { trig: 'fan', board: 'inf', tone: 'p', t: '{nick} 실물 본 후기', b: '오늘 우연히 봤는데 진짜 친절했음. 팬 될 수밖에 없다.', c: ['부럽다 ㅠㅠ', '인성 좋다는 얘기 많더라'] },
    { trig: 'fan', board: 'daily', tone: 'p', t: '{nick} 덕질 일기', b: '힘들 때 {nick} 콘텐츠 보면서 버팀. 덕질이 삶의 낙임.', c: ['나도 그래서 덕질함', '건강한 덕질 보기 좋다'] },
    { trig: 'fandom', board: 'inf', tone: 'p', minF: 100000, t: '{nick} 팬 계정 생김', b: '팬들이 직접 운영하는 계정 생겼던데 편집 퀄리티가 공식보다 좋음.', c: ['팬들이 일 잘함', '팬덤 화력 무섭다'] },
    { trig: 'fandom', board: 'celeb', tone: 'x', minF: 100000, t: '{nick} 팬덤 규모 어느 정도임?', b: '요즘 댓글 화력 보면 웬만한 연예인급인 듯.', c: ['충성도가 진짜 높음', '극성만 아니면 됨'] },
    /* live — 라이브 */
    { trig: 'live', board: 'inf', tone: 'p', t: '어제 {nick} 라이브 본 사람', b: '소통 진짜 잘하더라. 두 시간이 순삭됨.', c: ['후원 리액션이 웃김', '다음 라이브 언제 함?'] },
    { trig: 'live', board: 'humor', tone: 'p', t: '{nick} 라이브 클립 ㅋㅋㅋ', b: '방송 중에 돌발 상황 터진 거 클립 가져옴.', c: ['이건 사고다 ㅋㅋ', '대처가 프로네'] },
    { trig: 'livebad', board: 'hot', tone: 'n', t: '{nick} 라이브 태도 논란', b: '방송에서 시청자한테 정색한 거 클립 돌고 있음.', c: ['앞뒤 다 보면 이해됨', '그래도 방송인데 좀'] },
    /* famous — 유명세 */
    { trig: 'famous', board: 'celeb', tone: 'p', minF: 50000, t: '{nick} 이제 연예인급 아님?', b: '기사도 나고 방송에서도 언급됨. 인플루언서의 시대.', c: ['성공했네', '초창기 팬으로서 뿌듯하다'] },
    { trig: 'famous', board: 'hot', tone: 'p', minF: 50000, t: '{nick} 미담 떴다', b: '조용히 좋은 일 하고 다닌 게 알려짐. 사람이 괜찮네.', c: ['돈쭐내러 간다', '호감 계정 등극'] },
    { trig: 'famous', board: 'inf', tone: 'x', minF: 100000, t: '{nick} 수익 얼마나 될까', b: '{unit} {F}명이면 한 달에 얼마 버는지 아는 사람?', c: ['우리 연봉을 한 달에 벌 듯', '남의 지갑 궁금해하지 말자'] },
    { trig: 'famous', board: 'anon', tone: 'p', minF: 200000, t: '{nick} 무명 시절 글 보고 옴', b: '첫 게시물부터 정주행했는데 사람이 한결같음. 성공할 만했다.', c: ['성지순례 댓글 달고 옴', '과거 활동 보면 진짜 꾸준했음'] },
    { trig: 'famous', board: 'celeb', tone: 'p', minF: 1000000, t: '{nick} 100만 달성', b: '진짜 100만 찍었네. 0명에서 여기까지 온 거 실화임?', c: ['전설의 시작부터 봤다', '이제 그냥 셀럽이지'] },
    /* idle — 활동이 뜸할 때 */
    { trig: 'idle', board: 'inf', tone: 'x', minF: 3000, t: '{nick} 요즘 왜 안 올라옴?', b: '며칠째 조용하던데 무슨 일 있나.', c: ['쉬는 중인가 봄', '기다리는 중 ㅠ'] },
    /* world — 내 계정과 무관한 세상 이야기 */
    { trig: 'world', board: 'daily', tone: 'x', t: '퇴근길에 본 노을 미쳤음', b: '오늘 하늘 본 사람? 사진으로는 안 담김.', c: ['나도 봤음 진짜 예뻤다', '야근이라 못 봄…'] },
    { trig: 'world', board: 'humor', tone: 'p', t: '회사에서 방귀 뀐 썰', b: '회의 중에 터졌는데 부장님이 대신 뒤집어써 줌. 평생 충성한다.', c: ['부장님 대인배 ㅋㅋㅋ', '그 정도면 은인임'] },
    { trig: 'world', board: 'beauty', tone: 'x', t: '요즘 쿠션 뭐 씀?', b: '쓰던 거 단종돼서 방황 중. 건성 추천 좀.', c: ['나도 방황 중', '요즘 리뷰 계정들 추천템 괜찮더라'] },
    { trig: 'world', board: 'anon', tone: 'x', t: '인플루언서 하면 진짜 돈 많이 범?', b: '나도 해볼까 하는데 현실 조언 좀.', c: ['상위 1%만 범', '꾸준히 하는 게 제일 어려움'] },
    { trig: 'world', board: 'hot', tone: 'x', t: '{plat} 알고리즘 또 바뀐 듯', b: '요즘 추천에 이상한 것만 뜸. 나만 그럼?', c: ['나도 요즘 이상함', '알고리즘은 신의 영역'] },
    { trig: 'world', board: 'celeb', tone: 'x', t: '{rival} 요즘 폼 어떰?', b: '예전만 못하다는 말도 있고 여전하다는 말도 있고.', c: ['꾸준히 잘하는 듯', '경쟁자가 많아지긴 했지'] },
    { trig: 'world', board: 'daily', tone: 'p', t: '오늘 점심 메뉴 추천받음', b: '결정 장애 와서 댓글 제일 먼저 달린 거 먹음.', c: ['제육', '마라탕 ㄱ'] },
    { trig: 'world', board: 'humor', tone: 'p', t: '엄마 문자 레전드', b: '"아들 밥은 먹었니 (사진: 고양이)" 고양이가 아들인 듯.', c: ['서열 정리 끝', 'ㅋㅋㅋㅋ 우리 집도 그럼'] },
    { trig: 'world', board: 'inf', tone: 'x', t: '요즘 뜨는 신인 계정 추천 좀', b: '보던 계정들 다 질려서 새로운 거 찾는 중.', c: ['{rival} 추천', '분야를 말해줘야 추천을 하지'] }
  ];

  /* communityComments — 분위기별 공용 댓글 풀 */
  D.commCmts = {
    p: ['나도 팬임', '요즘 제일 호감', '이 사람은 진짜 꾸준함', '잘됐으면 좋겠다', '볼수록 매력 있음', '인성도 좋다던데', '응원한다', '믿고 보는 계정', '나도 팔로우하러 감', '이런 계정이 잘돼야지', '콘텐츠 퀄이 계속 좋아짐', '센스가 타고남', '팬들이랑 소통 잘해서 좋아', '앞으로가 더 기대됨', '오래 봤는데 한결같음'],
    n: ['거품 곧 빠짐', '원래 싸했음', '실망이다', '뜨니까 변했네', '난 처음부터 별로였음', '이래서 인플루언서 안 믿음', '언팔했다', '이미지 메이킹이었네', '돈맛 봤네', '곧 잊혀질 듯', '해명해도 안 믿음', '팬들도 문제임', '예전이 나았다', '자극적인 것만 올리더라', '어그로로 뜬 계정의 최후'],
    x: ['ㅇㅇ 봤음', '그렇구나', '중립기어', '나는 잘 모르겠다', '관심 없는데 계속 뜸', '누군지 몰라서 검색하고 옴', '사람마다 다르지', '그런가 보다 함', '정보 감사', '케바케임', '지켜보는 중', '뭐가 맞는진 시간 지나면 알겠지', '이런 글 볼 때마다 신기함', '요즘 다 이 얘기네', '1', 'ㄹㅇ?', '출처 있음?', '이거 맞음?']
  };
  D.commAuthors = ['ㅇㅇ', '익명', '눈팅만10년', '갤주', '뉴비입니다', '지나가던사람', '퇴근하고싶다', '커피수혈중', '방구석평론가', '덕질중', '정보공유러', '새벽감성', '월급루팡', '팝콘장수', '중립기어'];

  /* ───────── rivalCreators (16명) ─────────
     f 시작 팔로워, growth 일일 성장률, style 성향, like 호감, buzz 화제성 */
  D.rivals = [
    { id: 'rv01', nick: 'daily_haru', name: '하루', emoji: '🌼', bg: '#fff1c1', cats: ['daily', 'vlog', 'empathy', 'pet'], f: 800, growth: 0.11, style: '잔잔한 일상파', like: 75, buzz: 35, tier: 1 },
    { id: 'rv02', nick: 'mukbang_dodo', name: '도도', emoji: '🍗', bg: '#ffdcc7', cats: ['food'], f: 1500, growth: 0.1, style: '대식가 먹방러', like: 65, buzz: 55, tier: 1 },
    { id: 'rv03', nick: 'glow_jenny', name: '제니글로우', emoji: '💋', bg: '#ffd6e0', cats: ['beauty', 'fashion', 'celeb'], f: 3000, growth: 0.09, style: '완벽주의 뷰티 여신', like: 60, buzz: 60, tier: 1 },
    { id: 'rv04', nick: 'gamer_kong', name: '콩', emoji: '🕹️', bg: '#cfe9ff', cats: ['game', 'humor'], f: 2000, growth: 0.1, style: '샤우팅 게임 방송인', like: 62, buzz: 65, tier: 1 },
    { id: 'rv05', nick: 'ssul_master', name: '썰장인', emoji: '🗣️', bg: '#e0d4ff', cats: ['story', 'love', 'talk'], f: 5000, growth: 0.085, style: '입담 하나로 먹고사는 썰쟁이', like: 58, buzz: 70, tier: 2 },
    { id: 'rv06', nick: 'meme_factory', name: '밈공장', emoji: '🤡', bg: '#d3f5e4', cats: ['meme', 'humor', 'zzal'], f: 8000, growth: 0.08, style: '하루 10개씩 올리는 밈 장인', like: 66, buzz: 72, tier: 2 },
    { id: 'rv07', nick: 'prof_min', name: '민교수', emoji: '🧑‍🏫', bg: '#d9f0ee', cats: ['info', 'psych'], f: 6000, growth: 0.075, style: '차분한 지식 전달자', like: 70, buzz: 40, tier: 2 },
    { id: 'rv08', nick: 'love_doctor', name: '연애박사', emoji: '💘', bg: '#f8d0f0', cats: ['love', 'psych', 'empathy'], f: 12000, growth: 0.07, style: '팩폭 날리는 연애 상담가', like: 55, buzz: 68, tier: 2 },
    { id: 'rv09', nick: 'fit_ryu', name: '류코치', emoji: '🏋️', bg: '#cfe9ff', cats: ['fitness', 'challenge'], f: 15000, growth: 0.07, style: '근성의 운동 코치', like: 68, buzz: 50, tier: 2 },
    { id: 'rv10', nick: 'trip_sora', name: '소라', emoji: '🧳', bg: '#d3f5e4', cats: ['travel', 'vlog'], f: 25000, growth: 0.06, style: '세계를 떠도는 여행자', like: 72, buzz: 48, tier: 3 },
    { id: 'rv11', nick: 'spicy_talk', name: '매운혀', emoji: '🌶️', bg: '#ffdcc7', cats: ['debate', 'issue', 'talk'], f: 40000, growth: 0.06, style: '논쟁을 몰고 다니는 독설가', like: 38, buzz: 88, tier: 3 },
    { id: 'rv12', nick: 'prank_bros', name: '몰카형제', emoji: '🎭', bg: '#fff1c1', cats: ['prank', 'variety', 'challenge'], f: 60000, growth: 0.055, style: '선 넘나드는 몰카 듀오', like: 50, buzz: 80, tier: 3 },
    { id: 'rv13', nick: 'review_king', name: '리뷰왕', emoji: '🔎', bg: '#e0d4ff', cats: ['review', 'info'], f: 90000, growth: 0.05, style: '냉정한 팩트 리뷰어', like: 70, buzz: 55, tier: 3 },
    { id: 'rv14', nick: 'dance_yuna', name: '유나', emoji: '💃', bg: '#ffd6e0', cats: ['dance', 'celeb', 'challenge'], f: 180000, growth: 0.045, style: '챌린지의 여왕', like: 74, buzz: 78, tier: 4 },
    { id: 'rv15', nick: 'style_noah', name: '노아', emoji: '🕶️', bg: '#d9f0ee', cats: ['fashion', 'celeb', 'daily'], f: 350000, growth: 0.04, style: '완판을 부르는 패션 아이콘', like: 66, buzz: 70, tier: 4 },
    { id: 'rv16', nick: 'the_luna', name: '루나', emoji: '🌙', bg: '#e0d4ff', cats: ['celeb', 'vlog', 'talk', 'humor'], f: 900000, growth: 0.03, style: '모두가 아는 톱 인플루언서', like: 80, buzz: 85, tier: 5 }
  ];
  D.rivalNews = [
    '{rival}이(가) 바이럴을 탔습니다!', '{rival}의 팔로워가 급증하고 있습니다.', '{rival}이(가) 새 콘텐츠로 인기 게시물에 올랐어요.',
    '{rival}이(가) 대형 브랜드 광고를 따냈어요.', '{rival}이(가) 라이브에서 화제가 됐어요.', '{rival}의 게시물이 커뮤니티에서 화제입니다.'
  ];
  D.rivalBad = ['{rival}이(가) 구설수에 올라 팔로워가 빠지고 있어요.', '{rival}의 게시물이 역풍을 맞았어요.', '{rival}이(가) 활동을 잠시 쉬고 있어요.'];

  /* ───────── brandOffers (20) ─────────
     pay: 규모 대비 단가 배수, fit: 어울리는 태그/분야, q: 제품 품질(0~1, 숨김) */
  D.brands = [
    { id: 'b01', brand: '뷰티랩', item: '수분 크림', emoji: '🧴', pay: 1.0, fit: ['beauty', 'celeb', 'daily'], q: 0.8 },
    { id: 'b02', brand: '글로우미', item: '톤업 선크림', emoji: '☀️', pay: 0.9, fit: ['beauty', 'fashion', 'travel'], q: 0.7 },
    { id: 'b03', brand: '핏밀', item: '단백질 쉐이크', emoji: '🥤', pay: 1.0, fit: ['fitness', 'food', 'vlog', 'daily'], q: 0.6 },
    { id: 'b04', brand: '냠냠박스', item: '밀키트 정기배송', emoji: '🍱', pay: 0.9, fit: ['food', 'daily', 'vlog'], q: 0.75 },
    { id: 'b05', brand: '룩앤룩', item: '가을 신상 컬렉션', emoji: '🧥', pay: 1.1, fit: ['fashion', 'celeb', 'daily'], q: 0.7 },
    { id: 'b06', brand: '게임온', item: '신작 모바일 RPG', emoji: '🗡️', pay: 1.4, fit: ['game', 'humor', 'meme', 'challenge'], q: 0.5 },
    { id: 'b07', brand: '슬립웰', item: '숙면 베개', emoji: '🛏️', pay: 0.8, fit: ['daily', 'empathy', 'info', 'vlog'], q: 0.8 },
    { id: 'b08', brand: '스터디메이트', item: '온라인 강의 구독권', emoji: '🎓', pay: 1.1, fit: ['info', 'psych', 'talk'], q: 0.85 },
    { id: 'b09', brand: '트립고', item: '여행 예약 앱', emoji: '🧭', pay: 1.2, fit: ['travel', 'vlog', 'daily', 'celeb'], q: 0.75 },
    { id: 'b10', brand: '카페모아', item: '신메뉴 시즌 음료', emoji: '🧋', pay: 0.7, fit: ['food', 'daily', 'empathy', 'meme'], q: 0.8 },
    { id: 'b11', brand: '다이어트핏', item: '체지방 컷 보조제', emoji: '💊', pay: 1.8, fit: ['fitness', 'beauty'], q: 0.25, risky: 1 },
    { id: 'b12', brand: '머니플러스', item: '재테크 앱', emoji: '📈', pay: 1.6, fit: ['info', 'debate', 'issue'], q: 0.45, risky: 1 },
    { id: 'b13', brand: '펫프렌즈', item: '반려동물 간식', emoji: '🦴', pay: 0.8, fit: ['pet', 'daily', 'empathy', 'zzal', 'meme'], q: 0.85 },
    { id: 'b14', brand: '사운드핏', item: '무선 이어폰', emoji: '🎧', pay: 1.2, fit: ['review', 'game', 'info', 'daily'], q: 0.7 },
    { id: 'b15', brand: '홈스윗', item: '무드등 & 디퓨저', emoji: '🕯️', pay: 0.8, fit: ['daily', 'empathy', 'celeb', 'love'], q: 0.75 },
    { id: 'b16', brand: '데이트픽', item: '소개팅 앱', emoji: '💞', pay: 1.5, fit: ['love', 'psych', 'story', 'talk'], q: 0.4, risky: 1 },
    { id: 'b17', brand: '한빛전자', item: '플래그십 스마트폰', emoji: '📱', pay: 2.4, fit: ['review', 'info', 'vlog', 'celeb', 'daily'], q: 0.9, big: 1 },
    { id: 'b18', brand: '르블랑', item: '명품 향수', emoji: '🌹', pay: 2.6, fit: ['beauty', 'fashion', 'celeb'], q: 0.9, big: 1 },
    { id: 'b19', brand: '모두카드', item: '신용카드 캠페인', emoji: '💳', pay: 2.2, fit: ['daily', 'info', 'humor', 'empathy'], q: 0.7, big: 1 },
    { id: 'b20', brand: '코코아모빌리티', item: '전기차 시승 캠페인', emoji: '🚗', pay: 3.0, fit: ['vlog', 'review', 'travel', 'celeb', 'talk'], q: 0.85, big: 1 },
    { id: 'b21', brand: '웃음참기', item: '예능 OTT 구독권', emoji: '📺', pay: 1.2, fit: ['humor', 'meme', 'zzal', 'variety', 'prank', 'story'], q: 0.8 },
    { id: 'b22', brand: '마음챙김', item: '심리 상담 앱', emoji: '🧘', pay: 1.0, fit: ['psych', 'empathy', 'love', 'talk'], q: 0.8 }
  ];

  /* ───────── productOffers 공동구매 (12) ───────── */
  D.products = [
    { id: 'g01', item: '프리미엄 헤어 에센스', emoji: '💇', price: 29000, margin: 0.2, fit: ['beauty', 'fashion', 'celeb'], q: 0.8 },
    { id: 'g02', item: '저당 그래놀라 세트', emoji: '🥣', price: 19900, margin: 0.18, fit: ['food', 'fitness', 'daily'], q: 0.75 },
    { id: 'g03', item: '데일리 에코백', emoji: '👜', price: 24000, margin: 0.25, fit: ['fashion', 'daily', 'empathy'], q: 0.7 },
    { id: 'g04', item: '속눈썹 영양제', emoji: '👁️', price: 18000, margin: 0.3, fit: ['beauty'], q: 0.35 },
    { id: 'g05', item: '홈트 요가 매트', emoji: '🧘', price: 35000, margin: 0.2, fit: ['fitness', 'daily', 'vlog'], q: 0.8 },
    { id: 'g06', item: '수제 디저트 박스', emoji: '🍰', price: 27000, margin: 0.2, fit: ['food', 'daily', 'empathy'], q: 0.85 },
    { id: 'g07', item: '블루투스 키보드', emoji: '⌨️', price: 49000, margin: 0.15, fit: ['info', 'game', 'review', 'daily'], q: 0.75 },
    { id: 'g08', item: '감성 파자마 세트', emoji: '🩷', price: 39000, margin: 0.22, fit: ['fashion', 'daily', 'love', 'celeb'], q: 0.7 },
    { id: 'g09', item: '초특가 마스크팩 100매', emoji: '🎭', price: 15900, margin: 0.35, fit: ['beauty', 'daily'], q: 0.3 },
    { id: 'g10', item: '여행용 파우치 세트', emoji: '🧳', price: 22000, margin: 0.22, fit: ['travel', 'daily', 'vlog'], q: 0.8 },
    { id: 'g11', item: '캐릭터 다이어리 세트', emoji: '📔', price: 16000, margin: 0.28, fit: ['daily', 'empathy', 'meme', 'zzal', 'humor', 'psych'], q: 0.8 },
    { id: 'g12', item: '프리미엄 원두 정기구독', emoji: '☕', price: 32000, margin: 0.2, fit: ['daily', 'info', 'talk', 'empathy'], q: 0.85 },
    { id: 'g14', item: '반려동물 수제 간식 세트', emoji: '🦴', price: 23000, margin: 0.22, fit: ['pet', 'daily'], q: 0.85 },
    { id: 'g13', item: '다이어트 곤약 젤리', emoji: '🍇', price: 21000, margin: 0.32, fit: ['fitness', 'food', 'beauty'], q: 0.4 }
  ];

  /* 광고 진행 방식 */
  D.adStyles = [
    { id: 'honest', name: '솔직한 리뷰', emoji: '🔍', desc: '단점도 말한다. 신뢰 ↑ · 브랜드는 조금 아쉬워함', fx: { trust: 4, like: 1 }, brand: -4, reach: 1.0, disclose: 1 },
    { id: 'praise', name: '장점 중심 소개', emoji: '👍', desc: '브랜드 만족 ↑ · 무난한 반응', fx: { trust: -1 }, brand: 6, reach: 0.9, disclose: 1 },
    { id: 'open', name: '협찬 사실을 크게 공개', emoji: '📢', desc: '"유료 광고 포함"을 전면에. 신뢰 ↑↑ · 노출 ↓', fx: { trust: 6 }, brand: 2, reach: 0.75, disclose: 1 },
    { id: 'hide', name: '협찬 사실 숨기기', emoji: '🤫', desc: '내돈내산처럼 올린다. 노출 ↑ · 들키면 큰 논란', fx: {}, brand: 8, reach: 1.25, disclose: 0 },
    { id: 'code', name: '팔로워 할인코드 제공', emoji: '🎟️', desc: '팔로워에게 혜택을. 충성도 ↑ · 추가 수익', fx: { loyal: 3, friend: 2 }, brand: 5, reach: 0.95, disclose: 1, bonus: 0.25 }
  ];

  /* ───────── notificationTemplates ───────── */
  D.notifTpl = {
    cmt: ['{who}님이 댓글을 남겼습니다: "{text}"', '새 댓글 {n}개가 달렸어요.'],
    like: ['"{title}" 게시물의 좋아요가 {n}개를 넘었어요.'],
    follow: ['새로운 {unit} {n}명이 생겼어요.'],
    share: ['"{title}" 게시물이 {n}회 공유됐어요.'],
    mention: ['{who}님이 회원님을 언급했습니다.'],
    unfollow: ['{unit} {n}명이 떠났어요.'],
    fanacc: ['팬 계정 "@{nick}_archive"가 만들어졌어요!', '팬 계정 "@{nick}_daily"가 활동을 시작했어요.', '팬 계정 "@we_love_{nick}"가 생겼어요.']
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
