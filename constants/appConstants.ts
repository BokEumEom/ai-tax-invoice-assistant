/**
 * 애플리케이션 상수 정의
 */

// 세금 관련 상수 (실제 세금 신고 일정에 맞게 조정 필요)
// export const TAX_CONSTANTS = {
//   FILING_DUE_DAY: 25, // 세금 신고 마감일 (매월 25일)
//   FILING_DUE_MONTH_OFFSET: 1, // 공급월 다음 달에 신고
//   DEFAULT_TAX_RATE: 0.1, // 기본 부가세율 10%
//   TAX_TOLERANCE: 10, // 세액 허용 오차 (10원) - 반올림 오차 고려
//   MAX_YEARS_BACK: 5, // 과거 최대 연도 제한
// } as const;

// 페이지 관련 상수
export const PAGES = {
  DASHBOARD: 'dashboard',
  INVOICES: 'invoices',
  REPORTS: 'reports',
  SETTINGS: 'settings',
  CHAT: 'chat',
} as const;

// 페이지 제목 상수
export const PAGE_TITLES = {
  [PAGES.DASHBOARD]: '대시보드',
  [PAGES.INVOICES]: '전체 계산서',
  [PAGES.REPORTS]: '월별 리포트',
  [PAGES.SETTINGS]: '설정',
  [PAGES.CHAT]: 'AI 비서와 대화',
  DEFAULT: 'AI 세금계산서 비서',
} as const;

// 파일 관련 상수
export const FILE_CONSTANTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/*', 'application/pdf'],
  SUPPORTED_FORMATS: ['PDF', 'PNG', 'JPG', 'JPEG'],
  BASE64_PREFIX: 'data:',
  BASE64_SEPARATOR: ',',
} as const;

// UI 관련 상수
export const UI_CONSTANTS = {
  ANIMATION_DURATION: 300, // ms
  TOAST_DURATION: 5000, // ms
  MODAL_MAX_WIDTH: 'max-w-2xl',
  SIDEBAR_WIDTH: 'w-64',
  HEADER_HEIGHT: 'h-16',
  STICKY_TOP: 'sticky top-0',
  Z_INDEX: {
    TOAST: 50,
    MODAL: 40,
    HEADER: 20,
  },
} as const;

// 세금 이벤트 타입 (실제 세금 이벤트 타입에 맞게 조정 필요)
// export const TAX_EVENT_TYPES = {
//   FILING: 'filing',
//   SETTLEMENT: 'settlement',
// } as const;

// 세금 이벤트 타입 라벨 (실제 세금 이벤트 타입에 맞게 조정 필요)
// export const TAX_EVENT_TYPE_LABELS = {
//   [TAX_EVENT_TYPES.FILING]: '신고 예정',
//   [TAX_EVENT_TYPES.SETTLEMENT]: '정산 기한',
// } as const;

// 알림 채널
export const NOTIFICATION_CHANNELS = {
  SLACK: 'Slack',
  TEAMS: 'Teams',
  EMAIL: 'Email',
  APP: 'App',
} as const;

// 기본 알림 타이밍 (실제 알림 설정에 맞게 조정 필요)
// export const DEFAULT_NOTIFICATION_TIMINGS = {
//   [NOTIFICATION_CHANNELS.SLACK]: '3일 전',
//   [NOTIFICATION_CHANNELS.TEAMS]: '1일 전',
//   [NOTIFICATION_CHANNELS.EMAIL]: '1주일 전',
//   [NOTIFICATION_CHANNELS.APP]: '마감일 당일',
// } as const;

// 검증 관련 상수
export const VALIDATION_CONSTANTS = {
  COMPANY_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
  },
  AMOUNT: {
    MIN: 1,
    MAX: 999999999, // 10억원 이하
  },
  DATE: {
    MAX_YEARS_BACK: 5,
  },
} as const;

// 에러 메시지 상수
export const ERROR_MESSAGES = {
  INVOICE: {
    NOT_FOUND: '오류: 삭제할 인보이스를 찾을 수 없습니다.',
    EXTRACTION_FAILED: '데이터 추출에 실패했습니다.',
    VALIDATION_ERROR: '검증 오류:',
  },
  NOTIFICATION: {
    WEBHOOK_REQUIRED: 'Teams 웹훅 URL을 먼저 입력해주세요.',
    SEND_FAILED: '테스트 알림 전송 중 오류가 발생했습니다.',
  },
  GENERAL: {
    UNEXPECTED_ERROR: '예상치 못한 오류가 발생했습니다.',
    RETRY_MESSAGE: '애플리케이션에서 오류가 발생했습니다. 다시 시도하거나 페이지를 새로고침해 주세요.',
  },
} as const;

// 성공 메시지 상수
export const SUCCESS_MESSAGES = {
  INVOICE: {
    CREATED: '인보이스가 성공적으로 처리되었습니다.',
    UPDATED: '인보이스가 수정되었습니다.',
    DELETED: '인보이스가 삭제되었습니다.',
  },
  SETTINGS: {
    SAVED: '알림 설정이 저장되었습니다.',
  },
  ERROR_REPORT: {
    SENT: '에러가 성공적으로 리포트되었습니다. 개발팀에서 확인 후 조치하겠습니다.',
  },
} as const;

// 확인 메시지 상수
export const CONFIRM_MESSAGES = {
  INVOICE_DELETE: (companyName: string) => 
    `'${companyName}'의 계산서를 삭제하시겠습니까? 연관된 세금 신고 일정도 함께 삭제됩니다. 이 작업은 되돌릴 수 없습니다.`,
} as const;

// 날짜 포맷 상수
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  KOREAN: 'ko-KR',
  KOREAN_OPTIONS: {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  },
} as const;

// 통화 포맷 상수
export const CURRENCY_FORMATS = {
  LOCALE: 'ko-KR',
  SYMBOL: '₩',
} as const;

// API 관련 상수
export const API_CONSTANTS = {
  TIMEOUT: 30000, // 30초
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1초
} as const;

// 로컬 스토리지 키 상수
export const STORAGE_KEYS = {
  INVOICES: 'ai-tax-invoice-assistant-invoices',
  TAX_EVENTS: 'ai-tax-invoice-assistant-tax-events',
  NOTIFICATION_SETTINGS: 'ai-tax-invoice-assistant-notification-settings',
  USER_PREFERENCES: 'ai-tax-invoice-assistant-user-preferences',
} as const;

/**
 * 성능 최적화 상수
 */
