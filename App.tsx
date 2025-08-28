

import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { useAppOptimized } from './hooks/useAppOptimized';
import { useInvoiceManagement } from './hooks/useInvoiceManagement';
import { useSettingsManagement } from './hooks/useSettingsManagement';
import { useUIState } from './hooks/useUIState';
import { UI_CONSTANTS } from './constants/appConstants';
import AdvancedErrorBoundary from './components/AdvancedErrorBoundary';
import FileUpload from './components/FileUpload';
import OcrResultTable from './components/OcrResultTable';
import Icon from './components/Icon';
import Modal from './components/Modal';
import Toast from './components/Toast';
import Button from './components/Button';
import Sidebar from './components/Sidebar';
import PageRouter from './components/PageRouter';
import InvoiceDetailsModal from './components/InvoiceDetailsModal';

/**
 * 메인 앱 컴포넌트의 내용
 */
const AppContent: React.FC = () => {
  // 기본 상태와 액션
  const {
    activePage,
    invoices,
    isLoadingOcr,
    isModalOpen,
    toast,
    setActivePage,
    setToast,
  } = useAppOptimized();

  // 비즈니스 로직 훅들
  const {
    currentInvoice,
    editingInvoice,
    viewingInvoice,
    handleFileUpload,
    handleConfirmOcr,
    handleCancelOcr,
    handleEditClick,
    handleDeleteInvoice,
    handleViewInvoice,
    handleCloseInvoiceView,
    handleOpenUploadModal,
  } = useInvoiceManagement();

  const {
    notificationSettings,
    handleSaveSettings,
    handleSendTestNotification,
  } = useSettingsManagement();

  // UI 상태
  const { pageTitle } = useUIState();

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800 flex">
      {/* 토스트 알림 */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
      
      {/* 사이드바 */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
      />

      {/* 메인 콘텐츠 */}
      <div className="flex-1 flex flex-col">
        {/* 헤더 */}
        <header className={`bg-white/80 backdrop-blur-lg shadow-sm ${UI_CONSTANTS.STICKY_TOP} z-${UI_CONSTANTS.Z_INDEX.HEADER} border-b border-gray-200`}>
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`flex items-center justify-between ${UI_CONSTANTS.HEADER_HEIGHT}`}>
              <h1 className="text-xl font-bold text-slate-900">{pageTitle}</h1>
              <Button 
                onClick={handleOpenUploadModal} 
                icon={<Icon name="upload" className="w-5 h-5"/>}
              >
                새 계산서 추가
              </Button>
            </div>
          </div>
        </header>

        {/* 메인 콘텐츠 영역 */}
        <main className="flex-1 max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8 w-full">
          <PageRouter 
            invoices={invoices}
            notificationSettings={notificationSettings}
            onViewDetails={handleViewInvoice}
            onEdit={handleEditClick}
            onDelete={handleDeleteInvoice}
            onSaveSettings={handleSaveSettings}
            onSendTestNotification={handleSendTestNotification}
            onUploadClick={handleOpenUploadModal}
          />
        </main>
      </div>

      {/* 파일 업로드/OCR 결과 모달 */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCancelOcr} 
        title={editingInvoice ? "계산서 수정" : "OCR 결과 확인"}
        maxWidth={UI_CONSTANTS.MODAL_MAX_WIDTH}
      >
        {!currentInvoice && !isLoadingOcr && (
          <div className="p-6">
            <FileUpload onFileUpload={handleFileUpload} />
          </div>
        )}
        {(currentInvoice || isLoadingOcr) && (
          <OcrResultTable 
            invoice={currentInvoice || {}} 
            onSave={handleConfirmOcr}
            onCancel={handleCancelOcr}
            isLoading={isLoadingOcr}
          />
        )}
      </Modal>

      {/* 인보이스 상세 보기 모달 */}
      {viewingInvoice && (
        <InvoiceDetailsModal
          invoice={viewingInvoice}
          onClose={handleCloseInvoiceView}
          onEdit={(invoice) => {
            handleCloseInvoiceView();
            handleEditClick(invoice);
          }}
          onDelete={handleDeleteInvoice}
        />
      )}
    </div>
  );
};

/**
 * 앱의 루트 컴포넌트
 */
const App: React.FC = () => {
  return (
    <AdvancedErrorBoundary
      showDetails={process.env.NODE_ENV === 'development'}
      enableRetry={true}
      enableReport={true}
      onError={(error, errorInfo) => {
        // 에러 발생 시 추가 처리 로직
        console.error('App Error Boundary caught error:', error, errorInfo);
      }}
    >
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AdvancedErrorBoundary>
  );
};

export default App;