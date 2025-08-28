import { useMemo, useCallback } from 'react';
import { useApp } from '../contexts/AppContext';
import { filterInvoicesByCurrentMonth, filterUpcomingTaxEvents } from '../utils/taxUtils';

/**
 * 성능 최적화된 앱 상태 훅
 */
export const useAppOptimized = () => {
  const { state, dispatch } = useApp();

  // 계산된 값들을 메모이제이션
  const upcomingEvents = useMemo(() => 
    filterUpcomingTaxEvents(state.taxEvents).length, 
    [state.taxEvents]
  );

  const verifiedInvoicesCount = useMemo(() => 
    state.invoices.filter(inv => inv.isVerified).length, 
    [state.invoices]
  );

  const totalAmountThisMonth = useMemo(() => {
    const currentMonthInvoices = filterInvoicesByCurrentMonth(state.invoices);
    return currentMonthInvoices
      .filter(inv => inv.isVerified)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
  }, [state.invoices]);

  const currentMonthInvoices = useMemo(() => 
    filterInvoicesByCurrentMonth(state.invoices), 
    [state.invoices]
  );

  // 액션들을 메모이제이션
  const setActivePage = useCallback((page: typeof state.activePage) => {
    dispatch({ type: 'SET_ACTIVE_PAGE', payload: page });
  }, [dispatch]);

  const setModalOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: 'SET_MODAL_OPEN', payload: isOpen });
  }, [dispatch]);

  const setCurrentInvoice = useCallback((invoice: Partial<typeof state.currentInvoice>) => {
    dispatch({ type: 'SET_CURRENT_INVOICE', payload: invoice });
  }, [dispatch]);

  const setLoadingOcr = useCallback((isLoading: boolean) => {
    dispatch({ type: 'SET_LOADING_OCR', payload: isLoading });
  }, [dispatch]);

  const setToast = useCallback((toast: typeof state.toast) => {
    dispatch({ type: 'SET_TOAST', payload: toast });
  }, [dispatch]);

  const setViewingInvoice = useCallback((invoice: typeof state.viewingInvoice) => {
    dispatch({ type: 'SET_VIEWING_INVOICE', payload: invoice });
  }, [dispatch]);

  const setEditingInvoice = useCallback((invoice: typeof state.editingInvoice) => {
    dispatch({ type: 'SET_EDITING_INVOICE', payload: invoice });
  }, [dispatch]);

  const addInvoice = useCallback((invoice: typeof state.invoices[0]) => {
    dispatch({ type: 'ADD_INVOICE', payload: invoice });
  }, [dispatch]);

  const updateInvoice = useCallback((invoice: typeof state.invoices[0]) => {
    dispatch({ type: 'UPDATE_INVOICE', payload: invoice });
  }, [dispatch]);

  const deleteInvoice = useCallback((invoiceId: string) => {
    dispatch({ type: 'DELETE_INVOICE', payload: invoiceId });
  }, [dispatch]);

  const addTaxEvent = useCallback((event: typeof state.taxEvents[0]) => {
    dispatch({ type: 'ADD_TAX_EVENT', payload: event });
  }, [dispatch]);

  const deleteTaxEvent = useCallback((eventId: string) => {
    dispatch({ type: 'DELETE_TAX_EVENT', payload: eventId });
  }, [dispatch]);

  const setNotificationSettings = useCallback((settings: typeof state.notificationSettings) => {
    dispatch({ type: 'SET_NOTIFICATION_SETTINGS', payload: settings });
  }, [dispatch]);

  return {
    // 상태
    ...state,
    
    // 계산된 값들
    upcomingEvents,
    verifiedInvoicesCount,
    totalAmountThisMonth,
    currentMonthInvoices,
    
    // 액션들
    setActivePage,
    setModalOpen,
    setCurrentInvoice,
    setLoadingOcr,
    setToast,
    setViewingInvoice,
    setEditingInvoice,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    addTaxEvent,
    deleteTaxEvent,
    setNotificationSettings,
  };
};
