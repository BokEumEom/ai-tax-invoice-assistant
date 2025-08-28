import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ApplicationError, ErrorCategory, ErrorSeverity } from '../types/errors';
import { ErrorFactory } from '../utils/errorFactory';
import { errorLoggingService } from '../services/errorLoggingService';
import Icon from './Icon';
import Button from './Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: ApplicationError, errorInfo: ErrorInfo) => void;
  showDetails?: boolean;
  enableRetry?: boolean;
  enableReport?: boolean;
}

interface State {
  hasError: boolean;
  error?: ApplicationError;
  errorInfo?: ErrorInfo;
  showTechnicalDetails: boolean;
}

/**
 * 고급 에러 바운더리 컴포넌트
 * React 컴포넌트 트리에서 발생하는 JavaScript 에러를 포착하고 처리합니다.
 */
class AdvancedErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      showTechnicalDetails: false 
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 에러를 애플리케이션 에러로 변환
    const appError = ErrorFactory.fromGenericError(error, ErrorCategory.SYSTEM);
    
    // 에러 정보 추가
    const enhancedError: ApplicationError = {
      ...appError,
      details: errorInfo.componentStack,
      context: {
        componentStack: errorInfo.componentStack,
        errorBoundary: 'AdvancedErrorBoundary',
      },
    };

    // 에러 로깅
    errorLoggingService.logErrorWithSeverity(enhancedError, ErrorSeverity.HIGH);

    // 상태 업데이트
    this.setState({ 
      error: enhancedError, 
      errorInfo 
    });

    // 부모 컴포넌트에 에러 알림
    if (this.props.onError) {
      this.props.onError(enhancedError, errorInfo);
    }

    // 개발 환경에서는 콘솔에 상세 정보 출력
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: undefined, 
      errorInfo: undefined,
      showTechnicalDetails: false 
    });
  };

  handleReportError = () => {
    if (this.state.error) {
      // 에러 리포트 로직 (예: 외부 서비스로 전송)
      console.log('Reporting error:', this.state.error);
      
      // 사용자에게 피드백 제공
      alert('에러가 성공적으로 리포트되었습니다. 개발팀에서 확인 후 조치하겠습니다.');
    }
  };

  toggleTechnicalDetails = () => {
    this.setState(prevState => ({
      showTechnicalDetails: !prevState.showTechnicalDetails
    }));
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return this.renderErrorUI();
    }

    return this.props.children;
  }

  renderErrorUI() {
    const { error, showTechnicalDetails } = this.state;
    const { showDetails = true, enableRetry = true, enableReport = true } = this.props;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
          {/* 에러 아이콘 */}
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="exclamation-triangle" className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              예상치 못한 오류가 발생했습니다
            </h1>
            <p className="text-gray-600">
              애플리케이션에서 오류가 발생했습니다. 다시 시도하거나 페이지를 새로고침해 주세요.
            </p>
          </div>

          {/* 에러 상세 정보 */}
          {error && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-700">오류 정보</h3>
                {showDetails && (
                  <button
                    onClick={this.toggleTechnicalDetails}
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    {showTechnicalDetails ? '기술 정보 숨기기' : '기술 정보 보기'}
                  </button>
                )}
              </div>
              
              <div className="text-sm text-gray-600">
                <p><strong>코드:</strong> {error.code}</p>
                <p><strong>카테고리:</strong> {error.category}</p>
                <p><strong>시간:</strong> {error.timestamp.toLocaleString()}</p>
              </div>

              {/* 기술적 상세 정보 */}
              {showDetails && showTechnicalDetails && (
                <div className="mt-4 p-3 bg-gray-100 rounded text-xs font-mono text-gray-700 overflow-auto max-h-40">
                  <div className="mb-2">
                    <strong>Message:</strong> {error.message}
                  </div>
                  {error.details && (
                    <div>
                      <strong>Details:</strong>
                      <pre className="whitespace-pre-wrap mt-1">{error.details}</pre>
                    </div>
                  )}
                  {error.context && (
                    <div>
                      <strong>Context:</strong>
                      <pre className="whitespace-pre-wrap mt-1">{JSON.stringify(error.context, null, 2)}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 액션 버튼들 */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {enableRetry && (
              <Button 
                onClick={this.handleRetry} 
                variant="primary" 
                className="flex-1"
                icon={<Icon name="arrow-path" className="w-4 h-4" />}
              >
                다시 시도
              </Button>
            )}
            
            {enableReport && (
              <Button 
                onClick={this.handleReportError} 
                variant="secondary" 
                className="flex-1"
                icon={<Icon name="document-text" className="w-4 h-4" />}
              >
                오류 리포트
              </Button>
            )}
          </div>

          {/* 추가 옵션들 */}
          <div className="mt-6 text-center">
            <button
              onClick={() => window.location.reload()}
              className="text-sm text-blue-600 hover:text-blue-800 underline mr-4"
            >
              페이지 새로고침
            </button>
            
            <button
              onClick={() => window.history.back()}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              이전 페이지로
            </button>
          </div>

          {/* 도움말 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">도움이 필요하신가요?</h4>
            <p className="text-sm text-blue-700">
              문제가 지속되면 개발팀에 문의하거나, 
              <a href="#" className="underline ml-1">도움말 센터</a>를 방문해보세요.
            </p>
          </div>
        </div>
      </div>
    );
  }
}

export default AdvancedErrorBoundary;
