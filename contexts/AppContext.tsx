import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Invoice, TaxEvent, NotificationSettings, NotificationChannel } from '../types';

// 상태 타입 정의
interface AppState {
  activePage: 'dashboard' | 'invoices' | 'reports' | 'settings' | 'chat';
  invoices: Invoice[];
  currentInvoice: Partial<Invoice> | null;
  isLoadingOcr: boolean;
  isModalOpen: boolean;
  toast: { message: string; type: 'success' | 'error' } | null;
  viewingInvoice: Invoice | null;
  editingInvoice: Invoice | null;
  taxEvents: TaxEvent[];
  notificationSettings: NotificationSettings;
}

// 액션 타입 정의
type AppAction =
  | { type: 'SET_ACTIVE_PAGE'; payload: AppState['activePage'] }
  | { type: 'SET_INVOICES'; payload: Invoice[] }
  | { type: 'ADD_INVOICE'; payload: Invoice }
  | { type: 'UPDATE_INVOICE'; payload: Invoice }
  | { type: 'DELETE_INVOICE'; payload: string }
  | { type: 'SET_CURRENT_INVOICE'; payload: Partial<Invoice> | null }
  | { type: 'SET_LOADING_OCR'; payload: boolean }
  | { type: 'SET_MODAL_OPEN'; payload: boolean }
  | { type: 'SET_TOAST'; payload: { message: string; type: 'success' | 'error' } | null }
  | { type: 'SET_VIEWING_INVOICE'; payload: Invoice | null }
  | { type: 'SET_EDITING_INVOICE'; payload: Invoice | null }
  | { type: 'SET_TAX_EVENTS'; payload: TaxEvent[] }
  | { type: 'ADD_TAX_EVENT'; payload: TaxEvent }
  | { type: 'DELETE_TAX_EVENT'; payload: string }
  | { type: 'SET_NOTIFICATION_SETTINGS'; payload: NotificationSettings };

// 초기 상태
const initialState: AppState = {
  activePage: 'dashboard',
  invoices: [],
  currentInvoice: null,
  isLoadingOcr: false,
  isModalOpen: false,
  toast: null,
  viewingInvoice: null,
  editingInvoice: null,
  taxEvents: [],
  notificationSettings: {
    [NotificationChannel.Slack]: { enabled: false, timing: '', webhookUrl: '' },
    [NotificationChannel.Teams]: { enabled: false, timing: '', webhookUrl: '' },
    [NotificationChannel.Email]: { enabled: false, timing: '', webhookUrl: '' },
    [NotificationChannel.App]: { enabled: false, timing: '', webhookUrl: '' },
  },
};

// 리듀서
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_ACTIVE_PAGE':
      return { ...state, activePage: action.payload };
    
    case 'SET_INVOICES':
      return { ...state, invoices: action.payload };
    
    case 'ADD_INVOICE':
      return { ...state, invoices: [action.payload, ...state.invoices] };
    
    case 'UPDATE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.map(inv => 
          inv.id === action.payload.id ? action.payload : inv
        ),
      };
    
    case 'DELETE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.filter(inv => inv.id !== action.payload),
        viewingInvoice: state.viewingInvoice?.id === action.payload ? null : state.viewingInvoice,
      };
    
    case 'SET_CURRENT_INVOICE':
      return { ...state, currentInvoice: action.payload };
    
    case 'SET_LOADING_OCR':
      return { ...state, isLoadingOcr: action.payload };
    
    case 'SET_MODAL_OPEN':
      return { ...state, isModalOpen: action.payload };
    
    case 'SET_TOAST':
      return { ...state, toast: action.payload };
    
    case 'SET_VIEWING_INVOICE':
      return { ...state, viewingInvoice: action.payload };
    
    case 'SET_EDITING_INVOICE':
      return { ...state, editingInvoice: action.payload };
    
    case 'SET_TAX_EVENTS':
      return { ...state, taxEvents: action.payload };
    
    case 'ADD_TAX_EVENT':
      return { ...state, taxEvents: [...state.taxEvents, action.payload] };
    
    case 'DELETE_TAX_EVENT':
      return { ...state, taxEvents: state.taxEvents.filter(e => e.id !== action.payload) };
    
    case 'SET_NOTIFICATION_SETTINGS':
      return { ...state, notificationSettings: action.payload };
    
    default:
      return state;
  }
}

// Context 생성
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// Provider 컴포넌트
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
