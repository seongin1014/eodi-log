# OAuth Login Manager — Implementation Plan (v2, Revised)

## Source Spec
`.omc/specs/deep-interview-oauth-login-manager.md`

## Requirements Summary
OAuth 로그인 기록을 관리하는 모바일 앱(iOS/Android). 사용자가 어떤 서비스에서 어떤 OAuth 제공자(네이버, 애플, 카카오, 구글 등)로 로그인했는지 수동 등록하고, 빠르게 검색/조회할 수 있다. 앱 잠금(생체인증/PIN)으로 민감 정보를 보호한다.

## Design Decisions

### DD1: 단일 사용자 전제 — User 테이블 불필요
스펙 Ontology에 User 엔티티가 있으나, 이 앱은 기기 단위 단일 사용자 앱이므로 User 테이블을 생략한다. v2에서 클라우드 동기화 시 사용자 식별이 필요하면 그때 추가한다.

### DD2: 사용자 정의 OAuth 제공자는 v2 범위
MVP에서는 기본 제공자(네이버/카카오/구글/애플/페이스북/GitHub) 목록만 제공. 사용자 정의 제공자 추가는 v2에서 검토한다.

### DD3: 데이터 암호화 전략 — OS 레벨 보호에 의존 (MVP)
iOS는 Data Protection(Complete Protection 클래스), Android는 File-Based Encryption(FBE)으로 앱 샌드박스 내 SQLite 파일이 기본 보호된다. MVP에서는 이에 의존하되, v2에서 SQLCipher 적용을 검토한다. 이는 **명시적 설계 결정**이다 — "고려"가 아님.

### DD4: 서비스 목록 기본 정렬 — 등록일 역순 (최신 먼저)

## RALPLAN-DR Summary

### Principles
1. **MVP 집중**: OAuth 로그인 기록 관리만. 비밀번호 관리, 클라우드 동기화는 v2
2. **단순한 데이터 모델**: LoginRecord 단일 테이블로 서비스+OAuth제공자+계정 매핑
3. **로컬 우선**: 서버 없이 SQLite 로컬 저장. 오프라인에서도 완전 동작
4. **보안 기본 내장**: 앱 잠금(생체인증/PIN) 필수, 백그라운드 복귀 시 재잠금, PIN은 SecureStore에만 저장, OS 레벨 데이터 보호 활용
5. **빠른 접근성**: 검색/필터가 메인 화면에서 즉시 가능
6. **v2 확장 대비 추상화**: Repository Pattern으로 DB 접근을 추상화하여 v2 전환 비용 최소화

### Decision Drivers
1. **개발 속도**: 1인 개발, Expo managed workflow로 빠른 프로토타이핑
2. **크로스 플랫폼**: iOS + Android 동시 지원, 코드 공유 극대화
3. **확장성**: Repository Pattern으로 v2에서 DB 교체(WatermelonDB 등) 또는 클라우드 동기화 추가 가능한 구조

### Viable Options

**Option A: Expo Router + expo-sqlite + Zustand + Repository Pattern (Recommended)**
- Expo Router로 파일 기반 라우팅 (Expo 최신 권장 방식)
- expo-sqlite로 로컬 DB, IRecordRepository 인터페이스로 추상화
- Zustand로 경량 상태 관리 (DB가 single source of truth, store는 캐시)
- expo-local-authentication + expo-secure-store로 보안
- Pros: Expo 생태계 완전 활용, 빠른 개발, 간단한 구조, v2 DB 교체 용이
- Cons: Expo managed workflow 제약 (네이티브 모듈 제한)

**Option B: React Navigation + WatermelonDB + Context API**
- React Navigation으로 전통적 네비게이션
- WatermelonDB로 고성능 로컬 DB (v2 동기화 대비)
- Context API로 상태 관리
- Pros: WatermelonDB는 동기화 기능 내장, 대용량 데이터에 강함
- Cons: WatermelonDB 학습 곡선, Config Plugin 설정 필요

