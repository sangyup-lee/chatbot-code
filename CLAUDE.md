# AI 챗봇 프로젝트 명세서

## 개요
브라우저에서 사용하는 간단한 AI 챗봇 웹 애플리케이션. OpenAI API를 통해 응답을 생성하고,
대화 기록을 MongoDB에 저장한다.

## 기술 스택
- **프론트엔드**: React (TypeScript)
- **백엔드**: Node.js (TypeScript), Express
- **AI**: OpenAI API (Chat Completions, 스트리밍 지원)
- **데이터베이스**: MongoDB (대화 세션 및 메시지 영구 저장)
- **인증**: 없음 (단일 사용자, 로그인 불필요)

## 핵심 기능
1. **스트리밍 응답**: OpenAI API의 스트리밍을 사용해 응답을 타이핑 효과로 실시간 표시
2. **시스템 프롬프트 커스터마이징**: 사용자가 챗봇의 역할/성격을 설정할 수 있는 UI 제공 (세션별 또는 전역 설정)
3. **대화 기록 저장**: 대화 세션과 메시지를 MongoDB에 저장하여 새로고침/재방문 시에도 유지

## 데이터 모델 (MongoDB, 개략)
- `conversations`: { _id, title, systemPrompt, createdAt, updatedAt }
- `messages`: { _id, conversationId, role(user/assistant/system), content, createdAt }

## 주요 화면/UX
- 채팅 화면: 메시지 목록 + 입력창 + 전송 버튼
- 시스템 프롬프트 설정 영역 (대화 시작 전 또는 설정 패널에서 편집)
- 응답 생성 중에는 토큰 단위로 텍스트가 점진적으로 렌더링됨

## 환경 변수
- `OPENAI_API_KEY`: OpenAI API 키
- `MONGODB_URI`: MongoDB 연결 문자열

## 비범위 (Out of scope)
- 사용자 로그인/인증
- 다중 사용자 권한 관리
