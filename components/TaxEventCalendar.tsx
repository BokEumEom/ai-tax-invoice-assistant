import React, { useMemo } from 'react';
import { TaxEvent } from '../types';
import { formatDate, formatEventTypeLabel } from '../utils/taxUtils';

interface TaxEventCalendarProps {
  events: TaxEvent[];
  className?: string;
}

/**
 * 세금 이벤트 캘린더 컴포넌트
 * 세금 이벤트를 월별로 표시합니다.
 */
const TaxEventCalendar: React.FC<TaxEventCalendarProps> = ({ 
  events, 
  className = '' 
}) => {
  // 이벤트를 월별로 그룹화
  const eventsByMonth = useMemo(() => {
    const grouped: Record<string, TaxEvent[]> = {};
    
    events.forEach(event => {
      const monthKey = new Date(event.date).toISOString().slice(0, 7); // YYYY-MM 형식
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(event);
    });

    // 날짜순으로 정렬
    Object.keys(grouped).forEach(month => {
      grouped[month].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });

    return grouped;
  }, [events]);

  // 월별 이벤트 렌더링
  const renderMonthEvents = (monthKey: string, monthEvents: TaxEvent[]) => {
    const [year, month] = monthKey.split('-');
    const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('ko-KR', { 
      year: 'numeric', 
      month: 'long' 
    });

    return (
      <div key={monthKey} className="mb-6">
        <h4 className="text-md font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">
          {monthName}
        </h4>
        <div className="space-y-2">
          {monthEvents.map((event, index) => {
            const isPast = new Date(event.date) <= new Date();
            const isToday = new Date(event.date).toDateString() === new Date().toDateString();
            
            return (
              <div 
                key={`${monthKey}-${index}`}
                className={`p-3 rounded-lg border ${
                  isToday 
                    ? 'bg-blue-50 border-blue-200' 
                    : isPast 
                      ? 'bg-gray-50 border-gray-200' 
                      : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${
                        isToday 
                          ? 'text-blue-700' 
                          : isPast 
                            ? 'text-gray-600' 
                            : 'text-yellow-700'
                      }`}>
                        {formatEventTypeLabel(event.type)}
                      </span>
                      {isToday && (
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                          오늘
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {event.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${
                      isToday 
                        ? 'text-blue-700' 
                        : isPast 
                          ? 'text-gray-600' 
                          : 'text-yellow-700'
                    }`}>
                      {formatDate(event.date)}
                    </div>
                    {event.amount && (
                      <div className="text-xs text-gray-500">
                        {event.amount.toLocaleString()}원
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (!events || events.length === 0) {
    return (
      <div className={`flex items-center justify-center h-64 text-gray-500 ${className}`}>
        등록된 세금 이벤트가 없습니다
      </div>
    );
  }

  // 월별로 정렬된 키 배열 생성
  const sortedMonthKeys = Object.keys(eventsByMonth).sort();

  return (
    <div className={`${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">세금 이벤트</h3>
        <p className="text-sm text-gray-600">
          총 {events.length}개의 이벤트가 있습니다
        </p>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {sortedMonthKeys.map(monthKey => 
          renderMonthEvents(monthKey, eventsByMonth[monthKey])
        )}
      </div>
    </div>
  );
};

export default TaxEventCalendar;
