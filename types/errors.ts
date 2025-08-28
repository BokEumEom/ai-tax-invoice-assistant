/**
 * 에러 타입 정의
 */

// 기본 에러 인터페이스
export interface AppError {
  code: string;
  message: string;
  details?: string;
  timestamp: Date;
  userId?: string;
  context?: Record<string, any>;
}

// 에러 심각도 레벨
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// 에러 카테고리
export enum ErrorCategory {
  VALIDATION = 'validation',
  NETWORK = 'network',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  BUSINESS_LOGIC = 'business_logic',
  SYSTEM = 'system',
  USER_INPUT = 'user_input',
  EXTERNAL_SERVICE = 'external_service',
}

// 구체적인 에러 타입들
export interface ValidationError extends AppError {
  category: ErrorCategory.VALIDATION;
  field?: string;
  value?: any;
  constraints?: Record<string, any>;
}

export interface NetworkError extends AppError {
  category: ErrorCategory.NETWORK;
  statusCode?: number;
  url?: string;
  method?: string;
  retryable: boolean;
}

export interface AuthenticationError extends AppError {
  category: ErrorCategory.AUTHENTICATION;
  action?: string;
  redirectUrl?: string;
}

export interface AuthorizationError extends AppError {
  category: ErrorCategory.AUTHORIZATION;
  resource?: string;
  action?: string;
  requiredPermissions?: string[];
}

export interface BusinessLogicError extends AppError {
  category: ErrorCategory.BUSINESS_LOGIC;
  operation?: string;
  entity?: string;
  entityId?: string;
}

export interface SystemError extends AppError {
  category: ErrorCategory.SYSTEM;
  component?: string;
  stackTrace?: string;
  memoryUsage?: number;
}

export interface UserInputError extends AppError {
  category: ErrorCategory.USER_INPUT;
  field?: string;
  suggestion?: string;
  examples?: string[];
}

export interface ExternalServiceError extends AppError {
  category: ErrorCategory.EXTERNAL_SERVICE;
  serviceName?: string;
  serviceUrl?: string;
  retryable: boolean;
  fallbackAvailable: boolean;
}

// 통합 에러 타입
export type ApplicationError = 
  | ValidationError
  | NetworkError
  | AuthenticationError
  | AuthorizationError
  | BusinessLogicError
  | SystemError
  | UserInputError
  | ExternalServiceError;

// 에러 코드 상수
export const ERROR_CODES = {
  // 검증 에러
  VALIDATION_REQUIRED_FIELD: 'VALIDATION_REQUIRED_FIELD',
  VALIDATION_INVALID_FORMAT: 'VALIDATION_INVALID_FORMAT',
  VALIDATION_OUT_OF_RANGE: 'VALIDATION_OUT_OF_RANGE',
  VALIDATION_BUSINESS_RULE: 'VALIDATION_BUSINESS_RULE',
  
  // 네트워크 에러
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',
  NETWORK_CONNECTION_FAILED: 'NETWORK_CONNECTION_FAILED',
  NETWORK_SERVER_ERROR: 'NETWORK_SERVER_ERROR',
  NETWORK_RATE_LIMIT: 'NETWORK_RATE_LIMIT',
  
  // 인증 에러
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_SESSION_EXPIRED: 'AUTH_SESSION_EXPIRED',
  
  // 권한 에러
  AUTHZ_INSUFFICIENT_PERMISSIONS: 'AUTHZ_INSUFFICIENT_PERMISSIONS',
  AUTHZ_RESOURCE_NOT_FOUND: 'AUTHZ_RESOURCE_NOT_FOUND',
  AUTHZ_OPERATION_NOT_ALLOWED: 'AUTHZ_OPERATION_NOT_ALLOWED',
  
  // 비즈니스 로직 에러
  BUSINESS_INVALID_STATE: 'BUSINESS_INVALID_STATE',
  BUSINESS_CONSTRAINT_VIOLATION: 'BUSINESS_CONSTRAINT_VIOLATION',
  BUSINESS_DUPLICATE_ENTRY: 'BUSINESS_DUPLICATE_ENTRY',
  
  // 시스템 에러
  SYSTEM_OUT_OF_MEMORY: 'SYSTEM_OUT_OF_MEMORY',
  SYSTEM_DATABASE_ERROR: 'SYSTEM_DATABASE_ERROR',
  SYSTEM_FILE_SYSTEM_ERROR: 'SYSTEM_FILE_SYSTEM_ERROR',
  
  // 사용자 입력 에러
  USER_INPUT_MALFORMED: 'USER_INPUT_MALFORMED',
  USER_INPUT_TOO_LONG: 'USER_INPUT_TOO_LONG',
  USER_INPUT_UNSUPPORTED: 'USER_INPUT_UNSUPPORTED',
  
  // 외부 서비스 에러
  EXTERNAL_SERVICE_UNAVAILABLE: 'EXTERNAL_SERVICE_UNAVAILABLE',
  EXTERNAL_SERVICE_TIMEOUT: 'EXTERNAL_SERVICE_TIMEOUT',
  EXTERNAL_SERVICE_INVALID_RESPONSE: 'EXTERNAL_SERVICE_INVALID_RESPONSE',
} as const;

