import React, { useMemo } from 'react';
import { Invoice, NotificationSettings, TaxEvent } from '../types';
import { SimplePageRouter, createDefaultPageRouter, PageHandlers, PageData } from '../utils/simplePageRouter';

/**
 * usePageRouter 훅의 반환 타입
 */
export interface UsePageRouterReturn {
  /**
   * 현재 페이지 렌더링
   */
  renderCurrentPage: () => React.ReactElement | null;
  
  /**
   * 특정 페이지 렌더링
   */
  renderPage: (pageKey: string) => React.ReactElement | null;
  
  /**
   * 등록된 페이지 목록
   */
  registeredPages: string[];
  
  /**
   * 페이지 존재 여부 확인
   */
  hasPage: (pageKey: string) => boolean;
  
  /**
   * 라우터 인스턴스
   */
  router: SimplePageRouter;
}

/**
 * 페이지 라우터 훅
 * SimplePageRouter의 기능을 React 훅으로 제공합니다.
 */
export const usePageRouter = (
  activePage: string,
  pageData: PageData,
  pageHandlers: PageHandlers
): UsePageRouterReturn => {
  // 라우터 인스턴스 메모이제이션
  const router = useMemo(() => createDefaultPageRouter(), []);
  
  // 페이지 데이터와 핸들러 메모이제이션
  const memoizedPageData = useMemo(() => pageData, [
    pageData.invoices,
    pageData.taxEvents,
    pageData.notificationSettings
  ]);
  
  const memoizedPageHandlers = useMemo(() => pageHandlers, [
    pageHandlers.onViewDetails,
    pageHandlers.onEdit,
    pageHandlers.onDelete,
    pageHandlers.onSaveSettings,
    pageHandlers.onSendTestNotification,
    pageHandlers.onUploadClick
  ]);

  /**
   * 현재 페이지 렌더링
   */
  const renderCurrentPage = (): React.ReactElement | null => {
    const renderInfo = router.getPageRenderInfo(activePage, memoizedPageData, memoizedPageHandlers);
    
    if (!renderInfo) {
      // 404 페이지 또는 에러 페이지 처리
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">페이지를 찾을 수 없습니다</h2>
            <p className="text-gray-600 mb-2">요청하신 페이지가 존재하지 않습니다.</p>
            <p className="text-sm text-gray-500">페이지: {activePage}</p>
          </div>
        </div>
      );
    }

    const { component: Component, props } = renderInfo;
    return <Component {...props} />;
  };

  /**
   * 특정 페이지 렌더링
   */
  const renderPage = (pageKey: string): React.ReactElement | null => {
    const renderInfo = router.getPageRenderInfo(pageKey, memoizedPageData, memoizedPageHandlers);
    
    if (!renderInfo) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">페이지를 찾을 수 없습니다</h2>
            <p className="text-gray-600 mb-2">요청하신 페이지가 존재하지 않습니다.</p>
            <p className="text-sm text-gray-500">페이지: {pageKey}</p>
          </div>
        </div>
      );
    }

    const { component: Component, props } = renderInfo;
    return <Component {...props} />;
  };

  /**
   * 등록된 페이지 목록 반환
   */
  const registeredPages = useMemo(() => router.getRegisteredRoutes(), [router]);

  /**
   * 페이지 존재 여부 확인
   */
  const hasPage = (pageKey: string): boolean => {
    return router.hasRoute(pageKey);
  };

  return {
    renderCurrentPage,
    renderPage,
    registeredPages,
    hasPage,
    router,
  };
};
