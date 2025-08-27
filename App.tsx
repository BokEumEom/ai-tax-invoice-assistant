

import React, { useState, useCallback, useMemo } from 'react';
import { Invoice, TaxEvent, NotificationSettings, NotificationChannel } from './types';
import { extractInvoiceData } from './services/geminiService';
import { sendTestTeamsNotification } from './services/notificationService';


import FileUpload from './components/FileUpload';
import OcrResultTable from './components/OcrResultTable';
import Icon from './components/Icon';
import Modal from './components/Modal';
import Toast from './components/Toast';
import Button from './components/Button';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ReportsPage from './components/ReportPreview';
import InvoicesPage from './components/InvoicesPage';
import SettingsPage from './components/SettingsPage';
import ChatPage from './components/ChatPage';
import InvoiceDetailsModal from './components/InvoiceDetailsModal';


export type Page = 'dashboard' | 'invoices' | 'reports' | 'settings' | 'chat';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentInvoice, setCurrentInvoice] = useState<Partial<Invoice> | null>(null);
  const [isLoadingOcr, setIsLoadingOcr] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const [taxEvents, setTaxEvents] = useState<TaxEvent[]>([
    { id: '1', title: '1분기 부가세 신고', date: new Date(2024, 3, 25), type: 'filing' },
    { id: '2', title: '종합소득세 신고', date: new Date(2024, 4, 31), type: 'filing' },
  ]);

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    [NotificationChannel.Slack]: { enabled: true, timing: '3일 전' },
    [NotificationChannel.Teams]: { enabled: false, timing: '1일 전', webhookUrl: '' },
    [NotificationChannel.Email]: { enabled: true, timing: '1주일 전' },
    [NotificationChannel.App]: { enabled: true, timing: '마감일 당일' },
  });

  const handleOpenUploadModal = () => {
    setIsModalOpen(true);
  };

  const handleFileUpload = useCallback(async (file: File) => {
    setIsLoadingOcr(true);
    setCurrentInvoice(null);
    
    try {
      const base64Data = await fileToBase64(file);
      const extractedData = await extractInvoiceData({ name: file.name, type: file.type, data: base64Data });
      setCurrentInvoice({
        fileName: file.name,
        fileData: base64Data,
        fileType: file.type,
        ...extractedData,
      });
    } catch (error) {
      console.error("Failed to extract invoice data", error);
      setToast({ message: '데이터 추출에 실패했습니다.', type: 'error' });
      handleCancelOcr();
    } finally {
      setIsLoadingOcr(false);
    }
  }, []);

  const handleConfirmOcr = (invoiceDataFromTable: Omit<Invoice, 'id' | 'isVerified' | 'fileData' | 'fileType'>) => {
    if (editingInvoice) {
      const updatedInvoice: Invoice = {
        ...editingInvoice,
        ...invoiceDataFromTable,
        isVerified: true,
      };
      setInvoices(prev => prev.map(inv => inv.id === editingInvoice.id ? updatedInvoice : inv));
      setToast({ message: '인보이스가 수정되었습니다.', type: 'success' });

      const supplyDate = new Date(updatedInvoice.supplyDate);
      if (!isNaN(supplyDate.getTime())) {
          const dueDate = new Date(supplyDate.getFullYear(), supplyDate.getMonth() + 1, 25);
          const newEvent: TaxEvent = {
              id: `tax-${updatedInvoice.id}`,
              title: `${updatedInvoice.companyName} 부가세`,
              date: dueDate,
              type: 'filing'
          };
          setTaxEvents(prev => [...prev.filter(e => e.id !== `tax-${updatedInvoice.id}`), newEvent]);
      }
    } else {
      const newInvoice: Invoice = {
        id: new Date().toISOString(),
        ...invoiceDataFromTable,
        fileData: currentInvoice?.fileData || '',
        fileType: currentInvoice?.fileType || '',
        isVerified: true,
      };
      setInvoices(prev => [newInvoice, ...prev]);
    
      const supplyDate = new Date(newInvoice.supplyDate);
      if (!isNaN(supplyDate.getTime())) {
          const dueDate = new Date(supplyDate.getFullYear(), supplyDate.getMonth() + 1, 25);
          const newEvent: TaxEvent = {
              id: `tax-${newInvoice.id}`,
              title: `${newInvoice.companyName} 부가세`,
              date: dueDate,
              type: 'filing'
          };
          setTaxEvents(prev => [...prev, newEvent]);
      }

      setToast({ message: '인보이스가 성공적으로 처리되었습니다.', type: 'success' });
      setActivePage('invoices');
    }
    handleCancelOcr();
  };
  
  const handleCancelOcr = () => {
    setCurrentInvoice(null);
    setIsModalOpen(false);
    setIsLoadingOcr(false);
    setEditingInvoice(null);
  };

  const handleEditClick = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setCurrentInvoice(invoice);
    setIsModalOpen(true);
  };
  
  const handleDeleteInvoice = useCallback((invoiceId: string) => {
    const invoiceToDelete = invoices.find(inv => inv.id === invoiceId);
    if (!invoiceToDelete) {
      setToast({ message: '오류: 삭제할 인보이스를 찾을 수 없습니다.', type: 'error' });
      return;
    }

    const confirmMessage = `'${invoiceToDelete.companyName}'의 계산서를 삭제하시겠습니까? 연관된 세금 신고 일정도 함께 삭제됩니다. 이 작업은 되돌릴 수 없습니다.`;
    if (window.confirm(confirmMessage)) {
        setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
        setTaxEvents(prev => prev.filter(e => e.id !== `tax-${invoiceId}`));
        if (viewingInvoice?.id === invoiceId) {
            setViewingInvoice(null);
        }
        setToast({ message: '인보이스가 삭제되었습니다.', type: 'success' });
    }
  }, [invoices, viewingInvoice]);
  
  const handleSaveSettings = (newSettings: NotificationSettings) => {
    setNotificationSettings(newSettings);
    setToast({ message: '알림 설정이 저장되었습니다.', type: 'success' });
  };
  
  const handleSendTestNotification = async (webhookUrl: string) => {
    if (!webhookUrl) {
      setToast({ message: 'Teams 웹훅 URL을 먼저 입력해주세요.', type: 'error' });
      return;
    }
    
    const result = await sendTestTeamsNotification(webhookUrl);
    setToast({
      message: result.message,
      type: result.success ? 'success' : 'error',
    });
  };

  const pageTitle = useMemo(() => {
    switch (activePage) {
        case 'dashboard': return '대시보드';
        case 'invoices': return '전체 계산서';
        case 'reports': return '월별 리포트';
        case 'settings': return '설정';
        case 'chat': return 'AI 비서와 대화';
        default: return 'AI 세금계산서 비서';
    }
  }, [activePage]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800 flex">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex-1 flex flex-col">
          <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-20 border-b border-gray-200">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <h1 className="text-xl font-bold text-slate-900">{pageTitle}</h1>
                    <Button onClick={handleOpenUploadModal} icon={<Icon name="upload" className="w-5 h-5"/>}>
                      새 계산서 추가
                    </Button>
                </div>
            </div>
          </header>

          <main className="flex-1 max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8 w-full">
            {activePage === 'dashboard' && <Dashboard events={taxEvents} invoices={invoices} onUploadClick={handleOpenUploadModal} />}
            {activePage === 'invoices' && <InvoicesPage invoices={invoices} onViewDetails={setViewingInvoice} onEdit={handleEditClick} onDelete={handleDeleteInvoice} />}
            {activePage === 'reports' && <ReportsPage invoices={invoices} />}
            {activePage === 'settings' && <SettingsPage settings={notificationSettings} onSave={handleSaveSettings} onSendTest={handleSendTestNotification} />}
            {activePage === 'chat' && <ChatPage invoices={invoices} taxEvents={taxEvents} />}
          </main>
      </div>


      <Modal isOpen={isModalOpen} onClose={handleCancelOcr} title={editingInvoice ? "계산서 수정" : "OCR 결과 확인"}>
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

      {viewingInvoice && (
        <InvoiceDetailsModal
            invoice={viewingInvoice}
            onClose={() => setViewingInvoice(null)}
            onEdit={(invoice) => {
                setViewingInvoice(null);
                handleEditClick(invoice);
            }}
            onDelete={handleDeleteInvoice}
        />
      )}
    </div>
  );
};

export default App;