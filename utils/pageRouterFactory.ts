import React from 'react';
import { Invoice, NotificationSettings, TaxEvent } from '../types';
import { PAGES } from '../constants/appConstants';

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
 * 페이지 컴포넌트의 props 타입 정의
 */
export interface PageComponentProps {
  [PAGES.DASHBOARD]: {
    events: TaxEvent[];
    invoices: Invoice[];
    onUploadClick: () => void;
  };
  [PAGES.INVOICES]: {
    invoices: Invoice[];
    onViewDetails: (invoice: Invoice) => void;
    onEdit: (invoice: Invoice) => void;
    onDelete: (invoiceId: string) => void;
  };
  [PAGES.REPORTS]: {
    invoices: Invoice[];
  };
  [PAGES.SETTINGS]: {
    settings: NotificationSettings;
    onSave: (settings: NotificationSettings) => void;
    onSendTest: (webhookUrl: string) => void;
  };
  [PAGES.CHAT]: {
    invoices: Invoice[];
    taxEvents: TaxEvent[];
  };
}

/**
 * 페이지 라우터 팩토리 클래스
 * 페이지별 컴포넌트와 props를 체계적으로 관리합니다.
 */
export class PageRouterFactory {
  private static instance: PageRouterFactory;
  private pageComponents: Map<string, React.ComponentType<any>>;
  private pagePropsFactories: Map<string, (data: PageData, handlers: PageHandlers) => any>;

  private constructor() {
    this.pageComponents = new Map();
    this.pagePropsFactories = new Map();
    this.initializePages();
  }

  /**
   * 싱글톤 인스턴스 반환
   */
  public static getInstance(): PageRouterFactory {
    if (!PageRouterFactory.instance) {
      PageRouterFactory.instance = new PageRouterFactory();
    }
    return PageRouterFactory.instance;
  }

  /**
   * 페이지 컴포넌트 등록
   */
  public registerPage(
    pageKey: string, 
    component: React.ComponentType<any>,
    propsFactory: (data: PageData, handlers: PageHandlers) => any
  ): void {
    this.pageComponents.set(pageKey, component);
    this.pagePropsFactories.set(pageKey, propsFactory);
  }

  /**
   * 페이지 컴포넌트 가져오기
   */
  public getPageComponent(pageKey: string): React.ComponentType<any> | undefined {
    return this.pageComponents.get(pageKey);
  }

  /**
   * 페이지 props 생성
   */
  public createPageProps(
    pageKey: string, 
    data: PageData, 
    handlers: PageHandlers
  ): any | undefined {
    const propsFactory = this.pagePropsFactories.get(pageKey);
    return propsFactory ? propsFactory(data, handlers) : undefined;
  }

  /**
   * 등록된 페이지 목록 반환
   */
  public getRegisteredPages(): string[] {
    return Array.from(this.pageComponents.keys());
  }

  /**
   * 페이지 존재 여부 확인
   */
  public hasPage(pageKey: string): boolean {
    return this.pageComponents.has(pageKey);
  }

  /**
   * 페이지 초기화
   */
  private initializePages(): void {
    // Dashboard 페이지
    this.registerPage(PAGES.DASHBOARD, 
      (await import('../components/Dashboard')).default,
      (data, handlers) => ({
        events: data.taxEvents,
        invoices: data.invoices,
        onUploadClick: handlers.onUploadClick,
      })
    );

    // Invoices 페이지
    this.registerPage(PAGES.INVOICES,
      (await import('../components/InvoicesPage')).default,
      (data, handlers) => ({
        invoices: data.invoices,
        onViewDetails: handlers.onViewDetails,
        onEdit: handlers.onEdit,
        onDelete: handlers.onDelete,
      })
    );

    // Reports 페이지
    this.registerPage(PAGES.REPORTS,
      (await import('../components/ReportPreview')).default,
      (data) => ({
        invoices: data.invoices,
      })
    );

    // Settings 페이지
    this.registerPage(PAGES.SETTINGS,
      (await import('../components/SettingsPage')).default,
      (data, handlers) => ({
        settings: data.notificationSettings,
        onSave: handlers.onSaveSettings,
        onSendTest: handlers.onSendTestNotification,
      })
    );

    // Chat 페이지
    this.registerPage(PAGES.CHAT,
      (await import('../components/ChatPage')).default,
      (data) => ({
        invoices: data.invoices,
        taxEvents: data.taxEvents,
      })
    );
  }
}

/**
 * 페이지 라우터 훅
 * 팩토리를 사용하여 페이지 컴포넌트를 동적으로 렌더링합니다.
 */
export const usePageRouter = (activePage: string, data: PageData, handlers: PageHandlers) => {
  const factory = PageRouterFactory.getInstance();
  
  const CurrentPageComponent = factory.getPageComponent(activePage);
  const currentPageProps = factory.createPageProps(activePage, data, handlers);

  if (!CurrentPageComponent) {
    console.warn(`Unknown page: ${activePage}`);
    return {
      component: null,
      props: {},
      isValid: false,
    };
  }

  return {
    component: CurrentPageComponent,
    props: currentPageProps,
    isValid: true,
  };
};
