import React from 'react';
import { Invoice } from '../types';
import Card from './Card';
import Button from './Button';
import Icon from './Icon';

interface ReportsPageProps {
  invoices: Invoice[];
}

const ReportsPage: React.FC<ReportsPageProps> = ({ invoices }) => {
  const verifiedInvoices = invoices.filter(inv => inv.isVerified);
  const totalAmount = verifiedInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const currentMonth = new Date().toLocaleString('ko-KR', { month: 'long' });

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6">
          <div className="flex justify-between items-start">
              <div>
                  <h2 className="text-xl font-bold text-slate-800">월별 리포트</h2>
                  <p className="text-sm text-slate-500">{currentMonth} 요약</p>
              </div>
              <Button variant="secondary" onClick={() => alert('PDF 다운로드 기능은 데모 버전에서 지원되지 않습니다.')} icon={<Icon name="pdf" />}>
                  PDF 다운로드
              </Button>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                      <p className="text-sm font-medium text-slate-500">처리된 계산서</p>
                      <p className="mt-1 text-3xl font-semibold text-blue-600">{verifiedInvoices.length}</p>
                  </div>
                  <div>
                      <p className="text-sm font-medium text-slate-500">총 합계</p>
                      <p className="mt-1 text-3xl font-semibold text-blue-600">
                          {totalAmount.toLocaleString('ko-KR')}
                          <span className="text-xl font-medium text-slate-500"> 원</span>
                      </p>
                  </div>
                  <div>
                      <p className="text-sm font-medium text-slate-500">평균 거래액</p>
                      <p className="mt-1 text-3xl font-semibold text-blue-600">
                          {verifiedInvoices.length > 0 ? (totalAmount / verifiedInvoices.length).toLocaleString('ko-KR', { maximumFractionDigits: 0 }) : 0}
                          <span className="text-xl font-medium text-slate-500"> 원</span>
                      </p>
                  </div>
              </div>
          </div>
        </div>
      </Card>
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-slate-700">최근 처리 내역</h3>
          <ul className="mt-3 space-y-2">
              {verifiedInvoices.slice(0, 10).map(inv => (
                  <li key={inv.id} className="grid grid-cols-3 items-center gap-4 p-3 bg-slate-50 rounded-md text-sm">
                      <span className="font-medium text-slate-800 col-span-1">{inv.companyName}</span>
                      <span className="text-slate-600 text-right col-span-1">{inv.totalAmount.toLocaleString('ko-KR')}원</span>
                      <span className="text-slate-500 text-right col-span-1">{inv.supplyDate}</span>
                  </li>
              ))}
              {verifiedInvoices.length === 0 && <p className="text-center text-sm text-slate-400 py-4">처리된 내역이 없습니다.</p>}
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;