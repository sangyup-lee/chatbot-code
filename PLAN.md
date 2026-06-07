# 구현 계획 / To-Do 리스트

CLAUDE.md 명세서를 기반으로 한 AI 챗봇(React + Node/Express + MongoDB + OpenAI) 구현 계획.

## 1단계 — 프로젝트 골격
- [x] `server/`, `client/` 디렉터리 구조 설계
- [x] `server`: package.json, tsconfig.json, `.env.example` 작성
- [x] `client`: package.json, tsconfig.json, vite.config.ts, index.html 작성

## 2단계 — 백엔드 (Express + MongoDB)
- [x] MongoDB 스키마 정의 (`Conversation`, `Message`) — `server/src/models.ts`
- [x] 대화 CRUD 라우터 작성 — `server/src/routes/conversations.ts`
  - 목록 조회 / 생성 / 단건 조회(+메시지) / 시스템 프롬프트·제목 수정 / 삭제
- [x] 채팅 스트리밍 라우터 작성 — `server/src/routes/chat.ts`
  - 사용자 메시지 저장 → OpenAI 스트리밍 호출 → SSE로 델타 전송 → 어시스턴트 메시지 저장
- [x] 서버 엔트리포인트 작성 — `server/src/index.ts` (Express 설정, MongoDB 연결, 라우터 등록)

## 3단계 — 프론트엔드 (React + TypeScript)
- [x] 타입 정의 — `client/src/types.ts` (`Conversation`, `Message`)
- [x] API 클라이언트 — `client/src/api.ts` (CRUD 호출 + SSE 스트리밍 파서)
- [x] 메인 화면 컴포넌트 — `client/src/App.tsx`
  - 사이드바: 대화 목록, 새 대화 생성, 삭제
  - 채팅창: 메시지 목록, 입력창, 전송(Enter로 전송, Shift+Enter 줄바꿈)
  - 시스템 프롬프트 설정 패널 (열기/수정/저장)
  - 스트리밍 응답을 델타 단위로 즉시 렌더링 (타이핑 효과)
- [x] 스타일 작성 — `client/src/index.css`
- [x] 엔트리포인트 — `client/src/main.tsx`

## 4단계 — 문서/환경
- [x] `README.md` (실행 방법: 서버/클라이언트 설치 및 구동, 환경변수 안내)
- [x] `.gitignore` (`node_modules`, `dist`, `.env`)

## 5단계 — 의존성 설치 및 구동 확인
- [x] `server`: `npm install` 실행
- [x] `client`: `npm install` 실행
- [x] `.env` 파일 생성 (`server/.env`에 `OPENAI_API_KEY`, `MONGODB_URI`, `PORT` 반영)
- [x] MongoDB 인스턴스 연결 확인 (Atlas 원격 클러스터; Node DNS 리졸버가 SRV 조회에 실패하여
      `dns.setServers()`로 OS DNS 서버를 명시 — `server/src/index.ts` 수정)
- [x] 서버 실행 (`npm run dev`, 포트 3001) 후 `/api/health` → `{"status":"ok"}` 확인
- [x] 클라이언트 실행 (`npm run dev`, Vite 포트 5173) 정상 기동 확인

## 6단계 — 기능 검증 (브라우저 수동 테스트)
- [x] 새 대화 생성 → 메시지 전송 → 스트리밍 응답(타이핑 효과) 확인
  - 검증 중 사용자/어시스턴트 메시지가 한 말풍선으로 합쳐지는 경쟁 조건 버그 발견
    → `client/src/App.tsx`의 대화 로드 `useEffect`가 새로 만든 대화의 옵티미스틱
    메시지 상태를 덮어쓰지 않도록 가드 추가하여 수정 및 재검증 완료
- [x] 정상적으로 대화 목록/메시지가 분리되어 표시되는지 재확인 (질문 "1+1은 몇이야?" → "1+1은 2입니다.")
- [ ] 시스템 프롬프트 설정/저장 후 응답 톤 변화 확인 (사용자가 "검증은 충분하다"고 판단하여 중단)
- [ ] 새로고침 후 대화 기록(MongoDB 영속성) 유지 확인
- [ ] 대화 삭제 동작 확인
- [ ] 에러 케이스 확인 (예: 잘못된 API 키 시 에러 메시지 표시)

## 7단계 — 배포 준비 (단일 서버 서빙 방식)
- [x] Express 서버가 빌드된 React 앱(`server/client-dist`)을 정적으로 서빙하도록 수정
      — `server/src/index.ts` (CLIENT_DIST 존재 시에만 활성화하는 가드 포함, 개발 모드 영향 없음)
- [x] 서버 TypeScript 빌드(`npm run build`) 동작 확인 — `server/dist` 생성 확인
- [x] `README.md`에 배포 절차 문서화 (클라이언트 빌드 → server/client-dist로 복사 →
      서버 빌드 → Render/Railway 등에 단일 서비스로 배포, 환경변수·MongoDB Network Access 안내)
- [ ] 실제 배포 플랫폼 가입/설정 및 배포 실행 — **사용자가 직접 진행 필요** (외부 서비스 가입 포함)

## 비고
- 1~4단계의 코드 파일은 이미 작성 완료된 상태입니다.
- 5단계의 `npm install` 등 외부 패키지를 내려받는 작업과 `.env`에 비밀 값을 입력하는 작업은
  사용자 확인 후 진행하는 것을 권장합니다 (네트워크 호출 + 민감 정보 포함).
