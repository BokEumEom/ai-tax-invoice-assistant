import { useMemo } from 'react';
import { useAppOptimized } from './useAppOptimized';
import { PAGE_TITLES } from '../constants/appConstants';

/**
 * UI 상태 관리 관련 로직을 담당하는 커스텀 훅
 */
export const useUIState = () => {
  const { activePage } = useAppOptimized();

  // 페이지 제목 계산
  const pageTitle = useMemo(() => {
    return PAGE_TITLES[activePage] || PAGE_TITLES.DEFAULT;
  }, [activePage]);

  return {
    pageTitle,
  };
};
