import React, { useState } from 'react';
import { useErrorHandler, useValidationErrorHandler, useNetworkErrorHandler } from '../hooks/useErrorHandler';
import { ERROR_CODES } from '../types/errors';
import Button from './Button';
import Icon from './Icon';

/**
 * 에러 처리 예시 컴포넌트
 * 다양한 에러 처리 훅의 사용법을 보여줍니다.
 */
const ErrorHandlingExample: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  
  // 일반 에러 처리 훅
  const { 
    error, 
    hasError, 
    handleError, 
    clearError, 
    isRetryable, 
    shouldShowToUser 
  } = useErrorHandler();
  
  // 검증 에러 처리 훅
  const { 
    validationError, 
    hasValidationError, 
    handleValidationError, 
    clearValidationError 
  } = useValidationErrorHandler();
  
  // 네트워크 에러 처리 훅
  const { 
    networkError, 
    hasNetworkError, 
    handleNetworkError, 
    clearNetworkError, 
    isRetryable: isNetworkRetryable 
  } = useNetworkErrorHandler();

  // 일반 에러 발생 시뮬레이션
  const simulateGeneralError = () => {
    const error = new Error('일반적인 에러가 발생했습니다.');
    handleError(error, { component: 'ErrorHandlingExample', action: 'simulateGeneralError' });
  };

  // 검증 에러 발생 시뮬레이션
  const simulateValidationError = () => {
    if (!inputValue.trim()) {
      handleValidationError('VALIDATION_REQUIRED_FIELD', '입력값', inputValue);
    } else if (inputValue.length < 3) {
      handleValidationError('VALIDATION_OUT_OF_RANGE', '입력값', inputValue, { min: 3, max: 10 });
    } else {
      handleValidationError('VALIDATION_INVALID_FORMAT', '입력값', inputValue, { format: '영문자만' });
    }
  };

  // 네트워크 에러 발생 시뮬레이션
  const simulateNetworkError = () => {
    handleNetworkError('NETWORK_TIMEOUT', '/api/test', 'GET', 408);
  };

  // 비즈니스 로직 에러 발생 시뮬레이션
  const simulateBusinessLogicError = () => {
    const businessError = new Error('비즈니스 규칙을 위반했습니다.');
    handleError(businessError, { 
      category: 'business_logic',
      operation: 'createInvoice',
      entity: 'Invoice'
    });
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">에러 처리 예시</h2>
      
      {/* 입력 필드 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          테스트 입력값
        </label>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="3-10자 영문자 입력"
        />
      </div>

      {/* 에러 발생 버튼들 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Button 
          onClick={simulateGeneralError}
          variant="secondary"
          icon={<Icon name="exclamation-triangle" className="w-4 h-4" />}
        >
          일반 에러 발생
        </Button>
        
        <Button 
          onClick={simulateValidationError}
          variant="secondary"
          icon={<Icon name="document-check" className="w-4 h-4" />}
        >
          검증 에러 발생
        </Button>
        
        <Button 
          onClick={simulateNetworkError}
          variant="secondary"
          icon={<Icon name="signal" className="w-4 h-4" />}
        >
          네트워크 에러 발생
        </Button>
        
        <Button 
          onClick={simulateBusinessLogicError}
          variant="secondary"
          icon={<Icon name="briefcase" className="w-4 h-4" />}
        >
          비즈니스 로직 에러 발생
        </Button>
      </div>

      {/* 에러 표시 영역 */}
      {hasError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-800 mb-2">일반 에러</h3>
          <div className="text-sm text-red-700">
            <p><strong>코드:</strong> {error?.code}</p>
            <p><strong>메시지:</strong> {error?.message}</p>
            <p><strong>카테고리:</strong> {error?.category}</p>
            <p><strong>재시도 가능:</strong> {isRetryable ? '예' : '아니오'}</p>
            <p><strong>사용자 표시:</strong> {shouldShowToUser ? '예' : '아니오'}</p>
          </div>
          <Button 
            onClick={clearError}
            variant="primary"
            size="sm"
            className="mt-3"
          >
            에러 초기화
          </Button>
        </div>
      )}

      {hasValidationError && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">검증 에러</h3>
          <div className="text-sm text-yellow-700">
            <p><strong>코드:</strong> {validationError?.code}</p>
            <p><strong>메시지:</strong> {validationError?.message}</p>
            <p><strong>필드:</strong> {validationError?.field}</p>
            <p><strong>값:</strong> {validationError?.value}</p>
          </div>
          <Button 
            onClick={clearValidationError}
            variant="primary"
            size="sm"
            className="mt-3"
          >
            검증 에러 초기화
          </Button>
        </div>
      )}

      {hasNetworkError && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">네트워크 에러</h3>
          <div className="text-sm text-blue-700">
            <p><strong>코드:</strong> {networkError?.code}</p>
            <p><strong>메시지:</strong> {networkError?.message}</p>
            <p><strong>URL:</strong> {networkError?.url}</p>
            <p><strong>메서드:</strong> {networkError?.method}</p>
            <p><strong>상태 코드:</strong> {networkError?.statusCode}</p>
            <p><strong>재시도 가능:</strong> {isNetworkRetryable ? '예' : '아니오'}</p>
          </div>
          <Button 
            onClick={clearNetworkError}
            variant="primary"
            size="sm"
            className="mt-3"
          >
            네트워크 에러 초기화
          </Button>
        </div>
      )}

      {/* 에러 통계 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-gray-900">{hasError ? '1' : '0'}</div>
          <div className="text-sm text-gray-600">일반 에러</div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-gray-900">{hasValidationError ? '1' : '0'}</div>
          <div className="text-sm text-gray-600">검증 에러</div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-gray-900">{hasNetworkError ? '1' : '0'}</div>
          <div className="text-sm text-gray-600">네트워크 에러</div>
        </div>
      </div>
    </div>
  );
};

export default ErrorHandlingExample;
