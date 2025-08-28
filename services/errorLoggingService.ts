import { ApplicationError, ErrorCategory, ErrorSeverity } from '../types/errors';
import { ErrorFactory } from '../utils/errorFactory';

/**
 * 에러 로깅 서비스 인터페이스
 */
export interface ErrorLoggingService {
  logError(error: ApplicationError): void;
  logErrorWithContext(error: ApplicationError, context: Record<string, any>): void;
  logErrorWithSeverity(error: ApplicationError, severity: ErrorSeverity): void;
  getErrorLogs(): ApplicationError[];
  clearErrorLogs(): void;
  exportErrorLogs(): string;
}

/**
 * 에러 로깅 서비스 구현
 * 에러를 체계적으로 로깅하고 모니터링합니다.
 */
export class ConsoleErrorLoggingService implements ErrorLoggingService {
  private errorLogs: ApplicationError[] = [];
  private maxLogs: number = 1000; // 최대 로그 개수 제한

  /**
   * 에러 로깅
   */
  logError(error: ApplicationError): void {
    // 로그에 에러 추가
    this.addToLogs(error);
    
    // 콘솔에 에러 출력
    this.logToConsole(error);
    
    // 개발 환경에서는 스택 트레이스도 출력
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 Error: ${error.code}`);
      console.error('Message:', error.message);
      console.error('Category:', error.category);
      console.error('Timestamp:', error.timestamp);
      if (error.details) {
        console.error('Details:', error.details);
      }
      if (error.context) {
        console.error('Context:', error.context);
      }
      console.groupEnd();
    }
  }

  /**
   * 컨텍스트와 함께 에러 로깅
   */
  logErrorWithContext(error: ApplicationError, context: Record<string, any>): void {
    const errorWithContext = {
      ...error,
      context: { ...error.context, ...context },
    };
    this.logError(errorWithContext);
  }

  /**
   * 심각도와 함께 에러 로깅
   */
  logErrorWithSeverity(error: ApplicationError, severity: ErrorSeverity): void {
    const errorWithSeverity = {
      ...error,
      context: { ...error.context, severity },
    };
    this.logError(errorWithSeverity);
  }

  /**
   * 에러 로그 목록 반환
   */
  getErrorLogs(): ApplicationError[] {
    return [...this.errorLogs];
  }

  /**
   * 에러 로그 초기화
   */
  clearErrorLogs(): void {
    this.errorLogs = [];
  }

  /**
   * 에러 로그 내보내기 (JSON 형태)
   */
  exportErrorLogs(): string {
    return JSON.stringify(this.errorLogs, null, 2);
  }

  /**
   * 로그에 에러 추가
   */
  private addToLogs(error: ApplicationError): void {
    this.errorLogs.push(error);
    
    // 최대 로그 개수 제한
    if (this.errorLogs.length > this.maxLogs) {
      this.errorLogs = this.errorLogs.slice(-this.maxLogs);
    }
  }

  /**
   * 콘솔에 에러 출력
   */
  private logToConsole(error: ApplicationError): void {
    const logInfo = ErrorFactory.getLogInfo(error);
    
    // 에러 카테고리별 다른 로그 레벨 사용
    switch (error.category) {
      case ErrorCategory.VALIDATION:
        console.warn('⚠️ Validation Error:', logInfo);
        break;
      case ErrorCategory.NETWORK:
        console.error('🌐 Network Error:', logInfo);
        break;
      case ErrorCategory.AUTHENTICATION:
        console.error('🔐 Authentication Error:', logInfo);
        break;
      case ErrorCategory.AUTHORIZATION:
        console.error('🚫 Authorization Error:', logInfo);
        break;
      case ErrorCategory.BUSINESS_LOGIC:
        console.error('💼 Business Logic Error:', logInfo);
        break;
      case ErrorCategory.SYSTEM:
        console.error('💻 System Error:', logInfo);
        break;
      case ErrorCategory.USER_INPUT:
        console.warn('👤 User Input Error:', logInfo);
        break;
      case ErrorCategory.EXTERNAL_SERVICE:
        console.error('🔗 External Service Error:', logInfo);
        break;
      default:
        console.error('❌ Unknown Error:', logInfo);
    }
  }
}

/**
 * 로컬 스토리지 기반 에러 로깅 서비스
 * 브라우저 환경에서 에러 로그를 영구적으로 저장합니다.
 */
export class LocalStorageErrorLoggingService implements ErrorLoggingService {
  private readonly storageKey = 'error-logs';
  private readonly maxLogs: number = 500;

  /**
   * 에러 로깅
   */
  logError(error: ApplicationError): void {
    const logs = this.getErrorLogs();
    logs.push(error);
    
    // 최대 로그 개수 제한
    if (logs.length > this.maxLogs) {
      logs.splice(0, logs.length - this.maxLogs);
    }
    
    // 로컬 스토리지에 저장
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to save error logs to localStorage:', e);
    }
    
    // 콘솔에도 출력
    console.error('Error logged:', error);
  }

  /**
   * 컨텍스트와 함께 에러 로깅
   */
  logErrorWithContext(error: ApplicationError, context: Record<string, any>): void {
    const errorWithContext = {
      ...error,
      context: { ...error.context, ...context },
    };
    this.logError(errorWithContext);
  }

  /**
   * 심각도와 함께 에러 로깅
   */
  logErrorWithSeverity(error: ApplicationError, severity: ErrorSeverity): void {
    const errorWithSeverity = {
      ...error,
      context: { ...error.context, severity },
    };
    this.logError(errorWithSeverity);
  }

  /**
   * 에러 로그 목록 반환
   */
  getErrorLogs(): ApplicationError[] {
    try {
      const logs = localStorage.getItem(this.storageKey);
      if (logs) {
        const parsedLogs = JSON.parse(logs);
        // Date 객체 복원
        return parsedLogs.map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp),
        }));
      }
    } catch (e) {
      console.error('Failed to read error logs from localStorage:', e);
    }
    return [];
  }

  /**
   * 에러 로그 초기화
   */
  clearErrorLogs(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (e) {
      console.error('Failed to clear error logs from localStorage:', e);
    }
  }

  /**
   * 에러 로그 내보내기 (JSON 형태)
   */
  exportErrorLogs(): string {
    return JSON.stringify(this.getErrorLogs(), null, 2);
  }
}

/**
 * 에러 로깅 서비스 팩토리
 */
export class ErrorLoggingServiceFactory {
  /**
   * 환경에 맞는 에러 로깅 서비스 생성
   */
  static createService(): ErrorLoggingService {
    // 브라우저 환경에서는 로컬 스토리지 기반 서비스 사용
    if (typeof window !== 'undefined' && window.localStorage) {
      return new LocalStorageErrorLoggingService();
    }
    
    // Node.js 환경에서는 콘솔 기반 서비스 사용
    return new ConsoleErrorLoggingService();
  }
}

// 기본 에러 로깅 서비스 인스턴스
export const errorLoggingService = ErrorLoggingServiceFactory.createService();
