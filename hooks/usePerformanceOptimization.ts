import { useCallback, useMemo, useRef, useEffect, useState } from 'react';

/**
 * 디바운스 훅
 * 연속된 함수 호출을 제한하여 성능을 최적화합니다.
 */
export const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const timeoutRef = useRef<NodeJS.Timeout>();

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  ) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
};

/**
 * 쓰로틀 훅
 * 함수 호출 빈도를 제한하여 성능을 최적화합니다.
 */
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastCallRef = useRef(0);
  const lastCallTimerRef = useRef<NodeJS.Timeout>();

  const throttledCallback = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      
      if (now - lastCallRef.current >= delay) {
        callback(...args);
        lastCallRef.current = now;
      } else {
        if (lastCallTimerRef.current) {
          clearTimeout(lastCallTimerRef.current);
        }
        
        lastCallTimerRef.current = setTimeout(() => {
          callback(...args);
          lastCallRef.current = Date.now();
        }, delay - (now - lastCallRef.current));
      }
    },
    [callback, delay]
  ) as T;

  useEffect(() => {
    return () => {
      if (lastCallTimerRef.current) {
        clearTimeout(lastCallTimerRef.current);
      }
    };
  }, []);

  return throttledCallback;
};

/**
 * 가상화 훅
 * 대량의 데이터를 효율적으로 렌더링하기 위한 가상화 로직을 제공합니다.
 */
export const useVirtualization = <T>(
  items: T[],
  itemHeight: number,
  containerHeight: number,
  overscan: number = 5
) => {
  const [scrollTop, setScrollTop] = useState(0);
  
  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );
  
  const visibleItems = items.slice(startIndex, endIndex + 1);
  const offsetY = startIndex * itemHeight;
  
  return {
    visibleItems,
    offsetY,
    totalHeight,
    startIndex,
    endIndex,
    setScrollTop,
  };
};

/**
 * 무한 스크롤 훅
 * 페이지네이션 없이 무한 스크롤을 구현합니다.
 */
export const useInfiniteScroll = (
  hasMore: boolean,
  isLoading: boolean,
  onLoadMore: () => void,
  threshold: number = 100
) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  
  const observerRef = useRef<IntersectionObserver>();
  
  const lastElementRef = useCallback(
    (node: HTMLElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      
      if (node && hasMore && !isLoading) {
        observerRef.current = new IntersectionObserver(
          (entries) => {
            const [entry] = entries;
            setIsIntersecting(entry.isIntersecting);
            
            if (entry.isIntersecting && hasMore && !isLoading) {
              onLoadMore();
            }
          },
          { threshold }
        );
        
        observerRef.current.observe(node);
      }
    },
    [hasMore, isLoading, onLoadMore, threshold]
  );
  
  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
  
  return { lastElementRef, isIntersecting };
};

/**
 * 메모이제이션 훅
 * 객체와 배열의 깊은 비교를 통해 불필요한 재계산을 방지합니다.
 */
export const useDeepMemo = <T>(
  factory: () => T,
  deps: any[]
): T => {
  const depsRef = useRef<any[]>();
  const valueRef = useRef<T>();
  
  const hasChanged = useMemo(() => {
    if (!depsRef.current || depsRef.current.length !== deps.length) {
      return true;
    }
    
    return deps.some((dep, index) => !Object.is(dep, depsRef.current![index]));
  }, deps);
  
  if (hasChanged || valueRef.current === undefined) {
    depsRef.current = deps;
    valueRef.current = factory();
  }
  
  return valueRef.current!;
};

/**
 * 성능 측정 훅
 * 함수 실행 시간을 측정하여 성능을 모니터링합니다.
 */
export const usePerformanceMonitor = () => {
  const measurementsRef = useRef<Map<string, number[]>>(new Map());
  
  const measure = useCallback((name: string, fn: () => any) => {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    const duration = end - start;
    
    if (!measurementsRef.current.has(name)) {
      measurementsRef.current.set(name, []);
    }
    
    measurementsRef.current.get(name)!.push(duration);
    
    // 최대 100개 측정값만 유지
    if (measurementsRef.current.get(name)!.length > 100) {
      measurementsRef.current.get(name)!.shift();
    }
    
    return result;
  }, []);
  
  const getStats = useCallback((name: string) => {
    const measurements = measurementsRef.current.get(name) || [];
    if (measurements.length === 0) return null;
    
    const sorted = [...measurements].sort((a, b) => a - b);
    const sum = measurements.reduce((acc, val) => acc + val, 0);
    
    return {
      count: measurements.length,
      average: sum / measurements.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
    };
  }, []);
  
  const clearMeasurements = useCallback((name?: string) => {
    if (name) {
      measurementsRef.current.delete(name);
    } else {
      measurementsRef.current.clear();
    }
  }, []);
  
  return { measure, getStats, clearMeasurements };
};

/**
 * 리사이즈 옵저버 훅
 * 요소 크기 변경을 효율적으로 감지합니다.
 */
export const useResizeObserver = (
  callback: (entries: ResizeObserverEntry[]) => void,
  options?: ResizeObserverOptions
) => {
  const observerRef = useRef<ResizeObserver>();
  
  const observe = useCallback((element: Element | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
    
    if (element) {
      observerRef.current = new ResizeObserver(callback);
      observerRef.current.observe(element, options);
    }
  }, [callback, options]);
  
  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
  
  return { observe };
};

/**
 * 인터섹션 옵저버 훅
 * 요소의 가시성을 효율적으로 감지합니다.
 */
export const useIntersectionObserver = (
  callback: (entries: IntersectionObserverEntry[]) => void,
  options?: IntersectionObserverInit
) => {
  const observerRef = useRef<IntersectionObserver>();
  
  const observe = useCallback((element: Element | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
    
    if (element) {
      observerRef.current = new IntersectionObserver(callback, options);
      observerRef.current.observe(element);
    }
  }, [callback, options]);
  
  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
  
  return { observe };
};
