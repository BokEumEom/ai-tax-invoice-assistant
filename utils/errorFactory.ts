import { 
  ApplicationError, 
  ValidationError, 
  NetworkError, 
  AuthenticationError, 
  AuthorizationError, 
  BusinessLogicError, 
  SystemError, 
  UserInputError, 
  ExternalServiceError,
  ErrorCategory,
  ERROR_CODES,
  ERROR_MESSAGE_TEMPLATES
} from '../types/errors';

/**
 * 에러 팩토리 클래스
 * 애플리케이션에서 발생하는 다양한 에러를 생성하고 관리합니다.
 */
export class ErrorFactory {
  /**
   * 검증 에러 생성
   */
  static createValidationError(
    code: keyof typeof ERROR_CODES,
    field?: string,
    value?: any,
    constraints?: Record<string, any>,
    details?: string
  ): ValidationError {
    return {
      code: ERROR_CODES[code],
      message: this.getValidationMessage(code, field, constraints),
      details,
      timestamp: new Date(),
      category: ErrorCategory.VALIDATION,
      field,
      value,
      constraints,
    };
  }

  /**
   * 네트워크 에러 생성
   */
  static createNetworkError(
    code: keyof typeof ERROR_CODES,
    url?: string,
    method?: string,
    statusCode?: number,
    retryable: boolean = true,
    details?: string
  ): NetworkError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.NETWORK,
      url,
      method,
      statusCode,
      retryable,
    };
  }

  /**
   * 인증 에러 생성
   */
  static createAuthenticationError(
    code: keyof typeof ERROR_CODES,
    action?: string,
    redirectUrl?: string,
    details?: string
  ): AuthenticationError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.AUTHENTICATION,
      action,
      redirectUrl,
    };
  }

  /**
   * 권한 에러 생성
   */
  static createAuthorizationError(
    code: keyof typeof ERROR_CODES,
    resource?: string,
    action?: string,
    requiredPermissions?: string[],
    details?: string
  ): AuthorizationError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.AUTHORIZATION,
      resource,
      action,
      requiredPermissions,
    };
  }

  /**
   * 비즈니스 로직 에러 생성
   */
  static createBusinessLogicError(
    code: keyof typeof ERROR_CODES,
    operation?: string,
    entity?: string,
    entityId?: string,
    details?: string
  ): BusinessLogicError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.BUSINESS_LOGIC,
      operation,
      entity,
      entityId,
    };
  }

  /**
   * 시스템 에러 생성
   */
  static createSystemError(
    code: keyof typeof ERROR_CODES,
    component?: string,
    stackTrace?: string,
    memoryUsage?: number,
    details?: string
  ): SystemError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.SYSTEM,
      component,
      stackTrace,
      memoryUsage,
    };
  }

  /**
   * 사용자 입력 에러 생성
   */
  static createUserInputError(
    code: keyof typeof ERROR_CODES,
    field?: string,
    suggestion?: string,
    examples?: string[],
    details?: string
  ): UserInputError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.USER_INPUT,
      field,
      suggestion,
      examples,
    };
  }

  /**
   * 외부 서비스 에러 생성
   */
  static createExternalServiceError(
    code: keyof typeof ERROR_CODES,
    serviceName?: string,
    serviceUrl?: string,
    retryable: boolean = false,
    fallbackAvailable: boolean = false,
    details?: string
  ): ExternalServiceError {
    return {
      code: ERROR_CODES[code],
      message: ERROR_MESSAGE_TEMPLATES[code],
      details,
      timestamp: new Date(),
      category: ErrorCategory.EXTERNAL_SERVICE,
      serviceName,
      serviceUrl,
      retryable,
      fallbackAvailable,
    };
  }

  /**
   * 일반 에러를 애플리케이션 에러로 변환
   */
  static fromGenericError(error: Error, category: ErrorCategory = ErrorCategory.SYSTEM): ApplicationError {
    const baseError: ApplicationError = {
      code: 'UNKNOWN_ERROR',
      message: error.message || '알 수 없는 오류가 발생했습니다.',
      details: error.stack,
      timestamp: new Date(),
      category,
    };

    // 카테고리에 따라 적절한 에러 타입으로 변환
    switch (category) {
      case ErrorCategory.VALIDATION:
        return baseError as ValidationError;
      case ErrorCategory.NETWORK:
        return baseError as NetworkError;
      case ErrorCategory.AUTHENTICATION:
        return baseError as AuthenticationError;
      case ErrorCategory.AUTHORIZATION:
        return baseError as AuthorizationError;
      case ErrorCategory.BUSINESS_LOGIC:
        return baseError as BusinessLogicError;
      case ErrorCategory.SYSTEM:
        return baseError as SystemError;
      case ErrorCategory.USER_INPUT:
        return baseError as UserInputError;
      case ErrorCategory.EXTERNAL_SERVICE:
        return baseError as ExternalServiceError;
      default:
        return baseError;
    }
  }

  /**
   * 검증 에러 메시지 생성
   */
  private static getValidationMessage(
    code: keyof typeof ERROR_CODES,
    field?: string,
    constraints?: Record<string, any>
  ): string {
    const template = ERROR_MESSAGE_TEMPLATES[code];
    
    if (typeof template === 'function') {
      if (code === 'VALIDATION_REQUIRED_FIELD' && field) {
        return template(field);
      } else if (code === 'VALIDATION_INVALID_FORMAT' && field && constraints?.format) {
        return template(field, constraints.format);
      } else if (code === 'VALIDATION_OUT_OF_RANGE' && field && constraints?.min !== undefined && constraints?.max !== undefined) {
        return template(field, constraints.min, constraints.max);
      }
    }
    
    return template as string;
  }

  /**
   * 에러가 재시도 가능한지 확인
   */
  static isRetryable(error: ApplicationError): boolean {
    if (error.category === ErrorCategory.NETWORK) {
      return (error as NetworkError).retryable;
    }
    if (error.category === ErrorCategory.EXTERNAL_SERVICE) {
      return (error as ExternalServiceError).retryable;
    }
    return false;
  }

  /**
   * 에러가 사용자에게 표시되어야 하는지 확인
   */
  static shouldShowToUser(error: ApplicationError): boolean {
    // 시스템 에러나 외부 서비스 에러는 사용자에게 직접 표시하지 않음
    if (error.category === ErrorCategory.SYSTEM) {
      return false;
    }
    
    // 네트워크 에러 중 재시도 가능한 것은 사용자에게 표시
    if (error.category === ErrorCategory.NETWORK) {
      return (error as NetworkError).retryable;
    }
    
    return true;
  }

  /**
   * 에러 로깅을 위한 정보 추출
   */
  static getLogInfo(error: ApplicationError): Record<string, any> {
    return {
      code: error.code,
      category: error.category,
      message: error.message,
      timestamp: error.timestamp,
      details: error.details,
      context: error.context,
      ...this.getCategorySpecificInfo(error),
    };
  }

  /**
   * 카테고리별 추가 정보 추출
   */
  private static getCategorySpecificInfo(error: ApplicationError): Record<string, any> {
    switch (error.category) {
      case ErrorCategory.VALIDATION:
        const validationError = error as ValidationError;
        return {
          field: validationError.field,
          value: validationError.value,
          constraints: validationError.constraints,
        };
      case ErrorCategory.NETWORK:
        const networkError = error as NetworkError;
        return {
          statusCode: networkError.statusCode,
          url: networkError.url,
          method: networkError.method,
          retryable: networkError.retryable,
        };
      case ErrorCategory.SYSTEM:
        const systemError = error as SystemError;
        return {
          component: systemError.component,
          stackTrace: systemError.stackTrace,
          memoryUsage: systemError.memoryUsage,
        };
      default:
        return {};
    }
  }
}
