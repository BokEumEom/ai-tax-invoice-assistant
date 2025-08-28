import React, { useMemo, useCallback, useState } from 'react';
import { Invoice } from '../types';
import VirtualizedList from './VirtualizedList';
import OptimizedSearch from './OptimizedSearch';
import { formatCurrency, formatDate, formatTaxTypeLabel, getTaxTypeBadgeClasses, calculateDueDateByTaxType } from '../utils/taxUtils';
import Icon from './Icon';
import Button from './Button';

interface OptimizedInvoiceTableProps {
  invoices: Invoice[];
  onViewDetails: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
  className?: string;
}

/**
 * 성능 최적화된 인보이스 테이블 컴포넌트
 * 가상화와 메모이제이션을 활용하여 대량의 데이터를 효율적으로 렌더링합니다.
 */
const OptimizedInvoiceTable: React.FC<OptimizedInvoiceTableProps> = ({
  invoices,
  onViewDetails,
  onEdit,
  onDelete,
  className = '',
}) => {
  const [searchResults, setSearchResults] = useState<Invoice[]>(invoices);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Invoice;
    direction: 'asc' | 'desc';
  } | null>(null);

  // 정렬된 데이터 메모이제이션
  const sortedInvoices = useMemo(() => {
    if (!sortConfig) return searchResults;

    return [...searchResults].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [searchResults, sortConfig]);

  // 정렬 핸들러
  const handleSort = useCallback((key: keyof Invoice) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key, direction: 'asc' };
    });
  }, []);

  // 검색 결과 업데이트
  const handleSearch = useCallback((filteredItems: Invoice[], searchTerm: string) => {
    setSearchResults(filteredItems);
  }, []);

  // 테이블 헤더 렌더링
  const renderTableHeader = useCallback(() => (
    <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700 text-sm">
      <div className="col-span-2">
        <button
          onClick={() => handleSort('companyName')}
          className="flex items-center space-x-1 hover:text-gray-900"
        >
          <span>회사명</span>
          {sortConfig?.key === 'companyName' && (
            <Icon 
              name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'} 
              className="w-4 h-4" 
            />
          )}
        </button>
      </div>
      <div className="col-span-2">
        <button
          onClick={() => handleSort('supplyDate')}
          className="flex items-center space-x-1 hover:text-gray-900"
        >
          <span>공급일자</span>
          {sortConfig?.key === 'supplyDate' && (
            <Icon 
              name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'} 
              className="w-4 h-4" 
            />
          )}
        </button>
      </div>
      <div className="col-span-2">
        <span>납부기한</span>
      </div>
      <div className="col-span-2">
        <span>세금유형</span>
      </div>
      <div className="col-span-2">
        <button
          onClick={() => handleSort('supplyAmount')}
          className="flex items-center space-x-1 hover:text-gray-900"
        >
          <span>공급가액</span>
          {sortConfig?.key === 'supplyAmount' && (
            <Icon 
              name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'} 
              className="w-4 h-4" 
            />
          )}
        </button>
      </div>
      <div className="col-span-2">
        <button
          onClick={() => handleSort('taxAmount')}
          className="flex items-center space-x-1 hover:text-gray-900"
        >
          <span>세액</span>
          {sortConfig?.key === 'taxAmount' && (
            <Icon 
              name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'} 
              className="w-4 h-4" 
            />
          )}
        </button>
      </div>
      <div className="col-span-2">
        <button
          onClick={() => handleSort('totalAmount')}
          className="flex items-center space-x-1 hover:text-gray-900"
        >
          <span>합계</span>
          {sortConfig?.key === 'totalAmount' && (
            <Icon 
              name={sortConfig.direction === 'asc' ? 'chevron-up' : 'chevron-down'} 
              className="w-4 h-4" 
            />
          )}
        </button>
      </div>
      <div className="col-span-2 text-center">작업</div>
    </div>
  ), [sortConfig, handleSort]);

  // 테이블 행 렌더링
  const renderTableRow = useCallback((invoice: Invoice, index: number) => (
    <div 
      key={invoice.id} 
      className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <div className="col-span-2">
        <div className="font-medium text-gray-900">{invoice.companyName}</div>
        <div className="text-sm text-gray-500">{invoice.businessNumber}</div>
      </div>
      
      <div className="col-span-2">
        <div className="text-gray-900">{formatDate(invoice.supplyDate)}</div>
      </div>
      
      <div className="col-span-2">
        <div className="text-gray-900">
          {(() => {
            const d = calculateDueDateByTaxType(invoice.supplyDate, (invoice as any).taxType);
            return d ? formatDate(d) : '-';
          })()}
        </div>
      </div>

      <div className="col-span-2">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaxTypeBadgeClasses(invoice.taxType)}`}>
          {formatTaxTypeLabel(invoice.taxType)}
        </span>
      </div>
      
      <div className="col-span-2">
        <div className="text-right font-medium text-gray-900">
          {formatCurrency(invoice.supplyAmount)}
        </div>
      </div>
      
      <div className="col-span-2">
        <div className="text-right font-medium text-gray-900">
          {formatCurrency(invoice.taxAmount)}
        </div>
      </div>
      
      <div className="col-span-2">
        <div className="text-right font-bold text-gray-900">
          {formatCurrency(invoice.totalAmount)}
        </div>
      </div>
      
      <div className="col-span-2">
        <div className="flex items-center justify-center space-x-2">
          <Button
            onClick={() => onViewDetails(invoice)}
            variant="secondary"
            size="sm"
            icon={<Icon name="eye" className="w-4 h-4" />}
          >
            보기
          </Button>
          <Button
            onClick={() => onEdit(invoice)}
            variant="secondary"
            size="sm"
            icon={<Icon name="pencil" className="w-4 h-4" />}
          >
            수정
          </Button>
          <Button
            onClick={() => onDelete(invoice.id)}
            variant="danger"
            size="sm"
            icon={<Icon name="trash" className="w-4 h-4" />}
          >
            삭제
          </Button>
        </div>
      </div>
    </div>
  ), [onViewDetails, onEdit, onDelete]);

  // 테이블 통계 메모이제이션
  const tableStats = useMemo(() => {
    const totalAmount = sortedInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
    const totalTax = sortedInvoices.reduce((sum, invoice) => sum + invoice.taxAmount, 0);
    const averageAmount = sortedInvoices.length > 0 ? totalAmount / sortedInvoices.length : 0;
    
    return {
      totalInvoices: sortedInvoices.length,
      totalAmount,
      totalTax,
      averageAmount,
    };
  }, [sortedInvoices]);

  return (
    <div className={`optimized-invoice-table ${className}`}>
      {/* 검색 컴포넌트 */}
      <OptimizedSearch
        items={invoices}
        searchKeys={['companyName', 'businessNumber', 'supplyDate']}
        placeholder="회사명, 사업자번호, 공급일자로 검색..."
        onSearch={handleSearch}
        renderItem={renderTableRow}
        debounceDelay={300}
        minSearchLength={2}
        className="mb-6"
      />

      {/* 테이블 통계 */}
      <div className="mb-4 grid grid-cols-4 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-sm font-medium text-blue-600">총 계산서</div>
          <div className="text-2xl font-bold text-blue-900">{tableStats.totalInvoices.toLocaleString()}</div>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="text-sm font-medium text-green-600">총 공급가액</div>
          <div className="text-2xl font-bold text-green-900">{formatCurrency(tableStats.totalAmount)}</div>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <div className="text-sm font-medium text-purple-600">총 세액</div>
          <div className="text-2xl font-bold text-purple-900">{formatCurrency(tableStats.totalTax)}</div>
        </div>
        <div className="p-4 bg-orange-50 rounded-lg">
          <div className="text-sm font-medium text-orange-600">평균 금액</div>
          <div className="text-2xl font-bold text-orange-900">{formatCurrency(tableStats.averageAmount)}</div>
        </div>
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {renderTableHeader()}
        
        {sortedInvoices.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Icon name="document-text" className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-lg font-medium">계산서가 없습니다</p>
            <p className="text-sm">새로운 계산서를 추가해보세요.</p>
          </div>
        ) : (
          <VirtualizedList
            items={sortedInvoices}
            itemHeight={80}
            containerHeight={600}
            overscan={5}
            renderItem={renderTableRow}
          />
        )}
      </div>
    </div>
  );
};

export default OptimizedInvoiceTable;
