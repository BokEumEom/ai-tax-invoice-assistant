import React from 'react';
import { Invoice } from '../types';
import { formatTaxTypeLabel, getTaxTypeBadgeClasses, calculateDueDateByTaxType, formatDate } from '../utils/taxUtils';
import Modal from './Modal';
import Icon from './Icon';
import Button from './Button';

interface InvoiceDetailsModalProps {
  invoice: Invoice;
  onClose: () => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
}

const DetailItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div>
    <p className="text-sm font-medium text-slate-500">{label}</p>
    <p className="mt-1 text-md text-slate-900 font-semibold">{typeof value === 'number' ? `${value.toLocaleString('ko-KR')} 원` : value}</p>
  </div>
);

const InvoiceDetailsModal: React.FC<InvoiceDetailsModalProps> = ({ invoice, onClose, onEdit, onDelete }) => {
  const handleEdit = () => {
    onEdit(invoice);
  };

  const isImage = invoice.fileType.startsWith('image/');
  const isPdf = invoice.fileType === 'application/pdf';

  return (
    <Modal isOpen={true} onClose={onClose} title="계산서 상세 정보" maxWidth="max-w-6xl">
      <div className="p-6 grid grid-cols-1 lg:grid-cols-5 gap-x-8 gap-y-6 max-h-[75vh] overflow-y-auto">
        {/* Details Section */}
        <div className="lg:col-span-2 space-y-5">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">정보</h3>
          <DetailItem label="거래처명" value={invoice.companyName} />
          <DetailItem label="공급일" value={invoice.supplyDate} />
          <DetailItem label="공급가액" value={invoice.supplyAmount} />
          <DetailItem label="세액" value={invoice.taxAmount} />
          <DetailItem label="총액" value={invoice.totalAmount} />
          <DetailItem 
            label="납부기한" 
            value={((): string => {
              const d = calculateDueDateByTaxType(invoice.supplyDate, (invoice as any).taxType);
              return d ? formatDate(d) : '-';
            })()} 
          />
          <div>
            <p className="text-sm font-medium text-slate-500">세금유형</p>
            <p className="mt-1">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTaxTypeBadgeClasses((invoice as any).taxType)}`}>
                {formatTaxTypeLabel((invoice as any).taxType)}
              </span>
            </p>
          </div>
          <DetailItem label="파일명" value={invoice.fileName} />
          <div>
            <p className="text-sm font-medium text-slate-500">상태</p>
            <p className="mt-1">
              {invoice.isVerified ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <Icon name="check" className="w-4 h-4 mr-1" />
                  확인됨
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  확인 필요
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-3 space-y-4 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">파일 미리보기</h3>
          <div className="border rounded-lg overflow-hidden bg-slate-50 flex-1 flex items-center justify-center min-h-[400px]">
            {isImage ? (
              <img
                src={`data:${invoice.fileType};base64,${invoice.fileData}`}
                alt={invoice.fileName}
                className="max-h-full max-w-full object-contain"
              />
            ) : isPdf ? (
              <object
                data={`data:application/pdf;base64,${invoice.fileData}`}
                type="application/pdf"
                width="100%"
                height="100%"
              >
                <p className="p-4 text-center text-slate-500">PDF 미리보기를 표시할 수 없습니다. <a href={`data:${invoice.fileType};base64,${invoice.fileData}`} download={invoice.fileName} className="text-blue-600 hover:underline">파일 다운로드</a></p>
              </object>
            ) : (
              <div className="text-center p-4 flex flex-col items-center justify-center h-full">
                <Icon name="collection" className="w-16 h-16 text-slate-400 mx-auto" />
                <p className="mt-2 text-slate-600">이 파일 형식은 미리보기를 지원하지 않습니다.</p>
                <p className="text-sm text-slate-500 mb-4">{invoice.fileName}</p>
                <a
                  href={`data:${invoice.fileType};base64,${invoice.fileData}`}
                  download={invoice.fileName}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  파일 다운로드
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="p-4 bg-slate-50 border-t flex justify-end space-x-3">
        <Button variant="secondary" onClick={onClose}>닫기</Button>
        <Button variant="secondary" onClick={handleEdit} icon={<Icon name="pencil" className="w-5 h-5"/>}>수정</Button>
        <Button variant="primary" onClick={() => onDelete(invoice.id)} className="!bg-red-600 hover:!bg-red-700 focus:!ring-red-500" icon={<Icon name="trash" className="w-5 h-5"/>}>삭제</Button>
      </div>
    </Modal>
  );
};

export default InvoiceDetailsModal;