**Option B 기각 사유**: MVP 규모(수백 건)에서 WatermelonDB의 성능 이점 불필요. WatermelonDB의 기본 CRUD는 expo-sqlite와 유사하게 단순하나, Expo managed workflow를 유지하려면 Config Plugin 설정이 필요하고 이는 개발 속도 driver와 충돌한다. v2 동기화 내장 기능은 매력적이지만, Repository Pattern으로 추상화하면 v2에서 WatermelonDB로의 전환도 가능하므로 지금 선택할 필요가 없다. **트레이드오프**: 지금 2-3일의 개발 속도를 택하고, v2에서 DB 구현체만 교체하는 비용(Repository Pattern 덕분에 제한적)을 수용한다.

## Acceptance Criteria
- [ ] AC1: 서비스 이름, OAuth 제공자(드롭다운 선택), 서비스 URL(선택), 로그인 계정(이메일, 선택), 메모(선택)를 입력하여 새 로그인 기록을 등록할 수 있다
- [ ] AC2: 등록된 전체 서비스 목록을 OAuth 제공자별 컬러 배지와 함께 등록일 역순으로 조회할 수 있다
- [ ] AC3: 서비스 이름(텍스트 검색) 또는 OAuth 제공자(필터 칩)로 검색/필터링할 수 있다
- [ ] AC4: 등록된 로그인 기록의 모든 필드를 수정할 수 있다
- [ ] AC5: 등록된 로그인 기록을 삭제 확인(Alert) 후 삭제할 수 있다
- [ ] AC6: 앱 실행 시 생체인증(Face ID/지문) 또는 PIN(4자리)으로 잠금 해제해야 한다
- [ ] AC7: 앱이 백그라운드에서 포그라운드로 복귀 시 재인증이 요구된다
- [ ] AC8: 데이터가 SQLite에 로컬 저장되어 앱 재시작 후에도 유지된다
- [ ] AC9: 기록이 없을 때 빈 상태(Empty State) 안내 화면이 표시된다

## Implementation Steps

### Step 1: 프로젝트 초기화
- `npx create-expo-app@latest login-manager --template blank-typescript` (Expo SDK 52)
- 필수 패키지 설치: `expo-sqlite`, `expo-router`, `expo-local-authentication`, `zustand`, `expo-secure-store`
- TypeScript 설정, 프로젝트 구조 생성

**디렉토리 구조:**
```
app/
  _layout.tsx          # Root layout (인증 게이트 + 백그라운드 감지)
  (tabs)/
    _layout.tsx        # Tab navigator
    index.tsx          # 메인 목록 화면
  add.tsx              # 등록 화면 (모달)
  record/
    [id].tsx           # 상세/수정 화면
src/
  db/
    schema.ts          # SQLite 스키마 정의
    database.ts        # DB 초기화 및 마이그레이션 (PRAGMA user_version)
    repository.ts      # IRecordRepository 인터페이스
    sqliteRepository.ts # SQLite 구현체
  stores/
    authStore.ts       # 인증 상태 (isAuthenticated만, PIN은 SecureStore)
    recordStore.ts     # 로그인 기록 상태 (DB가 source of truth)
  components/
    RecordCard.tsx     # 서비스 카드 컴포넌트
    OAuthBadge.tsx     # OAuth 제공자 배지
    SearchBar.tsx      # 검색바
    FilterChips.tsx    # OAuth 필터 칩
    PinInput.tsx       # PIN 입력 UI
    EmptyState.tsx     # 빈 목록 안내 화면
    ScreenCover.tsx    # 백그라운드 시 화면 가림
  constants/
    providers.ts       # OAuth 제공자 목록 (enum), 색상
  types/
    index.ts           # TypeScript 타입 정의
```

### Step 2: 데이터베이스 레이어

**스키마** (`src/db/schema.ts`):
```sql
CREATE TABLE IF NOT EXISTS login_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_name TEXT NOT NULL,
  service_url TEXT,
  oauth_provider TEXT NOT NULL,
  account_email TEXT,
  memo TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_records_provider ON login_records(oauth_provider);
CREATE INDEX IF NOT EXISTS idx_records_service ON login_records(service_name);
```

