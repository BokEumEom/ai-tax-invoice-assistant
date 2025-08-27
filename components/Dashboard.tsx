
import React, { useState } from 'react';
import { TaxEvent, Invoice } from '../types';
import CalendarView from './CalendarView';
import ListView from './ListView';
import Card from './Card';
import ToggleSwitch from './ToggleSwitch';
import Icon from './Icon';
import Button from './Button';

interface DashboardProps {
  events: TaxEvent[];
  invoices: Invoice[];
  onUploadClick: () => void;
}

const StatCard: React.FC<{ title: string; value: string; icon: string }> = ({ title, value, icon }) => (
  <Card className="p-4 flex items-center">
    <div className="p-3 bg-blue-100 rounded-lg">
      <Icon name={icon} className="w-6 h-6 text-blue-600" />
    </div>
    <div className="ml-4">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
    </div>
  </Card>
);

const Dashboard: React.FC<DashboardProps> = ({ events, invoices, onUploadClick }) => {
  const [isCalendarView, setIsCalendarView] = useState(true);
  const [expandedDate, setExpandedDate] = useState<Date | null>(null);

  const upcomingEvents = events.filter(e => e.date > new Date()).length;
  const verifiedInvoicesCount = invoices.filter(inv => inv.isVerified).length;
  const totalAmountThisMonth = invoices
    .filter(inv => inv.isVerified && new Date(inv.supplyDate).getMonth() === new Date().getMonth())
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const handleDateClick = (date: Date) => {
    setExpandedDate(prevDate => 
        prevDate && prevDate.getTime() === date.getTime() ? null : date
    );
  };
  
  if (invoices.length === 0 && events.length <= 2) {
    return (
        <div className="text-center bg-white p-12 rounded-xl shadow-md">
            <Icon name="upload" className="mx-auto h-16 w-16 text-blue-500" />
            <h2 className="mt-6 text-2xl font-bold text-gray-800">AI 세금계산서 비서 시작하기</h2>
            <p className="mt-2 text-gray-600">첫 세금계산서를 업로드하여 자동으로 데이터를 추출하고,
            <br />
            신고 일정을 관리해 보세요.</p>
            <div className="mt-8">
                <Button onClick={onUploadClick} size="lg" icon={<Icon name="upload" className="w-5 h-5"/>}>
                    첫 계산서 업로드하기
                </Button>
            </div>
        </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="다가오는 마감일" value={`${upcomingEvents} 건`} icon="calendar" />
          <StatCard title="처리된 계산서 (월)" value={`${verifiedInvoicesCount} 건`} icon="check" />
          <StatCard title="총 합계 (월)" value={`${totalAmountThisMonth.toLocaleString()} 원`} icon="report" />
        </div>

        <Card>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">세금 신고 대시보드</h2>
              <ToggleSwitch
                enabled={isCalendarView}
                onChange={setIsCalendarView}
                labelLeft={<Icon name="list" className={`w-5 h-5 ${!isCalendarView ? 'text-blue-600' : 'text-slate-400'}`} />}
                labelRight={<Icon name="calendar" className={`w-5 h-5 ${isCalendarView ? 'text-blue-600' : 'text-slate-400'}`} />}
              />
            </div>
            {isCalendarView ? (
              <CalendarView 
                events={events} 
                onDateClick={handleDateClick} 
                expandedDate={expandedDate} 
              />
            ) : (
              <ListView events={events} />
            )}
          </div>
        </Card>
      </div>
    </>
  );
};

export default Dashboard;
