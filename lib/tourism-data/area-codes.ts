// 한국관광공사 API 지역 코드 매핑
// 광역시도 코드 (areaCd 1자리) + 기초지자체 매핑

export const AREA_CODE: Record<string, string> = {
  "서울특별시": "1",
  "인천광역시": "2",
  "대전광역시": "3",
  "대구광역시": "4",
  "광주광역시": "5",
  "부산광역시": "6",
  "울산광역시": "7",
  "세종특별자치시": "8",
  "경기도": "31",
  "강원도": "32",
  "충청북도": "33",
  "충청남도": "34",
  "경상북도": "35",
  "경상남도": "36",
  "전라북도": "37",
  "전라남도": "38",
  "제주특별자치도": "39",
};

// 기초지자체 → 광역시도 매핑 (시뮬레이션 엔진에서 활용)
export const MUNICIPALITY_TO_REGION: Record<string, string> = {
  "김천시": "경상북도",
  "전주시": "전라북도",
  "강릉시": "강원도",
  "경주시": "경상북도",
  "안동시": "경상북도",
  "춘천시": "강원도",
  "원주시": "강원도",
  "속초시": "강원도",
  "수원시": "경기도",
  "고양시": "경기도",
  "성남시": "경기도",
  "용인시": "경기도",
  "부천시": "경기도",
  "남양주시": "경기도",
  "화성시": "경기도",
  "청주시": "충청북도",
  "천안시": "충청남도",
  "공주시": "충청남도",
  "부여군": "충청남도",
  "여수시": "전라남도",
  "순천시": "전라남도",
  "목포시": "전라남도",
  "진주시": "경상남도",
  "통영시": "경상남도",
  "거제시": "경상남도",
};

export function getAreaCode(region: string): string | null {
  return AREA_CODE[region] ?? null;
}

export function getRegionFromMunicipality(municipality: string): string | null {
  return MUNICIPALITY_TO_REGION[municipality] ?? null;
}

export function getMonthSeason(month: number): "spring" | "summer" | "fall" | "winter" {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "fall";
  return "winter";
}