// 에러 메시지 템플릿
export const ERROR_MESSAGE_TEMPLATES = {
  [ERROR_CODES.VALIDATION_REQUIRED_FIELD]: (field: string) => `${field}은(는) 필수 입력 항목입니다.`,
  [ERROR_CODES.VALIDATION_INVALID_FORMAT]: (field: string, format: string) => `${field}의 형식이 올바르지 않습니다. (예: ${format})`,
  [ERROR_CODES.VALIDATION_OUT_OF_RANGE]: (field: string, min: any, max: any) => `${field}은(는) ${min}에서 ${max} 사이의 값이어야 합니다.`,
  [ERROR_CODES.VALIDATION_BUSINESS_RULE]: (rule: string) => `비즈니스 규칙 위반: ${rule}`,
  
  [ERROR_CODES.NETWORK_TIMEOUT]: '요청 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.',
  [ERROR_CODES.NETWORK_CONNECTION_FAILED]: '네트워크 연결에 실패했습니다. 인터넷 연결을 확인해주세요.',
  [ERROR_CODES.NETWORK_SERVER_ERROR]: '서버에서 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  [ERROR_CODES.NETWORK_RATE_LIMIT]: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
  
  [ERROR_CODES.AUTH_TOKEN_EXPIRED]: '로그인이 만료되었습니다. 다시 로그인해주세요.',
  [ERROR_CODES.AUTH_INVALID_CREDENTIALS]: '아이디 또는 비밀번호가 올바르지 않습니다.',
  [ERROR_CODES.AUTH_SESSION_EXPIRED]: '세션이 만료되었습니다. 다시 로그인해주세요.',
  
  [ERROR_CODES.AUTHZ_INSUFFICIENT_PERMISSIONS]: '이 작업을 수행할 권한이 없습니다.',
  [ERROR_CODES.AUTHZ_RESOURCE_NOT_FOUND]: '요청한 리소스를 찾을 수 없습니다.',
  [ERROR_CODES.AUTHZ_OPERATION_NOT_ALLOWED]: '허용되지 않은 작업입니다.',
  
  [ERROR_CODES.BUSINESS_INVALID_STATE]: '현재 상태에서는 이 작업을 수행할 수 없습니다.',
  [ERROR_CODES.BUSINESS_CONSTRAINT_VIOLATION]: '비즈니스 규칙을 위반했습니다.',
  [ERROR_CODES.BUSINESS_DUPLICATE_ENTRY]: '이미 존재하는 항목입니다.',
  
  [ERROR_CODES.SYSTEM_OUT_OF_MEMORY]: '시스템 메모리가 부족합니다.',
  [ERROR_CODES.SYSTEM_DATABASE_ERROR]: '데이터베이스 오류가 발생했습니다.',
  [ERROR_CODES.SYSTEM_FILE_SYSTEM_ERROR]: '파일 시스템 오류가 발생했습니다.',
  
  [ERROR_CODES.USER_INPUT_MALFORMED]: '입력 형식이 올바르지 않습니다.',
  [ERROR_CODES.USER_INPUT_TOO_LONG]: '입력이 너무 깁니다.',
  [ERROR_CODES.USER_INPUT_UNSUPPORTED]: '지원하지 않는 입력 형식입니다.',
  
  [ERROR_CODES.EXTERNAL_SERVICE_UNAVAILABLE]: '외부 서비스를 사용할 수 없습니다.',
  [ERROR_CODES.EXTERNAL_SERVICE_TIMEOUT]: '외부 서비스 응답 시간이 초과되었습니다.',
  [ERROR_CODES.EXTERNAL_SERVICE_INVALID_RESPONSE]: '외부 서비스에서 잘못된 응답을 받았습니다.',
} as const;
