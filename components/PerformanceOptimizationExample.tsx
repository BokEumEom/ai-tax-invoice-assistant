import React, { useState, useCallback } from 'react';
import { 
  useDebounce, 
  useThrottle, 
  usePerformanceMonitor,
  useDeepMemo,
  useVirtualization,
  useInfiniteScroll 
} from '../hooks/usePerformanceOptimization';
import Button from './Button';
import Icon from './Icon';

/**
 * 성능 최적화 예시 컴포넌트
 * 다양한 성능 최적화 훅의 사용법을 보여줍니다.
 */
const PerformanceOptimizationExample: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const [debouncedValue, setDebouncedValue] = useState('');
  const [throttledValue, setThrottledValue] = useState('');
  const [items, setItems] = useState<Array<{ id: number; text: string }>>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // 성능 모니터링
  const { measure, getStats, clearMeasurements } = usePerformanceMonitor();

  // 디바운스 예시
  const debouncedSetValue = useDebounce((value: string) => {
    setDebouncedValue(value);
  }, 500);

  // 쓰로틀 예시
  const throttledSetValue = useThrottle((value: string) => {
    setThrottledValue(value);
  }, 1000);

  // 입력 핸들러
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    debouncedSetValue(value);
    throttledSetValue(value);
  }, [debouncedSetValue, throttledSetValue]);

  // 가상화 예시 데이터 생성
  const generateItems = useCallback(() => {
    measure('generate-items', () => {
      const newItems = Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        text: `아이템 ${i + 1} - ${Math.random().toString(36).substring(7)}`,
      }));
      setItems(newItems);
    });
  }, [measure]);

  // 무한 스크롤 예시
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    measure('load-more-items', () => {
      setTimeout(() => {
        const newItems = Array.from({ length: 20 }, (_, i) => ({
          id: items.length + i + 1,
          text: `추가 아이템 ${items.length + i + 1}`,
        }));
        setItems(prev => [...prev, ...newItems]);
        
        if (items.length + newItems.length >= 1000) {
          setHasMore(false);
        }
        setIsLoading(false);
      }, 1000);
    });
  }, [items.length, isLoading, hasMore, measure]);

  // 깊은 메모이제이션 예시
  const expensiveCalculation = useDeepMemo(() => {
    return measure('expensive-calculation', () => {
      let result = 0;
      for (let i = 0; i < 1000000; i++) {
        result += Math.sqrt(i);
      }
      return result;
    });
  }, [items.length, inputValue.length]);

  // 가상화 설정
  const { visibleItems, totalHeight, setScrollTop } = useVirtualization(
    items,
    60, // 아이템 높이
    400, // 컨테이너 높이
    5 // 오버스캔
  );

  // 무한 스크롤 설정
  const { lastElementRef } = useInfiniteScroll(hasMore, isLoading, loadMore);

  // 성능 통계
  const performanceStats = {
    generateItems: getStats('generate-items'),
    loadMore: getStats('load-more-items'),
    expensiveCalculation: getStats('expensive-calculation'),
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">성능 최적화 예시</h2>
      
      {/* 입력 필드 예시 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">디바운스 & 쓰로틀 예시</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              실시간 입력 (디바운스 500ms, 쓰로틀 1000ms)
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="입력해보세요..."
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-sm font-medium text-gray-600">실시간 값</div>
              <div className="text-lg font-bold text-gray-900">{inputValue || '없음'}</div>
            </div>
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-sm font-medium text-blue-600">디바운스 값</div>
              <div className="text-lg font-bold text-blue-900">{debouncedValue || '없음'}</div>
            </div>
            <div className="p-3 bg-green-50 rounded">
              <div className="text-sm font-medium text-green-600">쓰로틀 값</div>
              <div className="text-lg font-bold text-green-900">{throttledValue || '없음'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 데이터 생성 및 가상화 예시 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">가상화 & 무한 스크롤 예시</h3>
        <div className="space-y-4">
          <div className="flex space-x-3">
            <Button onClick={generateItems} variant="primary">
              <Icon name="plus" className="w-4 h-4 mr-2" />
              1000개 아이템 생성
            </Button>
            <Button onClick={() => setItems([])} variant="secondary">
              <Icon name="trash" className="w-4 h-4 mr-2" />
              아이템 초기화
            </Button>
            <Button onClick={() => clearMeasurements()} variant="secondary">
              <Icon name="arrow-path" className="w-4 h-4 mr-2" />
              성능 데이터 초기화
            </Button>
          </div>
          
          <div className="text-sm text-gray-600">
            총 {items.length}개 아이템, 가상화된 뷰: {visibleItems.length}개
          </div>
        </div>
      </div>

      {/* 가상화된 리스트 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">가상화된 리스트</h3>
        <div 
          className="border border-gray-200 rounded-lg overflow-auto"
          style={{ height: 400 }}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            {visibleItems.map((item, index) => (
              <div
                key={item.id}
                ref={index === visibleItems.length - 1 ? lastElementRef : undefined}
                className="p-3 border-b border-gray-100 hover:bg-gray-50"
                style={{ height: 60 }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item.text}</span>
                  <span className="text-sm text-gray-500">ID: {item.id}</span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="p-4 text-center text-gray-500">
                <Icon name="arrow-path" className="w-5 h-5 mx-auto animate-spin" />
                로딩 중...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 깊은 메모이제이션 예시 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">깊은 메모이제이션 예시</h3>
        <div className="p-4 bg-yellow-50 rounded-lg">
          <div className="text-sm text-yellow-800">
            <strong>계산 결과:</strong> {expensiveCalculation.toFixed(2)}
          </div>
          <div className="text-xs text-yellow-600 mt-1">
            이 값은 items.length나 inputValue.length가 변경될 때만 재계산됩니다.
          </div>
        </div>
      </div>

      {/* 성능 통계 */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">성능 통계</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(performanceStats).map(([key, stats]) => (
            <div key={key} className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-2 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </h4>
              {stats ? (
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">평균:</span>
                    <span className="font-medium">{stats.average.toFixed(2)}ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">호출:</span>
                    <span className="font-medium">{stats.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">95%:</span>
                    <span className="font-medium">{stats.p95.toFixed(2)}ms</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-500">데이터 없음</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 사용법 설명 */}
      <div className="p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">사용법 설명</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>디바운스:</strong> 연속된 입력을 500ms 후에 처리하여 불필요한 API 호출 방지</li>
          <li>• <strong>쓰로틀:</strong> 입력을 1000ms마다 한 번씩만 처리하여 성능 최적화</li>
          <li>• <strong>가상화:</strong> 1000개 아이템 중 화면에 보이는 것만 렌더링하여 메모리 절약</li>
          <li>• <strong>무한 스크롤:</strong> 스크롤 끝에 도달하면 자동으로 추가 데이터 로드</li>
          <li>• <strong>깊은 메모이제이션:</strong> 의존성이 변경될 때만 복잡한 계산 재실행</li>
          <li>• <strong>성능 모니터링:</strong> 각 작업의 실행 시간을 측정하여 성능 병목 지점 파악</li>
        </ul>
      </div>
    </div>
  );
};

export default PerformanceOptimizationExample;
