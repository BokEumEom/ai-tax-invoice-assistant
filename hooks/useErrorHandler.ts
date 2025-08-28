import { useCallback, useState } from 'react';
import { ApplicationError, ErrorCategory, ErrorSeverity } from '../types/errors';
import { ErrorFactory } from '../utils/errorFactory';
import { errorLoggingService } from '../services/errorLoggingService';

/**
 * 에러 처리 훅의 반환 타입
 */
export interface UseErrorHandlerReturn {
  /**
   * 현재 에러 상태
   */
  error: ApplicationError | null;
  
  /**
   * 에러 발생 여부
   */
  hasError: boolean;
  
  /**
   * 에러 처리 함수들
   */
  handleError: (error: Error | ApplicationError, context?: Record<string, any>) => void;
  handleValidationError: (code: keyof typeof import('../types/errors').ERROR_CODES, field?: string, value?: any, constraints?: Record<string, any>) => void;
  handleNetworkError: (code: keyof typeof import('../types/errors').ERROR_CODES, url?: string, method?: string, statusCode?: number) => void;
  handleBusinessLogicError: (code: keyof typeof import('../types/errors').ERROR_CODES, operation?: string, entity?: string, entityId?: string) => void;
  handleUserInputError: (code: keyof typeof import('../types/errors').ERROR_CODES, field?: string, suggestion?: string, examples?: string[]) => void;
  handleExternalServiceError: (code: keyof typeof import('../types/errors').ERROR_CODES, serviceName?: string, serviceUrl?: string) => void;
  
  /**
   * 에러 초기화
   */
  clearError: () => void;
  
  /**
   * 에러 재시도 가능 여부
   */
  isRetryable: boolean;
  
  /**
   * 에러를 사용자에게 표시해야 하는지 여부
   */
  shouldShowToUser: boolean;
}

/**
 * 에러 처리 훅
 * 컴포넌트에서 에러를 쉽게 처리할 수 있도록 도와줍니다.
 */
export const useErrorHandler = (): UseErrorHandlerReturn => {
  const [error, setError] = useState<ApplicationError | null>(null);

  /**
   * 일반 에러 처리
   */
  const handleError = useCallback((
    error: Error | ApplicationError, 
    context?: Record<string, any>
  ) => {
    let appError: ApplicationError;

    if ('category' in error) {
      // 이미 ApplicationError인 경우
      appError = error;
    } else {
      // 일반 Error를 ApplicationError로 변환
      appError = ErrorFactory.fromGenericError(error);
    }

    // 컨텍스트 추가
    if (context) {
      appError.context = { ...appError.context, ...context };
    }

    // 에러 로깅
    errorLoggingService.logError(appError);

    // 상태 업데이트
    setError(appError);
  }, []);

  /**
   * 검증 에러 처리
   */
  const handleValidationError = useCallback((
    code: keyof typeof import('../types/errors').ERROR_CODES,
    field?: string,
    value?: any,
    constraints?: Record<string, any>
  ) => {
    const validationError = ErrorFactory.createValidationError(code, field, value, constraints);
    setError(validationError);
    errorLoggingService.logError(validationError);
  }, []);

  /**
   * 네트워크 에러 처리
   */
  const handleNetworkError = useCallback((
    code: keyof typeof import('../types/errors').ERROR_CODES,
    url?: string,
    method?: string,
    statusCode?: number
  ) => {
    const networkError = ErrorFactory.createNetworkError(code, url, method, statusCode);
    setError(networkError);
    errorLoggingService.logError(networkError);
  }, []);

  /**
   * 비즈니스 로직 에러 처리
   */
  const handleBusinessLogicError = useCallback((
    code: keyof typeof import('../types/errors').ERROR_CODES,
    operation?: string,
    entity?: string,
    entityId?: string
  ) => {
    const businessError = ErrorFactory.createBusinessLogicError(code, operation, entity, entityId);
    setError(businessError);
    errorLoggingService.logError(businessError);
  }, []);

  /**
   * 사용자 입력 에러 처리
   */
  const handleUserInputError = useCallback((
    code: keyof typeof import('../types/errors').ERROR_CODES,
    field?: string,
    suggestion?: string,
    examples?: string[]
  ) => {
    const userInputError = ErrorFactory.createUserInputError(code, field, suggestion, examples);
    setError(userInputError);
    errorLoggingService.logError(userInputError);
  }, []);

  /**
   * 외부 서비스 에러 처리
   */
  const handleExternalServiceError = useCallback((
    code: keyof typeof import('../types/errors').ERROR_CODES,
    serviceName?: string,
    serviceUrl?: string
  ) => {
    const externalServiceError = ErrorFactory.createExternalServiceError(code, serviceName, serviceUrl);
    setError(externalServiceError);
    errorLoggingService.logError(externalServiceError);
  }, []);

  /**
   * 에러 초기화
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * 에러 재시도 가능 여부
   */
  const isRetryable = error ? ErrorFactory.isRetryable(error) : false;

  /**
   * 에러를 사용자에게 표시해야 하는지 여부
   */
  const shouldShowToUser = error ? ErrorFactory.shouldShowToUser(error) : false;

  return {
    error,
    hasError: !!error,
    handleError,
    handleValidationError,
    handleNetworkError,
    handleBusinessLogicError,
    handleUserInputError,
    handleExternalServiceError,
    clearError,
    isRetryable,
    shouldShowToUser,
  };
};

/**
 * 특정 에러 타입에 대한 전용 훅들
 */

/**
 * 검증 에러 처리 전용 훅
 */
export const useValidationErrorHandler = () => {
  const { handleValidationError, clearError, error, hasError } = useErrorHandler();
  
  return {
    validationError: error,
    hasValidationError: hasError,
    handleValidationError,
    clearValidationError: clearError,
  };
};

/**
 * 네트워크 에러 처리 전용 훅
 */
export const useNetworkErrorHandler = () => {
  const { handleNetworkError, clearError, error, hasError, isRetryable } = useErrorHandler();
  
  return {
    networkError: error,
    hasNetworkError: hasError,
    handleNetworkError,
    clearNetworkError: clearError,
    isRetryable,
  };
};

/**
 * 비즈니스 로직 에러 처리 전용 훅
 */
export const useBusinessLogicErrorHandler = () => {
  const { handleBusinessLogicError, clearError, error, hasError } = useErrorHandler();
  
  return {
    businessLogicError: error,
    hasBusinessLogicError: hasError,
    handleBusinessLogicError,
    clearBusinessLogicError: clearError,
  };
};
