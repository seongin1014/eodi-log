# Deep Interview Spec: OAuth Login Manager

## Metadata
- Interview ID: oauth-login-manager-001
- Rounds: 8
- Final Ambiguity Score: 17.5%
- Type: greenfield
- Generated: 2026-04-02
- Threshold: 20%
- Status: PASSED

## Clarity Breakdown
| Dimension | Score | Weight | Weighted |
|-----------|-------|--------|----------|
| Goal Clarity | 0.90 | 0.40 | 0.36 |
| Constraint Clarity | 0.75 | 0.30 | 0.225 |
| Success Criteria | 0.80 | 0.30 | 0.24 |
| **Total Clarity** | | | **0.825** |
| **Ambiguity** | | | **17.5%** |

## Goal
여러 앱과 웹사이트에서 어떤 OAuth 제공자(네이버, 애플, 카카오, 구글 등)로 로그인했는지 수동으로 기록하고, 빠르게 검색/조회할 수 있는 모바일 앱. MVP는 OAuth 로그인 기록 관리에 집중하고, 비밀번호 관리자 기능은 v2에서 사용자 피드백을 보고 결정.

## Constraints
- **플랫폼:** 모바일 앱 (iOS + Android)
- **프레임워크:** React Native (Expo)
- **데이터 저장:** SQLite (expo-sqlite), 기기 내 로컬 저장
- **동기화:** MVP에서는 없음. iCloud/Google Drive 동기화는 v2에서 추가
- **보안:** 앱 잠금 (생체인증/PIN) 필수
- **범위:** OAuth 로그인 기록 관리 전용 (비밀번호 관리자 기능 제외)

## Non-Goals
- 비밀번호 관리자 기능 (v2 검토)
- 클라우드 동기화 (v2)
- 브라우저 확장을 통한 자동 감지 (v2+)
- 서버/백엔드 구축
- 다른 사용자와의 데이터 공유

## Acceptance Criteria
- [ ] 서비스 이름, OAuth 제공자, 로그인 계정(이메일), 메모를 입력하여 새 로그인 기록을 등록할 수 있다
- [ ] 등록된 전체 서비스 목록을 OAuth 제공자 배지와 함께 조회할 수 있다
- [ ] 서비스 이름 또는 OAuth 제공자로 검색/필터링할 수 있다
- [ ] 등록된 로그인 기록을 수정할 수 있다
- [ ] 등록된 로그인 기록을 삭제할 수 있다
- [ ] 앱 실행 시 생체인증(Face ID/지문) 또는 PIN으로 잠금 해제해야 한다
- [ ] 데이터가 SQLite에 로컬 저장되어 앱 재시작 후에도 유지된다

## Assumptions Exposed & Resolved
| Assumption | Challenge | Resolution |
|------------|-----------|------------|
| 비밀번호 관리자 기능도 필요 | 이미 1Password, iOS 키체인 등 성숙한 도구가 있음. 니치에 집중하는 게 차별화 | MVP는 OAuth 전용, v2에서 피드백 보고 결정 |
| 처음부터 클라우드 동기화 필요 | 동기화는 복잡도를 크게 높임 | MVP는 로컬 저장, v2에서 iCloud/Google Drive 추가 |
| 자동 감지 기능이 핵심 | 브라우저 확장 등 복잡한 기술 필요 | MVP는 수동 입력, 자동 감지는 향후 고급 기능 |

## Technical Context
- **프레임워크:** React Native with Expo (expo-sqlite for DB)
- **UI:** 메인 화면은 전체 서비스 목록 + 검색바 + 등록 버튼
- **데이터 모델:** User → LoginRecord → (Service + OAuthProvider) 관계
- **보안:** expo-local-authentication (생체인증) + PIN fallback

## Ontology (Key Entities)

| Entity | Type | Fields | Relationships |
|--------|------|--------|---------------|
| User | core domain | 이름, 이메일 | Login Record를 여러 개 가짐 |
| Service | core domain | 이름, URL, 카테고리 | Login Record와 연결 |
| OAuth Provider | core domain | 이름(네이버/애플/카카오/구글 등) | Login Record와 연결 |
| Login Record | core domain | 서비스, OAuth제공자, 계정(이메일), 메모, 등록일 | User-Service-Provider를 연결 |

