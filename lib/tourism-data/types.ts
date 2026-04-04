// 한국관광공사 API 응답 원본 타입 (실제 스펙 기반)

// 공통 응답 래퍼
interface KTOResponse<T> {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      numOfRows: number;
      pageNo: number;
      totalCount: number;
      items: { item: T[] };
    };
  };
}

// ─── 1. 지역별 관광 자원 수요 ────────────────────────────────────────────────
export interface KTOSvcDemItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  tarSvcDemIxCd: string;
  tarSvcDemIxNm: string;
  tarSvcDemIxVal: string;
}
export type KTOSvcDemRaw = KTOResponse<KTOSvcDemItem>;

export interface KTOCulResDemItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  culResDemIxCd: string;
  culResDemIxNm: string;
  culResDemIxVal: string;
}
export type KTOCulResDemRaw = KTOResponse<KTOCulResDemItem>;

// ─── 2. 지역별 관광 수요 강도 ────────────────────────────────────────────────
export interface KTOSjrnDsItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  tarSjrnDsIxCd: string;
  tarSjrnDsIxNm: string;
  tarSjrnDsIxVal: string;
}
export type KTOSjrnDsRaw = KTOResponse<KTOSjrnDsItem>;

export interface KTOExpDsItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  tarExpDsIxCd: string;
  tarExpDsIxNm: string;
  tarExpDsIxVal: string;
}
export type KTOExpDsRaw = KTOResponse<KTOExpDsItem>;

// ─── 3. 지역별 관광 다양성 ───────────────────────────────────────────────────
export interface KTOTouDivItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  touDivIxCd: string;
  touDivIxNm: string;
  touDivIxVal: string;
}
export type KTOTouDivRaw = KTOResponse<KTOTouDivItem>;

// ─── 4. 관광지 집중률 방문자 추이 예측 ──────────────────────────────────────
export interface KTOCnctrRateItem {
  baseYmd: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  tAtsNm: string;
  cnctrRate: string;
}
export type KTOCnctrRateRaw = KTOResponse<KTOCnctrRateItem>;

// ─── 5. 관광지별 연관 관광지 ─────────────────────────────────────────────────
export interface KTORlteItem {
  baseYm: string;
  areaCd: string;
  areaNm: string;
  signguCd: string;
  signguNm: string;
  tAtsCd: string;
  tAtsNm: string;
  rlteTatsCd: string;
  rlteTatsNm: string;
  rlteRegnCd: string;
  rlteRegnNm: string;
  rlteSignguCd: string;
  rlteSignguNm: string;
  rlteCtgryLclsNm: string;
  rlteCtgryMclsNm: string;
  rlteCtgrySclsNm: string;
  rlteRank: string;
}
export type KTORlteRaw = KTOResponse<KTORlteItem>;

// ─── 6. 관광 빅데이터 방문자수 (기초 지자체) ─────────────────────────────────
export interface KTOVisitorItem {
  baseYmd: string;
  signguCode: string;
  signguNm: string;
  daywkDivCd: string;
  daywkDivNm: string;
  touDivCd: string;
  touDivNm: string;
  touNum: string;
}
export type KTOVisitorRaw = KTOResponse<KTOVisitorItem>;

// ─── 내부 정규화 타입 ─────────────────────────────────────────────────────────
export interface RegionalDemandSignal {
  municipality: string;
  season: "spring" | "summer" | "fall" | "winter";
  baseDemandIndex: number;        // 0-10
  demandIntensity: number;        // 0-1
  diversityIndex: number;         // 0-1
  concentrationPrediction: number; // 0-1
  source: "api" | "mock";
  fetchedAt?: string;
}

export interface RelatedDestination {
  id: string;
  name: string;
  regionName: string;
  category: string;
  rank: number;
}