**마이그레이션** (`src/db/database.ts`):
- `PRAGMA user_version`으로 스키마 버전 관리
- 버전 0→1: 초기 테이블 생성
- 앱 시작 시 현재 버전 조회 → 목표 버전까지 순차 마이그레이션 실행
- 각 마이그레이션은 트랜잭션 내에서 실행

**Repository 인터페이스** (`src/db/repository.ts`):
```typescript
export interface IRecordRepository {
  getAll(): Promise<LoginRecord[]>;
  getById(id: number): Promise<LoginRecord | null>;
  create(record: CreateLoginRecord): Promise<LoginRecord>;
  update(id: number, record: UpdateLoginRecord): Promise<LoginRecord>;
  delete(id: number): Promise<void>;
  search(query: string, provider?: OAuthProvider): Promise<LoginRecord[]>;
}
```

**SQLite 구현체** (`src/db/sqliteRepository.ts`):
- `IRecordRepository`를 구현
- create/update 시 `oauth_provider` 값을 `providers.ts`의 유효한 제공자 목록과 대조 검증
- v2에서 WatermelonDB 등으로 교체 시 이 파일만 새 구현체로 대체

### Step 3: OAuth 제공자 상수

**`src/constants/providers.ts`:**
```typescript
export const OAUTH_PROVIDERS = {
  naver: { name: '네이버', color: '#03C75A', icon: 'naver' },
  kakao: { name: '카카오', color: '#FEE500', icon: 'kakao' },
  google: { name: '구글', color: '#4285F4', icon: 'google' },
  apple: { name: '애플', color: '#000000', icon: 'apple' },
  facebook: { name: '페이스북', color: '#1877F2', icon: 'facebook' },
  github: { name: 'GitHub', color: '#6E40C9', icon: 'github' },
} as const;

export type OAuthProvider = keyof typeof OAUTH_PROVIDERS;
```
- OAuth 제공자는 TypeScript enum(union type)으로 관리
- UI에서 드롭다운 선택만 허용, 자유 텍스트 입력 차단
- DB CRUD에서 `OAuthProvider` 타입 검증

### Step 4: 상태 관리

**`src/stores/authStore.ts`** (Zustand):
- `isAuthenticated: boolean` — 앱 잠금 상태만 관리
- `isPinSet: boolean` — PIN 설정 여부 (SecureStore에서 존재 확인)
- `authenticate()`: expo-local-authentication으로 생체인증 시도 → 실패 시 PIN 화면 표시
- `verifyPin(input: string)`: SecureStore에서 PIN 읽기 → 비교 → 즉시 폐기 → 결과 반환
- `setPin(pin: string)`: SecureStore에 PIN 저장
- `lock()`: `isAuthenticated = false` 설정 (백그라운드 복귀 시 호출)
- **PIN은 Zustand state에 절대 저장하지 않는다.** SecureStore에서만 읽고/쓰고, 메모리에서 즉시 폐기.

**`src/stores/recordStore.ts`** (Zustand):
- `records: LoginRecord[]` — DB에서 로드한 캐시
- `searchQuery: string`
- `selectedProvider: OAuthProvider | null`
- `loadRecords()`: Repository.getAll() 호출 → records 갱신 (DB가 single source of truth)
- `addRecord(data)`: Repository.create() → loadRecords() 재호출
- `updateRecord(id, data)`: Repository.update() → loadRecords() 재호출
- `deleteRecord(id)`: Repository.delete() → loadRecords() 재호출
- 필터링은 컴포넌트 레벨에서 `useMemo`로 `records` + `searchQuery` + `selectedProvider` 조합

### Step 5: 인증 게이트 (앱 잠금)

**`app/_layout.tsx`:**
- 앱 진입 시 `authStore.isAuthenticated` 확인
  - `false` → LockScreen 렌더링
  - `true` → 메인 화면 (tabs) 렌더링
