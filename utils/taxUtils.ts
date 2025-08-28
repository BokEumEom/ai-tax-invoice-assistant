import { CURRENCY_FORMATS, DATE_FORMATS } from '../constants/appConstants';
import { Invoice, TaxEvent, TaxType } from '../types';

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
 * 세금유형별 납부기한 계산 (간이 규칙)
 * - VAT: 공급월 다음 달 25일
 * - WITHHOLDING: 지급월 다음달 10일
 * - EXEMPT: 납부기한 없음(null)
 * - ACQUISITION(취득세): 취득일로부터 60일
 * - PROPERTY(재산세): 과세기준월의 말일 기준 분납 가정 -> 다음달 15일 (데모)
 * - OTHER: 다음달 말일
 */
export const calculateDueDateByTaxType = (supplyDate: string, taxType?: TaxType): Date | null => {
  const base = new Date(supplyDate);
  if (isNaN(base.getTime())) return null;

  switch (taxType) {
    case TaxType.VAT:
      return new Date(base.getFullYear(), base.getMonth() + 1, 25);
    case TaxType.Withholding:
      return new Date(base.getFullYear(), base.getMonth() + 1, 10);
    case TaxType.Exempt:
      return null;
    case TaxType.Acquisition: {
      const d = new Date(base);
      d.setDate(d.getDate() + 60);
      return d;
    }
    case TaxType.Property:
      return new Date(base.getFullYear(), base.getMonth() + 1, 15);
    case TaxType.Other:
      return new Date(base.getFullYear(), base.getMonth() + 1, 0); // this month end; adjust to next month end
    default:
      return new Date(base.getFullYear(), base.getMonth() + 1, 25);
  }
};

/**
 * 세금 이벤트 생성
 */
export const createTaxEventFromInvoice = (invoice: Invoice): TaxEvent => {
  const dueDate = calculateDueDateByTaxType(invoice.supplyDate, (invoice as any).taxType) || calculateTaxFilingDueDate(invoice.supplyDate);
  
  return {
    id: `tax-${invoice.id}`,
    title: `${invoice.companyName} ${formatTaxTypeLabel((invoice as any).taxType)}`,
    date: dueDate,
    type: 'filing',
    description: `${invoice.companyName}의 ${formatTaxTypeLabel((invoice as any).taxType)} 납부/신고 마감일입니다.`,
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
 * 세금유형 라벨 포맷팅
 */
export const formatTaxTypeLabel = (taxType?: TaxType): string => {
  switch (taxType) {
    case TaxType.VAT:
      return '부가세';
    case TaxType.Withholding:
      return '원천세';
    case TaxType.Exempt:
      return '면세';
    default:
      return '미지정';
  }
};

/**
 * 세금유형 배지 색상 클래스
 */
export const getTaxTypeBadgeClasses = (taxType?: TaxType): string => {
  switch (taxType) {
    case TaxType.VAT:
      return 'bg-blue-100 text-blue-800';
    case TaxType.Withholding:
      return 'bg-purple-100 text-purple-800';
    case TaxType.Exempt:
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
};

/**
 * TaxEvent.type 로컬 라벨 반환
 */
export const formatEventTypeLabel = (type: TaxEvent['type']): string => {
  switch (type) {
    case 'filing':
      return '신고/납부';
    case 'settlement':
      return '정산';
    default:
      return String(type);
  }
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
