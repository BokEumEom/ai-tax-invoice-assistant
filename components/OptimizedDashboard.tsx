import React, { useMemo, useCallback, useState } from 'react';
import { Invoice, TaxEvent } from '../types';
import { usePerformanceMonitor } from '../hooks/usePerformanceOptimization';
import { formatCurrency, formatDate } from '../utils/taxUtils';
import Icon from './Icon';
import CalendarView from './CalendarView';
import ToggleSwitch from './ToggleSwitch';
import ChartComponent from './ChartComponent.tsx';
import TaxEventCalendar from './TaxEventCalendar.tsx';

interface OptimizedDashboardProps {
  invoices: Invoice[];
  taxEvents: TaxEvent[];
  className?: string;
}

/**
 * 성능 최적화된 대시보드 컴포넌트
 * 메모이제이션과 지연 로딩을 활용하여 성능을 최적화합니다.
 */
const OptimizedDashboard: React.FC<OptimizedDashboardProps> = ({
  invoices,
  taxEvents,
  className = '',
}) => {
  // 캘린더 뷰 토글 상태
  const [isCalendarView, setIsCalendarView] = useState(true);
  
  // 성능 모니터링
  const { measure, getStats } = usePerformanceMonitor();

  // 대시보드 통계 메모이제이션
  const dashboardStats = useMemo(() => {
    return measure('dashboard-stats-calculation', () => {
      // invoices가 undefined이거나 빈 배열인 경우 처리
      if (!invoices || invoices.length === 0) {
        return {
          totalInvoices: 0,
          totalAmount: 0,
          totalTax: 0,
          averageAmount: 0,
          monthlyStats: {},
          recentMonths: [],
        };
      }

      const totalInvoices = invoices.length;
      const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
      const totalTax = invoices.reduce((sum, invoice) => sum + invoice.taxAmount, 0);
      const averageAmount = totalInvoices > 0 ? totalAmount / totalInvoices : 0;
      
      // 월별 통계
      const monthlyStats = invoices.reduce((acc, invoice) => {
        const month = new Date(invoice.supplyDate).getMonth();
        if (!acc[month]) {
          acc[month] = { count: 0, amount: 0, tax: 0 };
        }
        acc[month].count++;
        acc[month].amount += invoice.supplyAmount;
        acc[month].tax += invoice.taxAmount;
        return acc;
      }, {} as Record<number, { count: number; amount: number; tax: number }>);

      // 최근 6개월 통계 (데이터가 있는 월만)
      const recentMonths = Object.keys(monthlyStats).length > 0 
        ? Array.from({ length: 6 }, (_, i) => {
            const month = new Date().getMonth() - i;
            const monthData = monthlyStats[month < 0 ? month + 12 : month] || { count: 0, amount: 0, tax: 0 };
            return {
              month: month < 0 ? month + 12 : month,
              monthName: new Date(2024, month < 0 ? month + 12 : month).toLocaleDateString('ko-KR', { month: 'short' }),
              ...monthData,
            };
          }).reverse()
        : [];

      return {
        totalInvoices,
        totalAmount,
        totalTax,
        averageAmount,
        monthlyStats,
        recentMonths,
      };
    });
  }, [invoices, measure]);

  // 세금 이벤트 통계 메모이제이션
  const taxEventStats = useMemo(() => {
    return measure('tax-event-stats-calculation', () => {
      // taxEvents가 undefined이거나 빈 배열인 경우 처리
      if (!taxEvents || taxEvents.length === 0) {
        return {
          totalEvents: 0,
          upcomingEvents: 0,
          pastEvents: 0,
          eventTypes: {},
          nextEvent: null,
        };
      }

      const now = new Date();
      const upcomingEvents = taxEvents.filter(event => event.date > now);
      const pastEvents = taxEvents.filter(event => event.date <= now);
      
      const eventTypes = taxEvents.reduce((acc, event) => {
        acc[event.type] = (acc[event.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        totalEvents: taxEvents.length,
        upcomingEvents: upcomingEvents.length,
        pastEvents: pastEvents.length,
        eventTypes,
        nextEvent: upcomingEvents.length > 0 ? upcomingEvents[0] : null,
      };
    });
  }, [taxEvents, measure]);

  // 차트 데이터 메모이제이션
  const chartData = useMemo(() => {
    return measure('chart-data-preparation', () => ({
      monthlyRevenue: dashboardStats?.recentMonths?.map(month => ({
        month: month.monthName,
        revenue: month.amount,
        tax: month.tax,
        count: month.count,
      })) || [],
      taxDistribution: [
        { label: '공급가액', value: dashboardStats?.totalAmount || 0 },
        { label: '세액', value: dashboardStats?.totalTax || 0 },
      ],
      eventTimeline: (taxEvents || [])
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .slice(0, 10)
        .map(event => ({
          date: formatDate(event.date),
          type: event.type,
          description: event.description,
        })),
    }));
  }, [dashboardStats, taxEvents, measure]);

  // 핸들러 메모이제이션
  const handleRefresh = useCallback(() => {
    measure('dashboard-refresh', () => {
      // 대시보드 새로고침 로직
      console.log('Dashboard refreshed');
    });
  }, [measure]);

  const handleExport = useCallback(() => {
    measure('dashboard-export', () => {
      // 대시보드 내보내기 로직
      console.log('Dashboard exported');
    });
  }, [measure]);

  // 로딩 상태 체크
  if (!dashboardStats || !taxEventStats) {
    return (
      <div className={`optimized-dashboard ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">대시보드 데이터를 로딩 중입니다...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`optimized-dashboard ${className}`}>
      {/* 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
          <p className="text-gray-600">계산서 및 세금 이벤트 현황을 한눈에 확인하세요</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Icon name="arrow-path" className="w-4 h-4" />
            <span>새로고침</span>
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Icon name="arrow-down-tray" className="w-4 h-4" />
            <span>내보내기</span>
          </button>
        </div>
      </div>

      {/* 주요 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Icon name="document-text" className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 계산서</p>
              <p className="text-2xl font-bold text-gray-900">{(dashboardStats?.totalInvoices || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Icon name="currency-dollar" className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 공급가액</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardStats?.totalAmount || 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Icon name="calculator" className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 세액</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardStats?.totalTax || 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Icon name="calendar" className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">예정 이벤트</p>
              <p className="text-2xl font-bold text-gray-900">{taxEventStats?.upcomingEvents || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 차트 및 시각화 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">월별 매출 추이</h3>
          <ChartComponent data={chartData.monthlyRevenue} type="line" />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">세금 분포</h3>
          <ChartComponent data={chartData.taxDistribution} type="pie" />
        </div>
      </div>

      {/* 확장된 캘린더 뷰 */}
      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">세금 이벤트 캘린더</h3>
            <div className="flex items-center space-x-2">
              <ToggleSwitch
                enabled={isCalendarView}
                onChange={setIsCalendarView}
                labelLeft={<Icon name="list" className={`w-5 h-5 ${!isCalendarView ? 'text-blue-600' : 'text-slate-400'}`} />}
                labelRight={<Icon name="calendar" className={`w-5 h-5 ${isCalendarView ? 'text-blue-600' : 'text-slate-400'}`} />}
              />
            </div>
          </div>
          
          {isCalendarView ? (
            <div className="min-h-[700px]">
              <CalendarView 
                events={taxEvents} 
                onDateClick={(date) => console.log('Date clicked:', date)}
                expandedDate={null}
              />
            </div>
          ) : (
            <div className="min-h-[700px]">
              <TaxEventCalendar events={taxEvents} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OptimizedDashboard;
