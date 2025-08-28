import { CURRENCY_FORMATS, DATE_FORMATS } from '../constants/appConstants';
import { Invoice, TaxEvent } from '../types';

/**
 * 공급일로부터 세금 신고 마감일 계산
 * 실제 세금 신고 일정에 맞게 조정 필요
 */
export const calculateTaxFilingDueDate = (supplyDate: string): Date => {
  const date = new Date(supplyDate);
  if (isNaN(date.getTime())) {
    throw new Error('Invalid supply date');
  }
  
  // 실제 세금 신고 일정에 맞게 조정 필요
  // 현재는 공급월 다음 달 25일로 설정 (예시)
  const dueDate = new Date(
    date.getFullYear(), 
    date.getMonth() + 1, 
    25
  );
  
  return dueDate;
};

/**
 * 세금 이벤트 생성
 */
export const createTaxEventFromInvoice = (invoice: Invoice): TaxEvent => {
  const dueDate = calculateTaxFilingDueDate(invoice.supplyDate);
  
  return {
    id: `tax-${invoice.id}`,
    title: `${invoice.companyName} 부가세`,
    date: dueDate,
    type: 'filing',
    description: `${invoice.companyName}의 부가세 신고 마감일입니다.`,
    amount: invoice.taxAmount,
  };
};

/**
 * 부가세 계산
 * 실제 세율에 맞게 조정 필요
 */
export const calculateTaxAmount = (supplyAmount: number): number => {
  // 실제 세율에 맞게 조정 필요 (현재는 10%로 설정)
  return Math.floor(supplyAmount * 0.1);
};

/**
 * 총액 계산
 */
export const calculateTotalAmount = (supplyAmount: number, taxAmount: number): number => {
  return supplyAmount + taxAmount;
};

/**
 * 금액 포맷팅 (한국어)
 */
export const formatCurrency = (amount: number): string => {
  return amount.toLocaleString(CURRENCY_FORMATS.LOCALE);
};

/**
 * 날짜 포맷팅 (한국어)
 */
export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Date';
  }
  
  return dateObj.toLocaleDateString(
    DATE_FORMATS.KOREAN, 
    DATE_FORMATS.KOREAN_OPTIONS
  );
};

/**
 * 이번 달 계산서 필터링
 */
export const filterInvoicesByCurrentMonth = (invoices: Invoice[]): Invoice[] => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  return invoices.filter(invoice => {
    const invoiceDate = new Date(invoice.supplyDate);
    return invoiceDate.getMonth() === currentMonth && 
           invoiceDate.getFullYear() === currentYear;
  });
};

/**
 * 다가오는 세금 이벤트 필터링
 */
export const filterUpcomingTaxEvents = (events: TaxEvent[]): TaxEvent[] => {
  const now = new Date();
  return events.filter(event => event.date > now);
};