- **백그라운드 복귀 재인증**: `AppState.addEventListener('change')` 등록
  - `active → background/inactive`: `authStore.lock()` 호출
  - 동시에 `ScreenCover` 컴포넌트 표시 (앱 스위처에서 민감 정보 스크린샷 방지)
- **최초 실행**: `authStore.isPinSet === false` → PIN 설정 화면
- **LockScreen**: 생체인증 자동 시도 → 실패/미지원 시 PIN 입력 UI

**PIN 변경 플로우**: 설정 화면 (v1에서는 메인 화면 헤더의 설정 아이콘)에서 기존 PIN 확인 후 새 PIN 설정 가능.

### Step 6: 메인 목록 화면

**`app/(tabs)/index.tsx`:**
- 상단: SearchBar (텍스트 검색, 서비스 이름 매칭)
- SearchBar 아래: FilterChips (전체/네이버/카카오/구글/애플/...) — 탭하여 필터 토글
- 본문: FlatList로 RecordCard 목록 (등록일 역순 정렬)
- 기록이 없을 때: EmptyState 컴포넌트 ("아직 등록된 로그인이 없습니다. + 버튼을 눌러 첫 기록을 추가하세요")
- FAB(Floating Action Button): "+ 새로 등록" → `router.push('/add')` (모달)
- 헤더 우측: 설정 아이콘 (PIN 변경)

**`src/components/RecordCard.tsx`:**
- 서비스 이름 (큰 텍스트)
- OAuthBadge (제공자별 컬러 배지)
- 계정 이메일 (작은 텍스트, 있으면 표시)
- 탭 → `router.push('/record/[id]')` 상세/수정 화면

### Step 7: 등록/수정 화면

**`app/add.tsx`** (모달 프레젠테이션):
- `presentation: 'modal'` 옵션으로 하단에서 올라오는 모달
- 서비스 이름 (TextInput, 필수)
- 서비스 URL (TextInput, 선택, placeholder: "https://example.com")
- OAuth 제공자 (드롭다운/선택 칩 UI, 필수 — `OAUTH_PROVIDERS` 목록에서 선택)
- 로그인 계정/이메일 (TextInput, 선택)
- 메모 (TextInput multiline, 선택)
- 저장 버튼 → `recordStore.addRecord()` → 닫기

**`app/record/[id].tsx`** (상세/수정):
- 기존 데이터 로드 (recordStore 또는 Repository에서)
- 모든 필드 수정 가능
- 저장 버튼 → `recordStore.updateRecord()`
- 삭제 버튼 → Alert.alert("정말 삭제하시겠습니까?") → 확인 시 `recordStore.deleteRecord()` → 뒤로가기

### Step 8: 테스트 및 검증

**자동화 테스트:**
- Jest 단위 테스트:
  - `sqliteRepository.ts`: CRUD 함수 (create → getAll로 확인, update → getById로 확인, delete → 목록에서 제거 확인)
  - `authStore.ts`: lock/authenticate 상태 전이
  - `providers.ts`: 유효한 provider 키 검증
  - provider 검증 로직: 유효하지 않은 provider 입력 시 에러