## Ontology Convergence

| Round | Entity Count | New | Changed | Stable | Stability Ratio |
|-------|-------------|-----|---------|--------|----------------|
| 1 | 4 | 4 | - | - | N/A |
| 2 | 4 | 0 | 0 | 4 | 100% |
| 3 | 5 | 1 | 0 | 4 | 80% |
| 4 | 5 | 0 | 0 | 5 | 100% |
| 5 | 4 | 0 | 0 | 4 | 100% (1 removed: Password Entry) |
| 6 | 4 | 0 | 0 | 4 | 100% |
| 7 | 4 | 0 | 0 | 4 | 100% |
| 8 | 4 | 0 | 0 | 4 | 100% |

## Interview Transcript
<details>
<summary>Full Q&A (8 rounds)</summary>

### Round 1
**Q:** 이 앱의 핵심 기능은 '내가 어떤 사이트에서 어떤 OAuth로 로그인했는지 기록하고 조회하는 것'인가요? 아니면 그 이상의 기능(비밀번호 관리, 자동 로그인, 연동된 계정 해제 등)도 포함하나요?
**A:** 일단 수동 기록이지만 고급 기능으로 자동 감지나 이런걸 할수도 있나? 하면 좋지 당연히
**Ambiguity:** 74% (Goal: 0.50, Constraints: 0.10, Criteria: 0.10)

### Round 2
**Q:** 이 앱을 어떤 플랫폼으로 만들고 싶으세요?
**A:** 모바일 앱 (iOS/Android)
**Ambiguity:** 64.5% (Goal: 0.55, Constraints: 0.35, Criteria: 0.10)

### Round 3
**Q:** 이 앱이 완성됐을 때, '이게 내가 원하던 거야!'라고 느끼려면 가장 중요한 것은 뭔가요?
**A:** 빠른 검색/조회, 직관적인 등록. 구글 등 로그인 외에도 기본 암호관리자 기능도 필요할까? 이건 고민.
**Ambiguity:** 52% (Goal: 0.60, Constraints: 0.35, Criteria: 0.45)

### Round 4 [Contrarian Mode]
**Q:** 비밀번호 관리자 기능을 고민하신다고 하셨는데, 이미 1Password, 삼성 Pass, iOS 키체인 같은 매우 성숙한 비밀번호 관리자가 있습니다. 오히려 비밀번호 관리를 빼고 'OAuth 로그인 전용 관리'라는 니치에 집중하는 게 이 앱만의 차별화가 될 수 있지 않을까요?
**A:** MVP는 OAuth만, 나중에 확장
**Ambiguity:** 46% (Goal: 0.60, Constraints: 0.55, Criteria: 0.45)

### Round 5
**Q:** 앱을 열었을 때 가장 먼저 보이는 메인 화면은 어떤 모습이어야 할까요?
**A:** 전체 서비스 목록 (서비스명 + OAuth 배지 형태)
**Ambiguity:** 40% (Goal: 0.75, Constraints: 0.55, Criteria: 0.45)

### Round 6 [Simplifier Mode]
**Q:** MVP를 최대한 간단하게 만들려면: React Native로 iOS/Android 동시 대응하고, 데이터는 기기 내 로컬 저장으로 시작하고 iCloud/Google Drive 동기화는 v2로 미루는 것도 방법입니다. 처음부터 동기화까지 꼭 있어야 하나요?
**A:** 로컬 저장. 기술스택은 제안해달라.
**Ambiguity:** 35% (Goal: 0.80, Constraints: 0.55, Criteria: 0.55)

### Round 7
**Q:** 기술 스택 제안: React Native (Expo) + SQLite. 확인해주세요.
**A:** (수락)
**Ambiguity:** 28.5% (Goal: 0.85, Constraints: 0.70, Criteria: 0.55)

### Round 8
**Q:** MVP에 반드시 포함되어야 할 기능을 모두 골라주세요.
**A:** 서비스+OAuth 등록, 목록 조회 + 검색, 수정 + 삭제, 앱 잠금 (생체인증/PIN) — 전부 선택
**Ambiguity:** 17.5% (Goal: 0.90, Constraints: 0.75, Criteria: 0.80)

</details>
