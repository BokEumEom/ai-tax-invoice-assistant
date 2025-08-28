
import React from 'react';
import { Invoice } from '../types';
import { formatTaxTypeLabel, getTaxTypeBadgeClasses, formatDate, calculateDueDateByTaxType } from '../utils/taxUtils';
import Card from './Card';
import Icon from './Icon';

interface InvoicesPageProps {
  invoices: Invoice[];
  onViewDetails: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
}

const InvoicesPage: React.FC<InvoicesPageProps> = ({ invoices, onViewDetails, onEdit, onDelete }) => {
  return (
    <Card>
      <div className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4">전체 계산서 내역</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">거래처명</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">공급일</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">납부기한</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">세금유형</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">총액</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">작업</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.length > 0 ? invoices.map((invoice) => (
                <tr key={invoice.id} onClick={() => onViewDetails(invoice)} className="group even:bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 group-hover:text-blue-600">{invoice.companyName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(invoice.supplyDate)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{
                    (() => {
                      const d = calculateDueDateByTaxType(invoice.supplyDate, (invoice as any).taxType);
                      return d ? formatDate(d) : '-';
                    })()
                  }</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaxTypeBadgeClasses(invoice.taxType)}`}>
                      {formatTaxTypeLabel(invoice.taxType)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right font-semibold">{invoice.totalAmount.toLocaleString('ko-KR')} 원</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    {invoice.isVerified ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <Icon name="check" className="w-4 h-4 mr-1"/>
                        확인됨
                      </span>
                    ) : (
                       <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        확인 필요
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center space-x-2">
                        <button
                            onClick={() => onEdit(invoice)}
                            aria-label={`Edit invoice from ${invoice.companyName}`}
                            className="p-2 rounded-full text-gray-400 hover:bg-blue-100 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                        >
                            <Icon name="pencil" className="w-5 h-5"/>
                        </button>
                        <button
                            onClick={() => onDelete(invoice.id)}
                            aria-label={`Delete invoice from ${invoice.companyName}`}
                            className="p-2 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                        >
                            <Icon name="trash" className="w-5 h-5"/>
                        </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                    <td colSpan={5} className="text-center py-10">
                        <Icon name="collection" className="mx-auto h-12 w-12 text-gray-300"/>
                        <p className="mt-4 text-gray-500">처리된 세금계산서가 없습니다.</p>
                        <p className="text-sm text-gray-400">새 계산서를 추가하여 시작하세요.</p>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
};

export default InvoicesPage;
