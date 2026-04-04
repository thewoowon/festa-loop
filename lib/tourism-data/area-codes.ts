// 한국관광공사 API 지역 코드 매핑 (관광지_시군구_코드정도.md 기준)

export const AREA_CODE: Record<string, string> = {
  "서울특별시": "11",
  "부산광역시": "26",
  "대구광역시": "27",
  "인천광역시": "28",
  "광주광역시": "29",
  "대전광역시": "30",
  "울산광역시": "31",
  "세종특별자치시": "36",
  "경기도": "41",
  "충청북도": "43",
  "충청남도": "44",
  "전라남도": "46",
  "경상북도": "47",
  "경상남도": "48",
  "제주특별자치도": "50",
  "강원특별자치도": "51",
  "강원도": "51", // 별칭
  "전북특별자치도": "52",
  "전라북도": "52", // 별칭
};

// 시군구 코드 (municipality → { areaCd, signguCd })
export const MUNICIPALITY_CODE: Record<string, { areaCd: string; signguCd: string; region: string }> = {
  // 경기도
  "수원시": { areaCd: "41", signguCd: "41111", region: "경기도" },
  "성남시": { areaCd: "41", signguCd: "41131", region: "경기도" },
  "고양시": { areaCd: "41", signguCd: "41281", region: "경기도" },
  "부천시": { areaCd: "41", signguCd: "41192", region: "경기도" },
  "남양주시": { areaCd: "41", signguCd: "41360", region: "경기도" },
  "용인시": { areaCd: "41", signguCd: "41461", region: "경기도" },
  "화성시": { areaCd: "41", signguCd: "41590", region: "경기도" },
  // 충청북도
  "청주시": { areaCd: "43", signguCd: "43111", region: "충청북도" },
  "충주시": { areaCd: "43", signguCd: "43130", region: "충청북도" },
  "제천시": { areaCd: "43", signguCd: "43150", region: "충청북도" },
  // 충청남도
  "천안시": { areaCd: "44", signguCd: "44131", region: "충청남도" },
  "공주시": { areaCd: "44", signguCd: "44150", region: "충청남도" },
  "부여군": { areaCd: "44", signguCd: "44760", region: "충청남도" },
  "보령시": { areaCd: "44", signguCd: "44180", region: "충청남도" },
  "아산시": { areaCd: "44", signguCd: "44200", region: "충청남도" },
  // 전라남도
  "목포시": { areaCd: "46", signguCd: "46110", region: "전라남도" },
  "여수시": { areaCd: "46", signguCd: "46130", region: "전라남도" },
  "순천시": { areaCd: "46", signguCd: "46150", region: "전라남도" },
  "광양시": { areaCd: "46", signguCd: "46230", region: "전라남도" },
  // 경상북도
  "포항시": { areaCd: "47", signguCd: "47111", region: "경상북도" },
  "경주시": { areaCd: "47", signguCd: "47130", region: "경상북도" },
  "김천시": { areaCd: "47", signguCd: "47150", region: "경상북도" },
  "안동시": { areaCd: "47", signguCd: "47170", region: "경상북도" },
  "구미시": { areaCd: "47", signguCd: "47190", region: "경상북도" },
  "영주시": { areaCd: "47", signguCd: "47210", region: "경상북도" },
  "영천시": { areaCd: "47", signguCd: "47230", region: "경상북도" },
  "상주시": { areaCd: "47", signguCd: "47250", region: "경상북도" },
  // 경상남도
  "진주시": { areaCd: "48", signguCd: "48170", region: "경상남도" },
  "통영시": { areaCd: "48", signguCd: "48220", region: "경상남도" },
  "거제시": { areaCd: "48", signguCd: "48310", region: "경상남도" },
  "김해시": { areaCd: "48", signguCd: "48250", region: "경상남도" },
  // 강원특별자치도
  "춘천시": { areaCd: "51", signguCd: "51110", region: "강원특별자치도" },
  "원주시": { areaCd: "51", signguCd: "51130", region: "강원특별자치도" },
  "강릉시": { areaCd: "51", signguCd: "51150", region: "강원특별자치도" },
  "속초시": { areaCd: "51", signguCd: "51210", region: "강원특별자치도" },
  "동해시": { areaCd: "51", signguCd: "51170", region: "강원특별자치도" },
  "태백시": { areaCd: "51", signguCd: "51190", region: "강원특별자치도" },
  // 전북특별자치도
  "전주시": { areaCd: "52", signguCd: "52111", region: "전북특별자치도" },
  "군산시": { areaCd: "52", signguCd: "52130", region: "전북특별자치도" },
  "익산시": { areaCd: "52", signguCd: "52140", region: "전북특별자치도" },
  "정읍시": { areaCd: "52", signguCd: "52180", region: "전북특별자치도" },
  "남원시": { areaCd: "52", signguCd: "52190", region: "전북특별자치도" },
};

export function getAreaCode(region: string): string | null {
  return AREA_CODE[region] ?? null;
}

export function getMunicipalityCode(municipality: string): { areaCd: string; signguCd: string; region: string } | null {
  return MUNICIPALITY_CODE[municipality] ?? null;
}

export function getRegionFromMunicipality(municipality: string): string | null {
  return MUNICIPALITY_CODE[municipality]?.region ?? null;
}

export function getMonthSeason(month: number): "spring" | "summer" | "fall" | "winter" {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "fall";
  return "winter";
}
