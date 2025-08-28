
import React, { useState, useEffect } from 'react';
import { Invoice, TaxType } from '../types';
import Button from './Button';
import Icon from './Icon';

interface OcrResultTableProps {
  invoice: Partial<Invoice>;
  onSave: (verifiedInvoice: Omit<Invoice, 'id' | 'isVerified' | 'fileData' | 'fileType'>) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const OcrResultTable: React.FC<OcrResultTableProps> = ({ invoice, onSave, onCancel, isLoading }) => {
  const [editedInvoice, setEditedInvoice] = useState(invoice);

  useEffect(() => {
    setEditedInvoice(invoice);
  }, [invoice]);

  const formatNumber = (num: number) => {
    return num.toLocaleString('ko-KR');
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setEditedInvoice(prev => {
      const updated = { ...prev };
      
      if (name === 'companyName' || name === 'supplyDate') {
        (updated as any)[name] = value;
      } else if (name === 'taxType') {
        (updated as any).taxType = value as TaxType;
      } else {
        const numericValue = Number(value.replace(/,/g, ''));
        if (!isNaN(numericValue)) {
          (updated as any)[name] = numericValue;
        }
      }
      
      if (name === 'supplyAmount' || name === 'taxAmount') {
        const supply = name === 'supplyAmount' ? (updated.supplyAmount || 0) : prev.supplyAmount;
        const tax = name === 'taxAmount' ? (updated.taxAmount || 0) : prev.taxAmount;
        updated.totalAmount = (supply || 0) + (tax || 0);
      }
      
      return updated;
    });
  };

  const handleSave = () => {
    onSave({
      fileName: editedInvoice.fileName || '',
      companyName: editedInvoice.companyName || 'N/A',
      supplyDate: editedInvoice.supplyDate || new Date().toISOString().split('T')[0],
      supplyAmount: editedInvoice.supplyAmount || 0,
      taxAmount: editedInvoice.taxAmount || 0,
      totalAmount: editedInvoice.totalAmount || 0,
      taxType: (editedInvoice as any).taxType || TaxType.VAT,
    });
  };

  const EditableField = ({ className, ...props }: any) => (
    <input
      className={`w-full bg-transparent p-2 sm:text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 focus:bg-slate-50 ${className}`}
      {...props}
    />
  );


  return (
    <div className="p-4 sm:p-6 bg-slate-50">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-96">
            <Icon name="spinner" className="w-12 h-12 text-blue-600 animate-spin"/>
            <p className="mt-4 text-slate-600 font-semibold">데이터를 추출하고 있습니다...</p>
            <p className="text-sm text-slate-500">잠시만 기다려 주세요.</p>
        </div>
      ) : (
        <>
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-slate-800">세금계산서</h3>
            <p className="text-sm text-slate-500">공급받는 자 보관용</p>
          </div>
          
          <div className="border border-slate-300 rounded-lg">
            {/* Headers */}
            <div className="grid grid-cols-2 text-center bg-slate-100 font-semibold text-slate-700 rounded-t-lg">
              <div className="p-2 border-r border-b border-slate-300">공급자</div>
              <div className="p-2 border-b border-slate-300">공급받는 자</div>
            </div>
            {/* Company Info */}
            <div className="grid grid-cols-2 text-sm">
              <div className="border-r border-slate-300 p-2 grid grid-cols-5 items-center gap-2">
                <label className="text-center font-semibold text-slate-600 col-span-1">상호</label>
                <div className="col-span-4">
                  <EditableField type="text" name="companyName" value={editedInvoice.companyName || ''} onChange={handleChange} />
                </div>
              </div>
              <div className="p-2 grid grid-cols-5 items-center gap-2">
                <label className="text-center font-semibold text-slate-600 col-span-1">상호</label>
                <div className="col-span-4 text-slate-800 p-2">AI 세금계산서 비서</div>
              </div>
            </div>
            {/* Amounts Header */}
            <div className="grid grid-cols-12 text-center bg-slate-100 font-semibold text-slate-700 border-t border-slate-300 text-sm">
                <div className="col-span-3 p-2 border-r border-b border-slate-300">작성일자</div>
                <div className="col-span-3 p-2 border-r border-b border-slate-300">공급가액</div>
                <div className="col-span-2 p-2 border-r border-b border-slate-300">세액</div>
                <div className="col-span-2 p-2 border-r border-b border-slate-300">세금유형</div>
                <div className="col-span-2 p-2 border-b border-slate-300">합계금액</div>
            </div>
            {/* Amounts Values */}
            <div className="grid grid-cols-12 text-sm">
                <div className="col-span-3 border-r border-slate-300">
                    <EditableField type="date" name="supplyDate" value={editedInvoice.supplyDate || ''} onChange={handleChange} />
                </div>
                <div className="col-span-3 border-r border-slate-300 flex items-center">
                    <span className="text-slate-500 mr-2 ml-2">₩</span>
                    <EditableField type="text" name="supplyAmount" value={formatNumber(editedInvoice.supplyAmount || 0)} onChange={handleChange} className="text-right flex-1" />
                </div>
                <div className="col-span-2 border-r border-slate-300 flex items-center">
                    <span className="text-slate-500 mr-2 ml-2">₩</span>
                    <EditableField type="text" name="taxAmount" value={formatNumber(editedInvoice.taxAmount || 0)} onChange={handleChange} className="text-right flex-1" />
                </div>
                <div className="col-span-2 border-r border-slate-300 flex items-center p-2">
                  <select
                    name="taxType"
                    value={(editedInvoice as any).taxType || TaxType.VAT}
                    onChange={handleChange}
                    className="w-full bg-white border border-slate-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={TaxType.VAT}>부가세</option>
                    <option value={TaxType.Withholding}>원천세</option>
                    <option value={TaxType.Exempt}>면세</option>
                  </select>
                </div>
                <div className="col-span-2 flex items-center font-bold">
                    <span className="text-slate-500 mr-2 ml-2">₩</span>
                    <EditableField type="text" name="totalAmount" value={formatNumber(editedInvoice.totalAmount || 0)} onChange={handleChange} className="text-right flex-1 font-bold" />
                </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 mt-4 text-xs text-slate-600">
            <Icon name="information-circle" className="w-5 h-5 flex-shrink-0 text-slate-400" />
            <span>정보를 확인하고 필요한 경우 수정해 주세요. 저장 시 대시보드에 반영됩니다.</span>
          </div>


          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="secondary" onClick={onCancel}>취소</Button>
            <Button variant="primary" onClick={handleSave} icon={<Icon name="check" className="w-5 h-5"/>}>저장 및 확인</Button>
          </div>
        </>
      )}
    </div>
  );
};

export default OcrResultTable;