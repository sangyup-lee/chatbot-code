# AI Chatbot

React + Node/Express + MongoDB 기반의 간단한 AI 챗봇. OpenAI API 스트리밍 응답과
시스템 프롬프트 커스터마이징, 대화 기록 영구 저장을 지원한다.

## 실행 방법

### 1. 서버
```
cd server
cp .env.example .env   # OPENAI_API_KEY, MONGODB_URI 입력
npm install
npm run dev
```

### 2. 클라이언트
```
cd client
npm install
npm run dev
```

브라우저에서 Vite가 출력하는 주소(기본 http://localhost:5173)로 접속한다.
클라이언트 개발 서버는 `/api` 요청을 `http://localhost:3001`로 프록시한다.

## 사전 준비
- 로컬 또는 원격 MongoDB 인스턴스
- OpenAI API 키

## 배포 (단일 서버 방식)

운영 환경에서는 Express 서버 하나가 API와 빌드된 React 앱을 함께 서빙한다
(`server/src/index.ts`가 `server/client-dist/index.html`이 존재하면 정적 파일로 서빙).
배포 플랫폼(예: Render, Railway, Fly.io)에는 이 서버 하나만 등록하면 된다.

### 배포 전 빌드 절차
```
cd client
npm install
npm run build            # client/dist 생성

# 빌드 결과물을 서버 옆으로 복사
rm -rf ../server/client-dist
cp -r dist ../server/client-dist

cd ../server
npm install
npm run build            # server/dist 생성 (TypeScript 컴파일)
```

### 배포 플랫폼 설정
1. 저장소를 GitHub 등에 푸시
2. Render/Railway 등에서 새 웹 서비스 생성, 루트 디렉터리를 `server`로 지정
3. 빌드 명령: 위 빌드 절차를 하나의 스크립트로 묶어 실행 (또는 플랫폼의 빌드 단계에 명시)
4. 시작 명령: `npm start` (`node dist/index.js`)
5. 환경변수 등록: `OPENAI_API_KEY`, `MONGODB_URI`, `PORT`(플랫폼이 자동 주입하는 경우 생략 가능)
6. MongoDB Atlas의 **Network Access**에서 배포 서버의 아웃바운드 IP(또는 `0.0.0.0/0`)를 허용

배포가 완료되면 플랫폼이 제공하는 단일 URL로 누구나 접속해 챗봇을 사용할 수 있다.
별도의 프론트엔드 호스팅이나 CORS 설정이 필요 없다.
