import { useCallback } from 'react';
import { Invoice, TaxType } from '../types';
import { extractInvoiceData } from '../services/geminiService';
import { createTaxEventFromInvoice } from '../utils/taxUtils';
import { validateInvoice } from '../utils/validation';
import { useAppOptimized } from './useAppOptimized';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, CONFIRM_MESSAGES, PAGES } from '../constants/appConstants';

/**
 * 인보이스 관리 관련 비즈니스 로직을 담당하는 커스텀 훅
 */
export const useInvoiceManagement = () => {
  const {
    currentInvoice,
    editingInvoice,
    viewingInvoice,
    setCurrentInvoice,
    setEditingInvoice,
    setViewingInvoice,
    setModalOpen,
    setLoadingOcr,
    setToast,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    addTaxEvent,
    deleteTaxEvent,
    setActivePage,
  } = useAppOptimized();

  // 파일을 Base64로 변환
  const fileToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  }, []);

  // 파일 업로드 처리
  const handleFileUpload = useCallback(async (file: File) => {
    setLoadingOcr(true);
    setCurrentInvoice(null);
    
    try {
      const base64Data = await fileToBase64(file);
      const extractedData = await extractInvoiceData({ 
        name: file.name, 
        type: file.type, 
        data: base64Data 
      });
      
      setCurrentInvoice({
        fileName: file.name,
        fileData: base64Data,
        fileType: file.type,
        ...extractedData,
      });
    } catch (error) {
      console.error("Failed to extract invoice data", error);
      setToast({ 
        message: ERROR_MESSAGES.INVOICE.EXTRACTION_FAILED, 
        type: 'error' 
      });
      handleCancelOcr();
    } finally {
      setLoadingOcr(false);
    }
  }, [setLoadingOcr, setCurrentInvoice, setToast]);

  // OCR 결과 확인 및 저장
  const handleConfirmOcr = useCallback((invoiceDataFromTable: Omit<Invoice, 'id' | 'isVerified' | 'fileData' | 'fileType'>) => {
    // 검증 수행
    const validation = validateInvoice(invoiceDataFromTable);
    if (!validation.isValid) {
      setToast({ 
        message: `${ERROR_MESSAGES.INVOICE.VALIDATION_ERROR} ${validation.errors.join(', ')}`, 
        type: 'error' 
      });
      return;
    }

    if (editingInvoice) {
      // 기존 인보이스 수정
      const updatedInvoice: Invoice = {
        ...editingInvoice,
        ...invoiceDataFromTable,
        isVerified: true,
        taxType: invoiceDataFromTable.taxType || editingInvoice.taxType || TaxType.VAT,
      };
      updateInvoice(updatedInvoice);
      setToast({ message: SUCCESS_MESSAGES.INVOICE.UPDATED, type: 'success' });

      // 세금 이벤트 업데이트
      const newEvent = createTaxEventFromInvoice(updatedInvoice);
      addTaxEvent(newEvent);
    } else {
      // 새 인보이스 생성
      const newInvoice: Invoice = {
        id: new Date().toISOString(),
        ...invoiceDataFromTable,
        fileData: currentInvoice?.fileData || '',
        fileType: currentInvoice?.fileType || '',
        isVerified: true,
        taxType: invoiceDataFromTable.taxType || (currentInvoice as any)?.taxType || TaxType.VAT,
      };
      addInvoice(newInvoice);
    
      // 세금 이벤트 생성
      const newEvent = createTaxEventFromInvoice(newInvoice);
      addTaxEvent(newEvent);

      setToast({ message: SUCCESS_MESSAGES.INVOICE.CREATED, type: 'success' });
      setActivePage(PAGES.INVOICES);
    }
    handleCancelOcr();
  }, [editingInvoice, currentInvoice, updateInvoice, addInvoice, addTaxEvent, setToast, setActivePage]);
  
  // OCR 취소
  const handleCancelOcr = useCallback(() => {
    setCurrentInvoice(null);
    setModalOpen(false);
    setLoadingOcr(false);
    setEditingInvoice(null);
  }, [setCurrentInvoice, setModalOpen, setLoadingOcr, setEditingInvoice]);
  
  // 인보이스 수정 모드 진입
  const handleEditClick = useCallback((invoice: Invoice) => {
    setEditingInvoice(invoice);
    setCurrentInvoice(invoice);
    setModalOpen(true);
  }, [setEditingInvoice, setCurrentInvoice, setModalOpen]);
  
  // 인보이스 삭제
  const handleDeleteInvoice = useCallback((invoiceId: string) => {
    // 삭제할 인보이스 찾기
    const invoiceToDelete = currentInvoice?.id === invoiceId 
      ? currentInvoice 
      : editingInvoice?.id === invoiceId 
        ? editingInvoice 
        : viewingInvoice?.id === invoiceId 
          ? viewingInvoice 
          : null;

    if (!invoiceToDelete) {
      setToast({ message: ERROR_MESSAGES.INVOICE.NOT_FOUND, type: 'error' });
      return;
    }

    const confirmMessage = CONFIRM_MESSAGES.INVOICE_DELETE(invoiceToDelete.companyName);
    
    if (window.confirm(confirmMessage)) {
      deleteInvoice(invoiceId);
      deleteTaxEvent(`tax-${invoiceId}`);
      
      // 현재 보고 있거나 수정 중인 인보이스라면 정리
      if (viewingInvoice?.id === invoiceId) {
        setViewingInvoice(null);
      }
      if (editingInvoice?.id === invoiceId) {
        setEditingInvoice(null);
      }
      if (currentInvoice?.id === invoiceId) {
        setCurrentInvoice(null);
      }
      
      setToast({ message: SUCCESS_MESSAGES.INVOICE.DELETED, type: 'success' });
    }
  }, [currentInvoice, editingInvoice, viewingInvoice, deleteInvoice, deleteTaxEvent, setViewingInvoice, setEditingInvoice, setCurrentInvoice, setToast]);

  // 인보이스 상세 보기
  const handleViewInvoice = useCallback((invoice: Invoice) => {
    setViewingInvoice(invoice);
  }, [setViewingInvoice]);

  // 인보이스 상세 보기 닫기
  const handleCloseInvoiceView = useCallback(() => {
    setViewingInvoice(null);
  }, [setViewingInvoice]);

  // 업로드 모달 열기
  const handleOpenUploadModal = useCallback(() => {
    setModalOpen(true);
  }, [setModalOpen]);

  return {
    // 상태
    currentInvoice,
    editingInvoice,
    viewingInvoice,
    
    // 액션
    handleFileUpload,
    handleConfirmOcr,
    handleCancelOcr,
    handleEditClick,
    handleDeleteInvoice,
    handleViewInvoice,
    handleCloseInvoiceView,
    handleOpenUploadModal,
  };
};
