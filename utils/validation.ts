import { VALIDATION_CONSTANTS, ERROR_MESSAGES } from '../constants/appConstants';
import { Invoice } from '../types';

// 검증 결과 타입
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * 회사명 검증
 */
export const validateCompanyName = (value: string): string[] => {
  const errors: string[] = [];
  
  if (!value || value.trim().length === 0) {
    errors.push('거래처명은 필수입니다.');
  } else if (value.trim().length < VALIDATION_CONSTANTS.COMPANY_NAME.MIN_LENGTH) {
    errors.push(`거래처명은 최소 ${VALIDATION_CONSTANTS.COMPANY_NAME.MIN_LENGTH}자 이상이어야 합니다.`);
  } else if (value.trim().length > VALIDATION_CONSTANTS.COMPANY_NAME.MAX_LENGTH) {
    errors.push(`거래처명은 최대 ${VALIDATION_CONSTANTS.COMPANY_NAME.MAX_LENGTH}자까지 입력 가능합니다.`);
  }
  
  return errors;
};

/**
 * 공급일 검증
 */
export const validateSupplyDate = (value: string): string[] => {
  const errors: string[] = [];
  
  if (!value) {
    errors.push('공급일은 필수입니다.');
    return errors;
  }
  
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    errors.push('올바른 날짜 형식이 아닙니다.');
    return errors;
  }
  
  const now = new Date();
  if (date > now) {
    errors.push('공급일은 오늘 이전이어야 합니다.');
  }
  
  // 과거 최대 연도 제한 확인
  const maxYearsBack = new Date();
  maxYearsBack.setFullYear(maxYearsBack.getFullYear() - VALIDATION_CONSTANTS.DATE.MAX_YEARS_BACK);
  
  if (date < maxYearsBack) {
    errors.push(`공급일은 ${VALIDATION_CONSTANTS.DATE.MAX_YEARS_BACK}년 이내여야 합니다.`);
  }
  
  return errors;
};

/**
 * 금액 검증
 */
export const validateAmount = (value: number, fieldName: string): string[] => {
  const errors: string[] = [];
  
  if (value === undefined || value === null) {
    errors.push(`${fieldName}은(는) 필수입니다.`);
    return errors;
  }
  
  if (!Number.isFinite(value)) {
    errors.push(`${fieldName}은(는) 유효한 숫자여야 합니다.`);
    return errors;
  }
  
  if (value < VALIDATION_CONSTANTS.AMOUNT.MIN) {
    errors.push(`${fieldName}은(는) ${VALIDATION_CONSTANTS.AMOUNT.MIN} 이상이어야 합니다.`);
  }
  
  if (value > VALIDATION_CONSTANTS.AMOUNT.MAX) {
    errors.push(`${fieldName}은(는) ${VALIDATION_CONSTANTS.AMOUNT.MAX} 이하여야 합니다.`);
  }
  
  return errors;
};

/**
 * 부가세 검증 (공급가액의 10% ± 허용 오차)
 */
export const validateTaxAmount = (taxAmount: number, supplyAmount: number): string[] => {
  const errors: string[] = [];
  
  if (taxAmount === undefined || taxAmount === null) {
    errors.push('세액은 필수입니다.');
    return errors;
  }
  
  // 세금 계산: 공급가액 × 10% (일반적으로 내림 사용)
  const expectedTaxAmount = Math.floor(supplyAmount * 0.1);
  
  // 허용 오차 내에 있는지 확인 (10원 허용 오차)
  if (Math.abs(taxAmount - expectedTaxAmount) > 10) {
    // 더 자세한 오류 메시지 제공
    const difference = Math.abs(taxAmount - expectedTaxAmount);
    errors.push(
      `세액이 공급가액의 10%와 일치하지 않습니다. ` +
      `공급가액: ${supplyAmount.toLocaleString()}원, ` +
      `예상 세액: ${expectedTaxAmount.toLocaleString()}원, ` +
      `입력된 세액: ${taxAmount.toLocaleString()}원, ` +
      `차이: ${difference.toLocaleString()}원`
    );
  }
  
  return errors;
};

/**
 * 총액 검증 (공급가액 + 세액)
 */
export const validateTotalAmount = (totalAmount: number, supplyAmount: number, taxAmount: number): string[] => {
  const errors: string[] = [];
  
  if (totalAmount === undefined || totalAmount === null) {
    errors.push('총액은 필수입니다.');
    return errors;
  }
  
  const expectedTotal = supplyAmount + taxAmount;
  
  if (totalAmount !== expectedTotal) {
    errors.push(`총액이 공급가액과 세액의 합계와 일치하지 않습니다. 예상 총액: ${expectedTotal.toLocaleString()}원`);
  }
  
  return errors;
};

/**
 * 전체 인보이스 검증
 */
export const validateInvoice = (invoice: Partial<Invoice>): ValidationResult => {
  const errors: string[] = [];
  
  // 각 필드별 검증
  errors.push(...validateCompanyName(invoice.companyName || ''));
  errors.push(...validateSupplyDate(invoice.supplyDate || ''));
  errors.push(...validateAmount(invoice.supplyAmount || 0, '공급가액'));
  errors.push(...validateAmount(invoice.taxAmount || 0, '세액'));
  errors.push(...validateAmount(invoice.totalAmount || 0, '총액'));
  
  // 관계 검증
  if (invoice.supplyAmount && invoice.taxAmount) {
    errors.push(...validateTaxAmount(invoice.taxAmount, invoice.supplyAmount));
  }
  
  if (invoice.supplyAmount && invoice.taxAmount && invoice.totalAmount) {
    errors.push(...validateTotalAmount(invoice.totalAmount, invoice.supplyAmount, invoice.taxAmount));
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * 실시간 검증 (사용자 입력 중)
 */
export const validateFieldInRealTime = (
  fieldName: keyof Invoice, 
  value: any, 
  invoice: Partial<Invoice>
): string[] => {
  switch (fieldName) {
    case 'companyName':
      return validateCompanyName(value);
    case 'supplyDate':
      return validateSupplyDate(value);
    case 'supplyAmount':
      return validateAmount(value, '공급가액');
    case 'taxAmount':
      const taxErrors = validateAmount(value, '세액');
      if (invoice.supplyAmount && taxErrors.length === 0) {
        taxErrors.push(...validateTaxAmount(value, invoice.supplyAmount));
      }
      return taxErrors;
    case 'totalAmount':
      return validateAmount(value, '총액');
    default:
      return [];
  }
};