**수동 테스트 체크리스트:**
- [ ] Expo Go에서 iOS/Android 앱 실행 확인
- [ ] 최초 실행 → PIN 설정 화면 표시
- [ ] PIN 설정 후 → 생체인증/PIN 잠금 화면
- [ ] 앱 백그라운드 → 포그라운드 복귀 → 재인증 요구
- [ ] 앱 스위처에서 화면 가림(ScreenCover) 확인
- [ ] 빈 목록 → EmptyState 안내 표시
- [ ] 로그인 기록 등록 (모든 필드) → 목록에 표시
- [ ] 검색바에 서비스명 입력 → 필터링
- [ ] OAuth 필터 칩 선택 → 해당 제공자만 표시
- [ ] 기록 탭 → 수정 화면 → 수정 저장 확인
- [ ] 기록 삭제 → 확인 다이얼로그 → 삭제 후 목록 갱신
- [ ] 앱 완전 종료 후 재실행 → 데이터 유지
- [ ] PIN 변경 플로우 확인

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| expo-sqlite API 변경 | 중 | Expo SDK 52 기준 개발. Repository Pattern으로 DB 구현체 분리, 교체 용이 |
| 생체인증 미지원 기기 | 중 | PIN fallback 필수 구현. `expo-local-authentication.hasHardwareAsync()` 체크 후 분기 |
| 데이터 손실 (기기 분실) | 고 | MVP 한계로 Non-Goals에 명시. v2에서 클라우드 백업 추가. 앱 내 안내 문구 표시 |
| 탈옥/루팅 기기에서 SQLite 파일 접근 | 중 | MVP: iOS Data Protection + Android FBE에 의존 (DD3 참조). v2: SQLCipher 적용 |
| provider 데이터 불일치 | 저 | TypeScript enum + 드롭다운 선택 전용 UI + Repository 레벨 검증으로 3중 방어 |
| v2 DB 교체 비용 | 중 | IRecordRepository 인터페이스로 추상화. 구현체만 교체하면 store/UI 변경 불필요 |

## Verification Steps
1. `npx expo start` → Expo Go에서 앱 실행 확인
2. 최초 실행 → PIN 설정 화면 표시 확인
3. 앱 재실행 → 생체인증/PIN 잠금 화면 표시 확인
4. 앱 백그라운드 전환 → 포그라운드 복귀 → 재인증 요구 확인
5. 앱 스위처 → 화면 가림(ScreenCover) 표시 확인
6. 빈 목록 → EmptyState 표시 확인
7. 로그인 기록 등록 (서비스명+URL+OAuth+이메일+메모) → 목록에 표시 확인
8. 검색바에 서비스명 입력 → 필터링 확인
9. OAuth 필터 칩 선택 → 해당 제공자만 표시 확인
10. 기록 탭 → 수정 화면 → 수정 저장 확인
11. 기록 삭제 → 확인 다이얼로그 → 삭제 후 목록 갱신 확인
12. 앱 완전 종료 후 재실행 → 데이터 유지 확인
13. `npm test` → Jest 단위 테스트 전체 통과 확인

## Non-Goals (명시적)
- 비밀번호 관리자 기능 (v2 검토)
- 클라우드 동기화 (v2)
- 브라우저 확장을 통한 자동 감지 (v2+)
- 서버/백엔드 구축
- 다른 사용자와의 데이터 공유
- 데이터 내보내기/가져오기 (v2)
- 사용자 정의 OAuth 제공자 추가 (v2)
- SQLCipher 암호화 (v2, DD3 참조)

## Revision Changelog
- v2: Architect/Critic 피드백 반영
  - [Critical] PIN을 Zustand에서 제거, SecureStore에서만 읽기/쓰기/즉시 폐기
  - [Critical] 앱 백그라운드→포그라운드 복귀 시 재인증 로직 추가 (AppState 리스너)
  - [Critical] 데이터 암호화 전략을 명시적 설계 결정으로 문서화 (DD3)
  - [Major] add.tsx를 (tabs)/ 밖으로 이동, 모달 프레젠테이션으로 변경
  - [Major] Repository Pattern 추가 (IRecordRepository 인터페이스 + SQLite 구현체)
  - [Major] oauth_provider를 TypeScript enum + 드롭다운 선택 전용 + Repository 검증으로 3중 방어
  - [Major] service_url을 등록 UI에 추가 (스펙 Ontology 정합)
  - [Major] DB 마이그레이션 전략 명시 (PRAGMA user_version)
  - [Minor] EmptyState, ScreenCover 컴포넌트 추가
  - [Minor] PIN 변경 플로우 추가
  - [Minor] 서비스 목록 기본 정렬 명시 (등록일 역순)
  - [Minor] Design Decisions 섹션 추가 (DD1-DD4)
  - [Minor] Verification Steps 확장 (백그라운드 재인증, EmptyState, 자동 테스트)
