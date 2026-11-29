// 강의별 흐름도 데이터: at은 해당 강의 b[] 블록 중 이 번호 다음에 그림을 넣는다는 뜻이에요
const DIAGRAMS={
big:[
{at:1,title:'서비스의 네 부분',lanes:[
[{id:'user',n:'사용자',s:'손님',k:'user'}],
[{id:'dp',n:'배포',s:'간판 달기',k:'ext'}],
[{id:'ui',n:'화면',s:'테이블, 메뉴판',k:'app'}],
[{id:'sv',n:'서버',s:'안 보이는 주방',k:'svc'}],
[{id:'db',n:'데이터베이스',s:'장부와 창고',k:'db'}]],
edges:[{f:'user',t:'dp',l:'1 주소 입력'},{f:'dp',t:'ui',l:'2 화면 열림'},{f:'ui',t:'sv',l:'3 요청'},{f:'sv',t:'db',l:'4 읽고 쓰기'}],
note:'손님이 주소를 열면 배포, 화면, 서버, 데이터베이스 순서로 요청이 지나가요.'},
{at:4,title:'자주 쓰는 세 가지 틀',lanes:[
[{id:'user',n:'사용자',s:'앱을 씀',k:'user'}],
[{id:'p1',n:'웹 페이지',s:'틀 1 Pages',k:'app'},{id:'p2',n:'폰 앱',s:'틀 2',k:'app'}],
[{id:'fb',n:'Firebase',s:'로그인과 기록',k:'db'},{id:'dv',n:'폰 안 저장',s:'기기에만',k:'file'}],
[{id:'wk',n:'Worker',s:'틀 3 작은 서버',k:'svc'}]],
edges:[{f:'user',t:'p1',l:'쓰기'},{f:'user',t:'p2',l:'쓰기'},{f:'p1',t:'fb',l:'1 저장'},{f:'p2',t:'dv',l:'저장'},{f:'fb',t:'wk',l:'키 필요할 때'}],
note:'기본은 틀 1과 틀 2이고, AI 키를 숨길 때만 맨 아래 작은 서버를 둬요.'}],
github:[
{at:1,title:'코드에서 웹 주소까지',lanes:[
[{id:'pc',n:'내 컴퓨터',s:'AI와 코드 고침',k:'user'}],
[{id:'gh',n:'GitHub',s:'커밋이 남음',k:'ext'}],
[{id:'ac',n:'Actions',s:'자동 빌드',k:'svc'}],
[{id:'pg',n:'Pages',s:'무료 웹 공간',k:'ext'}]],
edges:[{f:'pc',t:'gh',l:'1 올리기'},{f:'gh',t:'ac',l:'2 자동 실행'},{f:'ac',t:'pg',l:'3 배포'}],
note:'코드를 올리면 Actions가 빌드하고 사이트 주소에 반영해요.'},
{at:3,title:'정해진 시간에 도는 Actions',lanes:[
[{id:'cr',n:'정한 시각',s:'cron',k:'key'}],
[{id:'ac',n:'Actions',s:'자동 실행',k:'svc'}],
[{id:'fl',n:'순위 파일',s:'찌릿 범퍼',k:'file'}],
[{id:'pg',n:'Pages',s:'사이트에 표시',k:'ext'}]],
edges:[{f:'cr',t:'ac',l:'1 시각 됨'},{f:'ac',t:'fl',l:'2 요약 생성'},{f:'fl',t:'pg',l:'3 반영'}],
note:'정해진 시각마다 Actions가 파일을 만들어 사이트에 올려요.'}],
auth:[
{at:1,title:'증표로 로그인 확인',lanes:[
[{id:'user',n:'사용자',s:'로그인 버튼',k:'user'}],
[{id:'au',n:'Auth',s:'증표 발급',k:'ext'}],
[{id:'app',n:'내 앱',s:'증표를 가짐',k:'app'}],
[{id:'fs',n:'Firestore',s:'규칙이 증표 확인',k:'db'}],
[{id:'ok',n:'내 기록',s:'통과하면 열림',k:'file'},{id:'no',n:'거부',s:'증표 없음',k:'warn'}]],
edges:[{f:'user',t:'au',l:'1 로그인'},{f:'au',t:'app',l:'2 증표'},{f:'app',t:'fs',l:'3 증표 제시'},{f:'fs',t:'ok',l:'4 통과'},{f:'fs',t:'no',l:'4 없으면'}],
note:'앱은 비밀번호를 다루지 않고 증표만 보여 줘요. 증표가 없으면 기록이 열리지 않아요.'},
{at:3,title:'익명으로 시작해 나중에 연결',lanes:[
[{id:'an',n:'익명 시작',s:'Eldoria',k:'user'}],
[{id:'pl',n:'게임 플레이',s:'로그인 없이',k:'app'}],
[{id:'gl',n:'구글 연결',s:'원할 때만',k:'ext'}],
[{id:'sy',n:'이어 하기',s:'다른 기기에서',k:'db'}]],
edges:[{f:'an',t:'pl',l:'1 바로 시작'},{f:'pl',t:'gl',l:'2 나중에'},{f:'gl',t:'sy',l:'3 계정 연결'}],
note:'로그인 없이 끝까지 놀 수 있고, 기기 간 이어 하기를 원할 때만 계정을 붙여요.'}],
db:[
{at:1,title:'서랍과 카드와 칸',lanes:[
[{id:'col',n:'users',s:'서랍(컬렉션)',k:'db'}],
[{id:'d1',n:'abc123',s:'카드 한 장',k:'db'},{id:'d2',n:'xyz789',s:'카드 한 장',k:'db'}],
[{id:'fd',n:'이름 점수',s:'카드의 칸',k:'file'}]],
edges:[{f:'col',t:'d1',l:'안에 있음'},{f:'col',t:'d2',l:'안에 있음'},{f:'d1',t:'fd',l:'필드'}],
note:'컬렉션 안에 문서가 있고, 문서 안에 필드가 있어요.'},
{at:4,title:'보안 규칙이 막는 요청',lanes:[
[{id:'ap',n:'앱 요청',s:'내 점수 읽기',k:'app'},{id:'ev',n:'조작 요청',s:'남의 점수 쓰기',k:'warn'}],
[{id:'ru',n:'보안 규칙',s:'요청마다 검사',k:'key'}],
[{id:'ok',n:'허용',s:'내 문서',k:'db'},{id:'no',n:'거부',s:'남의 문서',k:'warn'}]],
edges:[{f:'ap',t:'ru',l:'1 요청'},{f:'ev',t:'ru',l:'1 요청'},{f:'ru',t:'ok',l:'2 본인이면'},{f:'ru',t:'no',l:'2 아니면'}],
note:'화면 코드는 고칠 수 있으니 모든 요청이 규칙을 거쳐요. 본인 것만 통과해요.'}],
dns:[
{at:1,title:'이름이 사이트로 가는 길',lanes:[
[{id:'user',n:'사용자',s:'이름 입력',k:'user'}],
[{id:'dns',n:'DNS',s:'Cloudflare',k:'ext'}],
[{id:'pg',n:'Pages',s:'사이트 파일',k:'ext'}],
[{id:'sc',n:'화면',s:'사이트가 열림',k:'app'}]],
edges:[{f:'user',t:'dns',l:'1 이름 묻기'},{f:'dns',t:'pg',l:'2 CNAME'},{f:'pg',t:'sc',l:'3 파일 전달'}],
note:'DNS가 이름을 GitHub Pages 주소로 연결해요.'}],
r2:[
{at:1,title:'사진 올리기와 보기',lanes:[
[{id:'user',n:'관리자',s:'사진 올리기',k:'user'}],
[{id:'wk',n:'Worker',s:'관리자 확인',k:'svc'}],
[{id:'r2',n:'R2',s:'파일 창고',k:'file'},{id:'fs',n:'Firestore',s:'목록표',k:'db'}],
[{id:'gal',n:'갤러리',s:'누구나 보기',k:'app'}]],
edges:[{f:'user',t:'wk',l:'1 업로드'},{f:'wk',t:'r2',l:'2 파일 저장'},{f:'wk',t:'fs',l:'3 위치 기록'},{f:'fs',t:'gal',l:'4 목록 읽기'},{f:'r2',t:'gal',l:'5 사진 받기'}],
note:'파일은 창고에, 어디 있는지는 장부에 나눠 두고 갤러리는 둘을 합쳐 보여 줘요.'}],
node:[
{at:1,title:'두 사람이 WebSocket으로 연결',lanes:[
[{id:'a',n:'사용자 A',s:'움직임 전송',k:'user'}],
[{id:'nd',n:'Node 서버',s:'계속 켜져 있음',k:'svc'}],
[{id:'b',n:'사용자 B',s:'즉시 받음',k:'user'}]],
edges:[{f:'a',t:'nd',l:'1 이동'},{f:'nd',t:'b',l:'2 판정 후 전달'}],
note:'연결을 열어 둔 서버가 규칙을 판정하고 상대 화면에 바로 보내 줘요.'},
{at:6,title:'잠든 무료 서버의 첫 접속',lanes:[
[{id:'user',n:'첫 접속',s:'오랜만에',k:'user'}],
[{id:'sl',n:'잠든 서버',s:'Render 무료',k:'warn'}],
[{id:'wu',n:'깨는 중',s:'몇십 초 걸림',k:'warn'}],
[{id:'ok',n:'Node 서버',s:'정상 응답',k:'svc'}]],
edges:[{f:'user',t:'sl',l:'1 요청'},{f:'sl',t:'wu',l:'2 깨움'},{f:'wu',t:'ok',l:'3 준비 끝'}],
note:'첫 요청이 서버를 깨우는 동안 기다려야 해서 첫 접속만 느려요.'}],
worker:[
{at:2,title:'AI 키를 숨기는 Worker',lanes:[
[{id:'app',n:'내 앱',s:'풀이 점검 요청',k:'app'},{id:'ky',n:'비밀 금고',s:'AI 키 보관',k:'key'}],
[{id:'wk',n:'Worker',s:'Math Arena',k:'svc'}],
[{id:'ai',n:'OpenAI',s:'풀이 점검',k:'ext'}],
[{id:'rs',n:'결과',s:'키는 안 보임',k:'app'}]],
edges:[{f:'app',t:'wk',l:'1 요청'},{f:'ky',t:'wk',l:'2 키 꺼냄'},{f:'wk',t:'ai',l:'3 대신 호출'},{f:'ai',t:'rs',l:'4 결과만'}],
note:'앱은 Worker만 부르고 키는 금고에만 있어서 사용자가 꺼내 볼 수 없어요.'},
{at:4,title:'Worker 곁의 저장소 셋',lanes:[
[{id:'wk',n:'Worker',s:'요청이 올 때만',k:'svc'}],
[{id:'kv',n:'KV',s:'설정값',k:'db'},{id:'d1',n:'D1',s:'숫자 표',k:'db'},{id:'r2',n:'R2',s:'파일 창고',k:'file'}]],
edges:[{f:'wk',t:'kv',l:'이름표'},{f:'wk',t:'d1',l:'이용자 수'},{f:'wk',t:'r2',l:'사진'}],
note:'용도에 맞는 저장소를 골라요. 오늘 어땠어?는 D1에 숫자만, 사진 갤러리는 R2에 파일을 둬요.'}],
flow:[
{at:1,title:'접속부터 기록 읽기까지',lanes:[
[{id:'user',n:'사용자',s:'주소 입력',k:'user'}],
[{id:'pg',n:'Pages',s:'화면 파일',k:'ext'}],
[{id:'app',n:'내 앱',s:'로그인 버튼',k:'app'}],
[{id:'au',n:'Auth',s:'증표 발급',k:'ext'}],
[{id:'fs',n:'Firestore',s:'내 기록 읽기',k:'db'}]],
edges:[{f:'user',t:'pg',l:'1 접속'},{f:'pg',t:'app',l:'2 화면 전달'},{f:'app',t:'au',l:'3 로그인'},{f:'au',t:'fs',l:'4 증표 전달'}],
note:'요청은 DNS, 화면, 로그인, Firestore 순서로 지나가요.'}],
vibe:[
{at:5,title:'작게 나눠 반복하기',lanes:[
[{id:'ask',n:'요청',s:'한 단계만',k:'user'}],
[{id:'run',n:'AI가 만듦',s:'실행해 봄',k:'svc'}],
[{id:'ck',n:'눈으로 확인',s:'직접 눌러 봄',k:'user'}],
[{id:'nx',n:'다음 단계',s:'로그인 붙이기',k:'app'}]],
edges:[{f:'ask',t:'run',l:'1 요청'},{f:'run',t:'ck',l:'2 실행'},{f:'ck',t:'nx',l:'3 맞으면'},{f:'ck',t:'ask',l:'3 틀리면'}],
note:'한 단계마다 확인해요. 맞으면 다음 단계로 가고, 틀리면 같은 요청을 고쳐서 다시 해요.'}],
fix:[
{at:2,title:'에러를 고치는 순서',lanes:[
[{id:'er',n:'에러 복사',s:'통째로',k:'warn'}],
[{id:'cx',n:'상황 적기',s:'한 것, 기대, 실제',k:'user'}],
[{id:'ai',n:'AI 수정',s:'원인 먼저',k:'svc'}],
[{id:'vf',n:'직접 확인',s:'다시 눌러 봄',k:'user'}]],
edges:[{f:'er',t:'cx',l:'1 붙여넣기'},{f:'cx',t:'ai',l:'2 함께 전달'},{f:'ai',t:'vf',l:'3 수정'},{f:'vf',t:'er',l:'4 또 나면'}],
note:'에러와 상황을 함께 주고, 고친 뒤에는 직접 확인하고, 안 되면 처음 단계로 돌아가요.'},
{at:4,title:'망가지면 되돌리기',lanes:[
[{id:'ok',n:'정상 버전',s:'저장 지점',k:'ext'}],
[{id:'ai',n:'고침 시도',s:'화면이 깨짐',k:'warn'}],
[{id:'rv',n:'되돌리기',s:'정상 상태로',k:'app'}],
[{id:'rt',n:'다시 시작',s:'원인부터',k:'user'}]],
edges:[{f:'ok',t:'ai',l:'1 수정'},{f:'ok',t:'rv',l:'저장 지점'},{f:'ai',t:'rv',l:'2 안 되면'},{f:'rv',t:'rt',l:'3 복구 후'}],
note:'고치다 더 망가지면 GitHub 저장 지점으로 돌아가서 다시 시작해요.'}],
safe:[
{at:1,title:'키를 둘 곳',lanes:[
[{id:'ap1',n:'앱(위험)',s:'키가 코드 안',k:'warn'},{id:'ap2',n:'앱(안전)',s:'키가 없음',k:'app'}],
[{id:'ex',n:'누구나',s:'키를 꺼내 씀',k:'warn'},{id:'wk',n:'Worker',s:'비밀 금고',k:'svc'}],
[{id:'bad',n:'요금 도용',s:'남이 AI 사용',k:'warn'},{id:'ai',n:'AI',s:'키로 호출',k:'ext'}]],
edges:[{f:'ap1',t:'ex',l:'열어 봄'},{f:'ex',t:'bad',l:'도용'},{f:'ap2',t:'wk',l:'요청만'},{f:'wk',t:'ai',l:'키 사용'}],
note:'화면 코드에 넣은 키는 누구나 꺼낼 수 있어요. 서버 금고에 둔 키는 Worker만 읽어요.'}],
arch:[
{at:5,title:'서버가 필요한지 판단',lanes:[
[{id:'q1',n:'기록 필요?',s:'먼저 물어요',k:'user'}],
[{id:'dv',n:'폰 안 저장',s:'필요 없으면',k:'app'},{id:'fb',n:'웹 페이지',s:'Firebase 빌림',k:'db'}],
[{id:'wk',n:'Worker',s:'키 숨기기',k:'svc'}],
[{id:'nd',n:'Node 서버',s:'실시간 판정',k:'svc'}]],
edges:[{f:'q1',t:'dv',l:'아니오'},{f:'q1',t:'fb',l:'예'},{f:'fb',t:'wk',l:'키 필요'},{f:'wk',t:'nd',l:'항상 연결'}],
note:'위에서부터 답해요. 아래 칸일수록 비용과 관리할 일이 늘어나서 꼭 필요할 때만 내려가요.'}],
cicd:[
{at:2,title:'미리보기와 정식 주소',lanes:[
[{id:'br',n:'브랜치',s:'운영은 그대로',k:'app'}],
[{id:'pv',n:'미리보기',s:'PR 임시 주소',k:'ext'}],
[{id:'mg',n:'main 합침',s:'확인한 코드만',k:'svc'}],
[{id:'pd',n:'정식 주소',s:'사용자가 씀',k:'ext'}]],
edges:[{f:'br',t:'pv',l:'1 PR 올림'},{f:'pv',t:'mg',l:'2 확인 후'},{f:'mg',t:'pd',l:'3 자동 배포'}],
note:'합치기 전에는 임시 주소에서 확인하고, main에 합친 뒤에야 실제 주소가 바뀌어요.'},
{at:7,title:'배포 뒤 되돌리기',lanes:[
[{id:'bad',n:'깨진 배포',s:'화면이 깨짐',k:'warn'}],
[{id:'rv',n:'revert',s:'되돌리는 커밋',k:'ext'}],
[{id:'ac',n:'Actions',s:'자동 배포',k:'svc'}],
[{id:'ok',n:'이전 상태',s:'정상 복구',k:'app'}]],
edges:[{f:'bad',t:'rv',l:'1 문제 커밋'},{f:'rv',t:'ac',l:'2 올림'},{f:'ac',t:'ok',l:'3 다시 배포'}],
note:'이력을 지우지 않고 되돌리는 새 커밋을 올리면 자동 배포가 이전 상태를 내보내요.'}],
rules:[
{at:2,title:'uid가 규칙에 닿는 길',lanes:[
[{id:'ap',n:'앱 요청',s:'읽기나 쓰기',k:'app'}],
[{id:'tk',n:'로그인 증표',s:'request.auth',k:'key'}],
[{id:'ru',n:'보안 규칙',s:'조건 계산',k:'svc'}],
[{id:'ok',n:'허용',s:'본인 문서',k:'db'},{id:'no',n:'거부',s:'남의 문서',k:'warn'}]],
edges:[{f:'ap',t:'tk',l:'1 uid 붙음'},{f:'tk',t:'ru',l:'2 조건 검사'},{f:'ru',t:'ok',l:'3 uid 같음'},{f:'ru',t:'no',l:'3 uid 다름'}],
note:'요청에 붙은 uid가 문서 주인과 같을 때만 허용돼요.'}],
data:[
{at:3,title:'전체 읽기와 범위 읽기',lanes:[
[{id:'ap',n:'앱',s:'목록 화면',k:'app'}],
[{id:'all',n:'전체 읽기',s:'getDocs',k:'warn'},{id:'rg',n:'범위 읽기',s:'limit 20',k:'svc'}],
[{id:'fs',n:'Firestore',s:'읽은 횟수가 비용',k:'db'}]],
edges:[{f:'ap',t:'all',l:'나쁜 예'},{f:'ap',t:'rg',l:'좋은 예'},{f:'all',t:'fs',l:'5,000번'},{f:'rg',t:'fs',l:'20번'}],
note:'문서 5,000개를 통째로 읽으면 방문 10번에 하루 한도가 끝나요. 필요한 만큼만 읽어요.'},
{at:6,title:'기기에 먼저 저장하기',lanes:[
[{id:'rc',n:'기록 입력',s:'한 개비',k:'user'}],
[{id:'ix',n:'IndexedDB',s:'기기에 먼저',k:'file'}],
[{id:'ck',n:'온라인?',s:'로그인 확인',k:'app'}],
[{id:'fs',n:'Firestore',s:'올려서 동기화',k:'db'}]],
edges:[{f:'rc',t:'ix',l:'1 즉시 저장'},{f:'ix',t:'ck',l:'2 저장 뒤'},{f:'ck',t:'fs',l:'3 되면 올림'}],
note:'기기에 먼저 쓰니 오프라인에서도 돌아가고, 로그인과 연결이 되면 서버에 올려요.'}],
realtime:[
{at:2,title:'서버가 판정하는 구조',lanes:[
[{id:'ui',n:'화면',s:'오른쪽 이동',k:'app'}],
[{id:'sv',n:'서버',s:'속도, 충돌 검사',k:'svc'}],
[{id:'st',n:'상태',s:'통과만 반영',k:'db'},{id:'rj',n:'거절',s:'규칙 위반',k:'warn'}],
[{id:'all',n:'모든 화면',s:'바뀐 상태 받음',k:'app'}]],
edges:[{f:'ui',t:'sv',l:'1 동작만'},{f:'sv',t:'st',l:'2 통과'},{f:'sv',t:'rj',l:'2 어긋나면'},{f:'st',t:'all',l:'3 전파'}],
note:'화면은 하고 싶은 동작만 보내고, 결과는 서버가 정해서 모두에게 보내요.'},
{at:6,title:'먼저 움직이고 나중에 바로잡기',lanes:[
[{id:'in',n:'입력',s:'방향 누름',k:'user'}],
[{id:'pr',n:'먼저 이동',s:'화면이 예측',k:'app'}],
[{id:'sv',n:'서버 판정',s:'Node 서버',k:'svc'}],
[{id:'fx',n:'바로잡기',s:'어긋난 부분만',k:'app'}]],
edges:[{f:'in',t:'pr',l:'1 즉시'},{f:'pr',t:'sv',l:'2 입력 전송'},{f:'sv',t:'fx',l:'3 결과 도착'}],
note:'입력이 느리게 느껴지지 않게 화면이 먼저 움직이고, 서버 결과와 다른 부분만 고쳐요.'}],
ops:[
{at:3,title:'AI 호출 속도 제한',lanes:[
[{id:'cl',n:'호출자',s:'IP나 사용자',k:'user'}],
[{id:'rl',n:'Worker',s:'속도 제한',k:'svc'}],
[{id:'ok',n:'AI 호출',s:'한도 안일 때',k:'ext'},{id:'bl',n:'429 거절',s:'한도를 넘으면',k:'warn'}]],
edges:[{f:'cl',t:'rl',l:'1 요청'},{f:'rl',t:'ok',l:'2 통과'},{f:'rl',t:'bl',l:'2 초과'}],
note:'한도 안의 요청만 AI로 보내고 넘으면 429로 돌려보내 요금이 늘지 않게 해요.'},
{at:4,title:'사고 대응 순서',lanes:[
[{id:'ds',n:'감지',s:'알림이나 제보',k:'warn'}],
[{id:'bl',n:'차단',s:'피해 막기',k:'key'}],
[{id:'rb',n:'되돌리기',s:'직전 정상 버전',k:'file'}],
[{id:'fx',n:'고치기',s:'원인 확인',k:'app'}],
[{id:'nt',n:'기록',s:'시각, 원인, 조치',k:'db'}]],
edges:[{f:'ds',t:'bl',l:'1 먼저 막기'},{f:'bl',t:'rb',l:'2 롤백'},{f:'rb',t:'fx',l:'3 원인 찾기'},{f:'fx',t:'nt',l:'4 남기기'}],
note:'원인을 모르면 먼저 되돌려서 사용자가 불편한 시간을 줄이고, 그다음 원인을 찾아요.'}],
agent:[
{at:4,title:'명세에서 검토까지',lanes:[
[{id:'sp',n:'명세',s:'목표, 완료 기준',k:'user'}],
[{id:'pl',n:'계획',s:'읽고 승인',k:'app'}],
[{id:'ed',n:'수정',s:'정한 파일만',k:'svc'}],
[{id:'ts',n:'테스트',s:'직접 실행',k:'ext'}],
[{id:'rv',n:'검토',s:'diff 확인',k:'user'}]],
edges:[{f:'sp',t:'pl',l:'1 적기'},{f:'pl',t:'ed',l:'2 승인'},{f:'ed',t:'ts',l:'3 고침'},{f:'ts',t:'rv',l:'4 결과'},{f:'rv',t:'ed',l:'5 아니면'}],
note:'계획을 승인한 뒤 고치고, 테스트와 diff로 확인하고 부족하면 수정으로 돌아가요.'},
{at:5,title:'파일 하나는 에이전트 하나',lanes:[
[{id:'aa',n:'에이전트 A',s:'서버 판정',k:'svc'},{id:'bb',n:'에이전트 B',s:'화면 표시',k:'app'},{id:'cc',n:'에이전트 C',s:'문서',k:'file'}],
[{id:'mg',n:'내가 확인',s:'diff로 검토',k:'user'}]],
edges:[{f:'aa',t:'mg',l:'서버 파일'},{f:'bb',t:'mg',l:'화면 파일'},{f:'cc',t:'mg',l:'문서'}],
note:'갈래처럼 맡은 파일을 나누면 서로 덮어쓰지 않고 마지막에 한 번에 확인해요.'}],
privacy:[
{at:2,title:'기기 안과 서버로 가는 것',lanes:[
[{id:'dv',n:'기기 안',s:'일기, 암호화',k:'file'}],
[{id:'ct',n:'숫자 통계',s:'열린 횟수',k:'app'},{id:'no',n:'글 내용',s:'서버로 안 감',k:'warn'}],
[{id:'sv',n:'D1',s:'합계만 저장',k:'db'}]],
edges:[{f:'dv',t:'ct',l:'1 숫자만'},{f:'dv',t:'no',l:'막음'},{f:'ct',t:'sv',l:'2 합계 저장'}],
note:'오늘 어땠어?는 일기를 기기 안에 두고 서버에는 합계 숫자만 보내요.'}]
};
