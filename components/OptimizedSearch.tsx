import React, { useState, useMemo, useCallback } from 'react';
import { useDebounce } from '../hooks/usePerformanceOptimization';
import Icon from './Icon';

interface OptimizedSearchProps<T> {
  items: T[];
  searchKeys: (keyof T)[];
  placeholder?: string;
  onSearch?: (filteredItems: T[], searchTerm: string) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  debounceDelay?: number;
  minSearchLength?: number;
}

/**
 * 성능 최적화된 검색 컴포넌트
 * 디바운스와 메모이제이션을 활용하여 검색 성능을 최적화합니다.
 */
function OptimizedSearch<T>({
  items,
  searchKeys,
  placeholder = '검색...',
  onSearch,
  renderItem,
  className = '',
  debounceDelay = 300,
  minSearchLength = 1,
}: OptimizedSearchProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // 검색어 디바운싱
  const debouncedSearchTerm = useDebounce(searchTerm, debounceDelay);

  // 검색 로직 메모이제이션
  const filteredItems = useMemo(() => {
    if (!debouncedSearchTerm || debouncedSearchTerm.length < minSearchLength) {
      return items;
    }

    const lowerSearchTerm = debouncedSearchTerm.toLowerCase();
    
    return items.filter(item => 
      searchKeys.some(key => {
        const value = item[key];
        if (value == null) return false;
        
        return String(value).toLowerCase().includes(lowerSearchTerm);
      })
    );
  }, [items, searchKeys, debouncedSearchTerm, minSearchLength]);

  // 검색 결과 통계 메모이제이션
  const searchStats = useMemo(() => {
    const totalItems = items.length;
    const filteredCount = filteredItems.length;
    const searchPercentage = totalItems > 0 ? (filteredCount / totalItems) * 100 : 0;
    
    return {
      totalItems,
      filteredCount,
      searchPercentage,
      hasResults: filteredCount > 0,
      isEmpty: filteredCount === 0 && debouncedSearchTerm.length >= minSearchLength,
    };
  }, [items.length, filteredItems.length, debouncedSearchTerm, minSearchLength]);

  // 검색 핸들러
  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value);
    setIsSearching(true);
    
    // 디바운스 후 검색 상태 해제
    setTimeout(() => setIsSearching(false), debounceDelay);
  }, [debounceDelay]);

  // 검색어 초기화
  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setIsSearching(false);
  }, []);

  // 검색 결과 변경 시 콜백 호출
  React.useEffect(() => {
    onSearch?.(filteredItems, debouncedSearchTerm);
  }, [filteredItems, debouncedSearchTerm, onSearch]);

  return (
    <div className={`optimized-search ${className}`}>
      {/* 검색 입력 필드 */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon 
            name={isSearching ? "arrow-path" : "magnifying-glass"} 
            className={`w-5 h-5 text-gray-400 ${isSearching ? 'animate-spin' : ''}`}
          />
        </div>
        
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={placeholder}
          className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
        
        {searchTerm && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <Icon name="x-mark" className="w-5 h-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {/* 검색 통계 */}
      {debouncedSearchTerm && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              총 {searchStats.totalItems}개 중 {searchStats.filteredCount}개 결과
            </span>
            <span>
              {searchStats.searchPercentage.toFixed(1)}% 일치
            </span>
          </div>
          
          {/* 검색 진행률 바 */}
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${searchStats.searchPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* 검색 결과 없음 메시지 */}
      {searchStats.isEmpty && (
        <div className="text-center py-8 text-gray-500">
          <Icon name="magnifying-glass" className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">검색 결과가 없습니다</p>
          <p className="text-sm">
            "{debouncedSearchTerm}"에 대한 검색 결과를 찾을 수 없습니다.
          </p>
        </div>
      )}

      {/* 검색 결과 목록 */}
      <div className="space-y-2">
        {filteredItems.map((item, index) => (
          <div key={index} className="search-result-item">
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* 검색 힌트 */}
      {searchTerm.length > 0 && searchTerm.length < minSearchLength && (
        <div className="mt-4 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
          최소 {minSearchLength}자 이상 입력해주세요.
        </div>
      )}
    </div>
  );
}

export default OptimizedSearch;
