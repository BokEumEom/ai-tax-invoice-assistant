import React from 'react';
import { Invoice, NotificationSettings } from '../types';
import { useAppOptimized } from '../hooks/useAppOptimized';
import { usePageRouter } from '../hooks/usePageRouter'; // Updated import path

interface PageRouterProps {
  invoices: Invoice[];
  notificationSettings: NotificationSettings;
  onViewDetails: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
  onSaveSettings: (settings: NotificationSettings) => void;
  onSendTestNotification: (webhookUrl: string) => void;
  onUploadClick: () => void;
}

/**
 * 페이지 라우터 컴포넌트
 * usePageRouter 훅을 사용하여 페이지별 컴포넌트를 동적으로 렌더링합니다.
 */
const PageRouter: React.FC<PageRouterProps> = ({
  invoices,
  notificationSettings,
  onViewDetails,
  onEdit,
  onDelete,
  onSaveSettings,
  onSendTestNotification,
  onUploadClick,
}) => {
  const { activePage, taxEvents } = useAppOptimized();

  // 페이지 라우터 훅 사용
  const { renderCurrentPage } = usePageRouter(
    activePage,
    { invoices, taxEvents, notificationSettings },
    {
      onViewDetails,
      onEdit,
      onDelete,
      onSaveSettings,
      onSendTestNotification,
      onUploadClick,
    }
  );

  // 현재 페이지 렌더링
  return renderCurrentPage();
};

export default PageRouter;