export const PERFORMANCE_CONSTANTS = {
  // 디바운스 지연 시간
  DEBOUNCE_DELAYS: {
    SEARCH: 300, // 검색 디바운스
    INPUT: 500, // 입력 디바운스
    SCROLL: 100, // 스크롤 디바운스
    RESIZE: 250, // 리사이즈 디바운스
  } as const,
  
  // 쓰로틀 지연 시간
  THROTTLE_DELAYS: {
    SCROLL: 16, // 60fps 스크롤 쓰로틀
    RESIZE: 100, // 리사이즈 쓰로틀
    INPUT: 1000, // 입력 쓰로틀
    API_CALL: 1000, // API 호출 쓰로틀
  } as const,
  
  // 가상화 설정
  VIRTUALIZATION: {
    DEFAULT_ITEM_HEIGHT: 60, // 기본 아이템 높이
    DEFAULT_CONTAINER_HEIGHT: 400, // 기본 컨테이너 높이
    DEFAULT_OVERSCAN: 5, // 기본 오버스캔
    MAX_VISIBLE_ITEMS: 50, // 최대 가시 아이템 수
  } as const,
  
  // 무한 스크롤 설정
  INFINITE_SCROLL: {
    DEFAULT_THRESHOLD: 100, // 기본 임계값
    DEFAULT_PAGE_SIZE: 20, // 기본 페이지 크기
    MAX_PAGE_SIZE: 100, // 최대 페이지 크기
  } as const,
  
  // 성능 모니터링 설정
  PERFORMANCE_MONITORING: {
    MAX_MEASUREMENTS: 100, // 최대 측정값 개수
    CLEANUP_INTERVAL: 60000, // 정리 간격 (1분)
    SLOW_THRESHOLD: 100, // 느린 작업 임계값 (ms)
  } as const,
  
  // 메모이제이션 설정
  MEMOIZATION: {
    DEFAULT_TTL: 300000, // 기본 TTL (5분)
    MAX_CACHE_SIZE: 1000, // 최대 캐시 크기
    CLEANUP_INTERVAL: 300000, // 정리 간격 (5분)
  } as const,
  
  // 지연 로딩 설정
  LAZY_LOADING: {
    DEFAULT_DELAY: 100, // 기본 지연 시간
    INTERSECTION_THRESHOLD: 0.1, // 교차 임계값
    ROOT_MARGIN: '50px', // 루트 마진
  } as const,
} as const;
