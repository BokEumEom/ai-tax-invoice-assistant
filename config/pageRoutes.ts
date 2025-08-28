import React from 'react';
import { Invoice, NotificationSettings, TaxEvent } from '../types';

// 지연 로딩을 위한 컴포넌트들 - 상대 경로 사용
const Dashboard = React.lazy(() => import('../components/OptimizedDashboard'));
const InvoicesPage = React.lazy(() => import('../components/InvoicesPage'));
const ReportsPage = React.lazy(() => import('../components/ReportPreview'));
const SettingsPage = React.lazy(() => import('../components/SettingsPage'));
const ChatPage = React.lazy(() => import('../components/ChatPage'));
const PerformanceExample = React.lazy(() => import('../components/PerformanceOptimizationExample'));

// 페이지 라우트 설정
export const PAGE_ROUTES = {
  dashboard: {
    component: Dashboard,
    getProps: (data: { invoices: Invoice[]; taxEvents: TaxEvent[]; notificationSettings: NotificationSettings }) => ({
      invoices: data.invoices,
      taxEvents: data.taxEvents,
    }),
  },
  invoices: {
    component: InvoicesPage,
    getProps: (data: { invoices: Invoice[]; taxEvents: TaxEvent[]; notificationSettings: NotificationSettings }, handlers: any) => ({
      invoices: data.invoices,
      onViewDetails: handlers.onViewDetails,
      onEdit: handlers.onEdit,
      onDelete: handlers.onDelete,
    }),
  },
  reports: {
    component: ReportsPage,
    getProps: (data: { invoices: Invoice[]; taxEvents: TaxEvent[]; notificationSettings: NotificationSettings }) => ({
      invoices: data.invoices,
      taxEvents: data.taxEvents,
    }),
  },
  settings: {
    component: SettingsPage,
    getProps: (data: { invoices: Invoice[]; taxEvents: TaxEvent[]; notificationSettings: NotificationSettings }, handlers: any) => ({
      notificationSettings: data.notificationSettings,
      onSaveSettings: handlers.onSaveSettings,
      onSendTestNotification: handlers.onSendTestNotification,
    }),
  },
  chat: {
    component: ChatPage,
    getProps: (data: { invoices: Invoice[]; taxEvents: TaxEvent[]; notificationSettings: NotificationSettings }) => ({
      invoices: data.invoices,
      taxEvents: data.taxEvents,
    }),
  },
  performance: {
    component: PerformanceExample,
    getProps: () => ({}),
  },
} as const;

// 페이지 메타데이터
export const PAGE_METADATA = {
  dashboard: {
    title: '대시보드',
    description: '계산서 및 세금 이벤트 현황을 한눈에 확인하세요',
    icon: 'chart-bar',
    requiresAuth: false,
  },
  invoices: {
    title: '전체 계산서',
    description: '등록된 모든 계산서를 관리하고 검색하세요',
    icon: 'document-text',
    requiresAuth: false,
  },
  reports: {
    title: '월별 리포트',
    description: '월별 세금 신고 현황과 통계를 확인하세요',
    icon: 'chart-pie',
    requiresAuth: false,
  },
  settings: {
    title: '설정',
    description: '알림 설정 및 애플리케이션 환경을 구성하세요',
    icon: 'cog',
    requiresAuth: false,
  },
  chat: {
    title: 'AI 비서와 대화',
    description: 'AI 비서와 대화하여 세금 관련 질문을 해결하세요',
    icon: 'chat-bubble-left-right',
    requiresAuth: false,
  },
  performance: {
    title: '성능 최적화 예시',
    description: '다양한 성능 최적화 기법의 사용법을 확인하세요',
    icon: 'bolt',
    requiresAuth: false,
  },
} as const;

// 페이지 권한 설정
export const PAGE_PERMISSIONS = {
  dashboard: {
    canView: true,
    canEdit: false,
    canDelete: false,
  },
  invoices: {
    canView: true,
    canEdit: true,
    canDelete: true,
  },
  reports: {
    canView: true,
    canEdit: false,
    canDelete: false,
  },
  settings: {
    canView: true,
    canEdit: true,
    canDelete: false,
  },
  chat: {
    canView: true,
    canEdit: false,
    canDelete: false,
  },
  performance: {
    canView: true,
    canEdit: false,
    canDelete: false,
  },
} as const;

// 페이지 네비게이션 설정
export const PAGE_NAVIGATION = {
  dashboard: {
    showInSidebar: true,
    order: 1,
    showInBreadcrumb: true,
  },
  invoices: {
    showInSidebar: true,
    order: 2,
    showInBreadcrumb: true,
  },
  reports: {
    showInSidebar: true,
    order: 3,
    showInBreadcrumb: true,
  },
  settings: {
    showInSidebar: true,
    order: 4,
    showInBreadcrumb: true,
  },
  chat: {
    showInSidebar: true,
    order: 5,
    showInBreadcrumb: true,
  },
  performance: {
    showInSidebar: false, // 사이드바에 표시하지 않음 (개발용)
    order: 999,
    showInBreadcrumb: false,
  },
} as const;
