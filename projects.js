// 내 프로젝트 사례 데이터와 종합 문제: 출처는 assets/architecture.pdf
const PROJECTS=[
{n:'브릭 크리에이터',cat:'iOS 앱',st:'App Store 출시',d:'블록을 3D로 쌓아 작품을 만들고 부품 목록까지 뽑아 주는 앱.',s:['React·three.js·Capacitor','Firebase Auth(Google)','Firestore, 정적 파일'],t:['auth','db'],l:'큰 자료를 잘게 나눠 두고 필요할 때만 받으면, 서버 없이도 무거운 기능을 만들어요.'},
{n:'스냅로그',cat:'iOS 앱',st:'App Store 출시',d:'사진의 시각·장소로 하루·여행 기록을 자동으로 만들어 줘요.',s:['SwiftUI','Firebase Auth(Apple)','기기 저장 + Firestore'],t:['auth','db'],l:'사진 원본은 기기 밖으로 보내지 않게, 저장할 것과 안 할 것을 처음부터 나눠요.'},
{n:'오늘 어땠어?',cat:'iOS 앱',st:'App Store 출시',d:'자기비난 없이 하루를 돌아보는 회고 일기 앱.',s:['SwiftUI','Cloudflare Worker','암호화 파일 + D1(숫자)'],t:['worker'],l:'민감한 기록은 기기 안에서 잠그고 AI도 기기 안에서 돌려 개인정보를 지켜요.'},
{n:'한 개비',cat:'iOS 앱',st:'App Store 출시',d:'담배 한 개비씩 기록하고 수명 손실과 회복을 근거 있는 숫자로 보여 줘요.',s:['React·Vite(PWA), SwiftUI','Firebase Auth·Cloudflare','IndexedDB, Firestore'],t:['auth','db','worker'],l:'건강 수치마다 출처를 붙이고 자동으로 검사하면, AI가 숫자를 지어내는 걸 막아요.'},
{n:'Math Arena',cat:'iOS 앱',st:'App Store 출시',d:'중고등 수학을 게임처럼 풀고 AI로 풀이를 점검받는 앱.',s:['React, Capacitor','Cloudflare Pages Functions','Firestore'],t:['worker','db'],l:'AI 사용 열쇠는 앱에 넣지 말고 서버 뒤에 숨기고, 서버가 없어도 앱은 돌게 해요.'},
{n:'바름',cat:'iOS 앱',st:'App Store 출시',d:'맞춤법·영문법을 검사하고 왜 틀렸는지 설명해 줘요. 검사한 글은 밖으로 안 보내요.',s:['React, Capacitor','Firebase Auth','기기 저장 + Firestore'],t:['auth','db'],l:'검사를 기기 안에서 하면 서버 비용이 없고, 사용자 글도 밖으로 나가지 않아요.'},
{n:'갈래 (Gallae)',cat:'iOS 게임',st:'App Store 출시',d:'정해진 직업 없이 하고 싶은 일을 골라 키우는 RPG. 친구와 협동도 가능해요.',s:['three.js·Capacitor','Node·WebSocket 서버','localStorage, Firestore'],t:['node','db'],l:'로그인 없이도 끝까지 즐기게 하고, 로그인은 기기 사이 이어 하기용으로 붙여요.'},
{n:'찌릿 범퍼 (Zap Bumpers)',cat:'iOS 게임',st:'개발 중',d:'밤 유원지에서 불 켜진 칸에서만 빨라지는 4인 범퍼카 게임.',s:['Godot 4','GitHub Actions(정기 작업)','Firestore, 정적 JSON'],t:['gh','db'],l:'무기·적·스테이지 수치를 파일로만 바꾸면, AI와 고칠 때 코드가 덜 망가져요.'},
{n:'Eldoria',cat:'웹 서비스',st:'개발 중',d:'브라우저 2D 온라인 게임. 서버가 규칙을 판정하는 구조로 만들어요.',s:['React + Phaser','Node.js WebSocket 서버','Firestore'],t:['node','db'],l:'규칙이 화면 쪽에 있으면 속이기 쉬워요. 판정은 심판 역할인 서버가 해요.'},
{n:'포트폴리오 사이트',cat:'웹 서비스',st:'운영 중',d:'모든 프로젝트와 출시 앱을 한 페이지에서 소개하고, 새 프로젝트가 생기면 카드가 자동으로 붙어요.',s:['HTML·CSS·JS + anime.js','Cloudflare Workers','Firestore, Cloudflare KV'],t:['worker','db'],l:'웹페이지 파일 몇 개만으로도 실제 서비스를 돌리고, 자동 수집으로 손이 덜 가요.'},
{n:'개인 블로그',cat:'웹 서비스',st:'운영 중',d:'글을 쓰면 본문을 보고 태그가 자동으로 붙는 블로그. 글마다 검색용 페이지를 만들어요.',s:['React·Vite·Tailwind','Firebase Auth·Workers','Firestore, Cloudflare R2'],t:['auth','worker','db','r2'],l:'사진은 창고(R2), 글 정보는 장부(Firestore)로 나눠 두면 가벼워요.'},
{n:'사진 갤러리',cat:'웹 서비스',st:'운영 중',d:'직접 찍은 사진을 공개 갤러리로 보여 주고, 올리기·지우기는 관리자만 해요.',s:['React','Node.js (Render 무료 서버)','Cloudflare R2'],t:['node','r2'],l:'AI 없이도 기본 기능이 돌게 먼저 만들고 AI는 선택으로 붙이면 비용 없이 써요.'},
{n:'MLB 타율왕 예측',cat:'웹 서비스',st:'운영 중',d:'MLB 타자 기록을 매시간 모아 시즌 끝 타율 1위를 확률로 예측해요.',s:['React','GitHub Actions(자동 작업)','Firestore + JSON'],t:['gh','db'],l:'편집 버튼을 숨기는 것만으론 부족해요. 보관함 규칙으로 한 번 더 막아야 안전해요.'},
{n:'Datum-X',cat:'웹 서비스',st:'개발 중',d:'스타트업과 투자 심사역을 잇고 회사 문서를 승인을 거쳐 쌓는 서비스의 시연판.',s:['React','Firebase + Workers','Firestore, R2, KV'],t:['auth','worker','db','r2'],l:'AI 키는 화면에 두지 않고 서버 금고에만 두고, AI 없이 도는 길부터 만들어요.'},
{n:'웹훅 알림 허브',cat:'나만 쓰는 도구',st:'운영 중',d:'여러 서비스가 보내는 자동 알림을 한곳에서 받아 조건이 맞으면 메일로 알려 줘요.',s:['React + Vite, PWA','Cloudflare Workers','Cloudflare D1'],t:['worker'],l:'먼저 AI로 손일을 자동화해 보고, 쓸모가 확인되면 앱으로 옮기면 실패가 줄어요.'},
{n:'내 도메인 메일 시스템',cat:'나만 쓰는 도구',st:'운영 중',d:'내 도메인의 아무 주소로나 메일을 받고 보낼 수 있는 직접 만든 웹메일.',s:['HTML·JS','Cloudflare Workers','Firestore, R2'],t:['worker','r2','db','dns'],l:'비밀 키는 화면이 아닌 서버에만 두고, 화면은 로그인 증표만 보내요.'},
{n:'캐릭터 아틀리에',cat:'개발을 돕는 도구',st:'운영 중',d:'3D 모델에 뼈대와 동작을 붙이고 점검해 게임용 파일로 내보내요.',s:['Vite + three.js','Cloudflare Workers, MCP 서버','Cloudflare R2'],t:['worker','r2'],l:'큰 모델 파일은 창고(R2)에, 처리는 Worker에 맡겨요.'},
{n:'로컬 LLM 에이전트 서버',cat:'개발을 돕는 도구',st:'개발 중',d:'인터넷 AI 대신 맥 안에서 도는 AI에 번역·코드·검토 일꾼을 얹은 서버.',s:['SwiftUI','Node.js + MLX','SQLite'],t:['node'],l:'외부로 보내지 않는 내부 서버라서 민감한 일에 알맞아요.'}
];
const TAGS={gh:'GitHub',auth:'Firebase 인증',db:'Firestore',dns:'Cloudflare DNS',r2:'Cloudflare R2',worker:'Worker',node:'Node'};
const FINAL=[
{q:'AI 키를 감춰야 하는 앱(Math Arena)에서 "중계"를 맡는 것은?',o:['GitHub Pages','Cloudflare DNS','화면의 자바스크립트','Pages Functions'],a:3,e:'앱은 중계 서버만 부르고, 키는 서버 뒤에 있어요.',d:2},
{q:'여러 명이 함께 노는 Eldoria에서 "반칙 판정"은 어디서 해야 하나요?',o:['사용자 화면','R2','Node 서버'],a:2,e:'화면에 규칙을 두면 속이기 쉬워요. 서버가 심판이에요.',d:1},
{q:'사진 갤러리에서 "어떤 사진이 어디 있는지" 목록은 어디에 두나요?',o:['Firestore','DNS','GitHub 이슈'],a:0,e:'파일은 창고(R2)에, 목록은 장부(Firestore)에 둬요.',d:2},
{q:'MLB 타율왕 예측이 매시간 기록을 모을 때 쓰는 것은?',o:['Firebase Auth','Cloudflare DNS','Firestore 보안 규칙','GitHub Actions'],a:3,e:'정해진 시간에 도는 자동 작업이에요.',d:2},
{q:'baseball.sanghak.kr 같은 이름이 사이트로 이어지게 하는 것은?',o:['Firestore 보안 규칙','Node 서버','Cloudflare DNS'],a:2,e:'DNS가 이름을 주소에 연결해요.',d:1},
{q:'Google 로그인 후 내 기록만 열리게 하려면?',o:['Firebase Auth + 보안 규칙','R2 + DNS','Pages + Actions'],a:0,e:'Auth가 신원을, 규칙이 권한을 맡아요.',d:2},
{q:'Node 서버와 Worker 중 "요청이 올 때만 실행"되는 것은?',o:['Node 서버','Worker','WebSocket 연결'],a:1,e:'Worker는 요청 때만 실행돼요. Node 서버는 계속 켜져 있어요.',d:1},
{q:'오늘 어땠어?가 서버로 보내는 것은?',o:['일기 전체','사진','위치 기록','이용자 수 숫자만'],a:3,e:'민감한 기록은 기기 안에 두고 숫자만 받아요.',d:2}
];
