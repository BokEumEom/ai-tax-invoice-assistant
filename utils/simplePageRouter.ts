import React from 'react';
import { Invoice, NotificationSettings, TaxEvent } from '../types';
import { PAGE_ROUTES } from '../config/pageRoutes';

/**
 * 페이지별 핸들러 함수들의 타입 정의
 */
export interface PageHandlers {
  onViewDetails: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
  onSaveSettings: (settings: NotificationSettings) => void;
  onSendTestNotification: (webhookUrl: string) => void;
  onUploadClick: () => void;
}

/**
 * 페이지별 데이터의 타입 정의
 */
export interface PageData {
  invoices: Invoice[];
  taxEvents: TaxEvent[];
  notificationSettings: NotificationSettings;
}

/**
 * 페이지 라우터 설정 타입
 */
export interface PageRouteConfig {
  component: React.ComponentType<any>;
  getProps: (data: PageData, handlers: PageHandlers) => Record<string, any>;
}

/**
 * 간단한 페이지 라우터
 * 페이지별 컴포넌트와 props를 체계적으로 관리합니다.
 */
export class SimplePageRouter {
  private routes: Map<string, PageRouteConfig>;

  constructor() {
    this.routes = new Map();
    this.initializeRoutes();
  }

  /**
   * 라우트 초기화
   */
  private initializeRoutes(): void {
    // 설정 파일에서 라우트 정보를 가져와서 등록
    Object.entries(PAGE_ROUTES).forEach(([pageKey, config]) => {
      this.routes.set(pageKey, config);
    });
  }

  /**
   * 페이지 라우트 등록
   */
  public registerRoute(pageKey: string, config: PageRouteConfig): void {
    this.routes.set(pageKey, config);
  }

  /**
   * 페이지 라우트 가져오기
   */
  public getRoute(pageKey: string): PageRouteConfig | undefined {
    return this.routes.get(pageKey);
  }

  /**
   * 등록된 라우트 목록 반환
   */
  public getRegisteredRoutes(): string[] {
    return Array.from(this.routes.keys());
  }

  /**
   * 라우트 존재 여부 확인
   */
  public hasRoute(pageKey: string): boolean {
    return this.routes.has(pageKey);
  }

  /**
   * 페이지 렌더링을 위한 정보 반환
   */
  public getPageRenderInfo(
    pageKey: string, 
    data: PageData, 
    handlers: PageHandlers
  ): { component: React.ComponentType<any>; props: Record<string, any> } | null {
    const route = this.getRoute(pageKey);
    
    if (!route) {
      console.warn(`Route not found for page: ${pageKey}`);
      return null;
    }

    try {
      const props = route.getProps(data, handlers);
      return {
        component: route.component,
        props
      };
    } catch (error) {
      console.error(`Error getting render info for page ${pageKey}:`, error);
      return null;
    }
  }
}

/**
 * 기본 페이지 라우터 인스턴스 생성
 */
export const createDefaultPageRouter = (): SimplePageRouter => {
  return new SimplePageRouter();
};
