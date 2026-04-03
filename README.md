# FESTA Loop

**데이터로 결정하는 지자체 축제 기획 플랫폼**

매년 반복되는 축제 기획, 매번 감(感)으로 시작하고 있지 않으신가요?  
FESTA Loop는 한국관광공사 공공 관광 데이터를 기획 의사결정에 직접 연결합니다.

> 🔗 **라이브 데모**: [festa-loop.vercel.app](https://festa-loop.vercel.app)

---

## 왜 만들었냐면요

- 전국 기초지자체 연간 축제 **1,000개+**, 하지만 방문객 예측은 여전히 담당자의 경험에 의존
- 담당자가 바뀌면 **노하우도 같이 사라짐**
- 기획 회의는 많은데, 비교할 수 있는 **버전 관리가 없음**

FESTA Loop는 이 세 가지를 동시에 해결합니다.

---

## 뭘 할 수 있냐면요

### 관광 데이터 기반 자동 세팅
시군구 + 날짜만 입력하면 관광공사 API가 기획 가정 초기값을 자동으로 채워줘요.  
더 이상 빈 칸 앞에서 막막해하지 않아도 됩니다.

### 수요 시뮬레이션
기획 가정을 입력하면 즉시 산출됩니다.
- 예상 방문객 범위 (최소 / 기준 / 최대)
- 3가지 시나리오 (보수적 · 기준 · 공격적)
- 집중 위험도 · 운영 위험도
- 인력 · 재고 · 오버플로우 전략 권고

### ML 방문객 수 예측
규칙 기반 시뮬레이션과 **독립적으로** 작동하는 회귀 모델이 예측값을 교차 검증해요.  
두 예측값의 괴리가 클수록 재검토 신호입니다.

### AI 기획 검토
Claude AI가 시뮬레이션 결과를 분석해서 요약 · 우려사항 · 개선 제안을 자동 생성합니다.

### 반복안(Iteration) 버전 관리
기획안을 버전별로 저장하고, v1 vs v2를 나란히 비교할 수 있어요.  
변경된 항목은 자동으로 하이라이트됩니다.

### 팀 협업 & 아카이브
검토 의견 작성 → 최종 확정 → 아카이브까지 하나의 워크플로우로 이어집니다.  
축제 종료 후 실제 방문자 수를 입력하면, 그 데이터가 ML 모델 학습에 쌓입니다.

> 사용할수록 예측이 정밀해지는 구조예요.  
> 학습 데이터 10건 미만: 신뢰구간 ±18% → 10건 이상: ±10% 자동 축소

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | Next.js 16, React 19, Tailwind CSS v4, shadcn/ui |
| Backend | Next.js Server Actions, Prisma 7, SQLite (libsql) |
| 데이터 | 한국관광공사 TourAPI (공공데이터포털) |
| ML | `ml-regression` — MultivariateLinearRegression |
| AI | Claude API (claude-haiku-4-5) |
| 차트 | Recharts |
| 배포 | Vercel |

---

## 로컬 실행

```bash
# 패키지 설치
yarn install

# 환경변수 설정
cp .env.local.example .env.local
# ANTHROPIC_API_KEY, KTO_API_KEY 입력

# DB 마이그레이션 + 시드 데이터
yarn prisma migrate deploy
yarn prisma db seed

# 개발 서버 실행
yarn dev
```

`http://localhost:3000` 으로 접속하면 됩니다.

---

## 환경변수

| 변수 | 필수 | 설명 |
|------|------|------|
| `ANTHROPIC_API_KEY` | 권장 | Claude AI 검토 기능. 없으면 기본 검토로 fallback |
| `KTO_API_KEY` | 권장 | 한국관광공사 TourAPI. 없으면 내부 mock 데이터로 fallback |
| `NEXT_PUBLIC_SITE_URL` | 배포 시 | OG 메타태그 base URL |

두 API 키 모두 없어도 mock 데이터로 동작합니다.

---

## 만든 사람

**팀 펠로(FELO)** · 대표 우원  
2026 한국관광공사 관광데이터 활용 공모전 출품작
