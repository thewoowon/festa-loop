// 한국관광공사 API 응답을 내부 타입으로 정규화한 인터페이스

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
  address: string;
  tags: string[];
  distance?: string;
  category: string;
}

export interface CentralTouristSpot {
  rank: number;
  name: string;
  address: string;
  category: string;
  connectionCount: number;
}

// 한국관광공사 API 원본 응답 형태
export interface KTORegionalDemandRaw {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: {
        item: Array<{
          areaCd: string;
          areaName: string;
          year: string;
          month: string;
          tourDemandIndex: string;
          tourServiceDemand: string;
          culturalResourceDemand: string;
        }>;
      };
      totalCount: number;
    };
  };
}

export interface KTODemandIntensityRaw {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: {
        item: Array<{
          areaCd: string;
          areaName: string;
          year: string;
          month: string;
          tourStayIntensity: string;
          tourConsumptionIntensity: string;
          demandIntensityIndex: string;
        }>;
      };
    };
  };
}

export interface KTODiversityRaw {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: {
        item: Array<{
          areaCd: string;
          areaName: string;
          year: string;
          month: string;
          touristDiversityIndex: string;
          consumptionDiversityIndex: string;
          internationalDiversityIndex: string;
        }>;
      };
    };
  };
}

export interface KTOConcentrationRaw {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: {
        item: Array<{
          areaCd: string;
          areaName: string;
          spotCd: string;
          spotName: string;
          forecastDate: string;
          concentrationRate: string;
          visitorTrend: string;
        }>;
      };
    };
  };
}

export interface KTORelatedDestinationRaw {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: {
        item: Array<{
          contentid: string;
          title: string;
          addr1: string;
          addr2: string;
          contenttypeid: string;
          firstimage: string;
          mapx: string;
          mapy: string;
          rank: string;
        }>;
      };
    };
  };
}
