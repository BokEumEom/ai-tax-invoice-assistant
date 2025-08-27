
import React from 'react';
import { TaxEvent } from '../types';
import Icon from './Icon';
import { getGoogleCalendarLink } from '../utils/calendar';

interface CalendarViewProps {
  events: TaxEvent[];
  onDateClick: (date: Date) => void;
  expandedDate: Date | null;
}

const CalendarView: React.FC<CalendarViewProps> = ({ events, onDateClick, expandedDate }) => {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-4">
      <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-2 rounded-full hover:bg-slate-100">&lt;</button>
      <h3 className="text-lg font-semibold">{currentDate.getFullYear()}년 {currentDate.toLocaleString('default', { month: 'long' })}</h3>
      <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-2 rounded-full hover:bg-slate-100">&gt;</button>
    </div>
  );

  const renderDays = () => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return (
      <div className="grid grid-cols-7 gap-1 text-center text-sm font-semibold text-slate-500">
        {days.map(day => <div key={day}>{day}</div>)}
      </div>
    );
  };

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
    
  const renderCells = () => {
    const totalDays = daysInMonth(currentDate);
    const startDay = firstDayOfMonth(currentDate);
    const blanks = Array(startDay).fill(null);
    const days = Array.from({ length: totalDays }, (_, i) => i + 1);
    const allCells = [...blanks, ...days];
    const rows: (number | null)[][] = [];
    let currentRow: (number | null)[] = [];

    allCells.forEach((cell, index) => {
      currentRow.push(cell);
      if ((index + 1) % 7 === 0) {
        rows.push(currentRow);
        currentRow = [];
      }
    });
    if (currentRow.length > 0) rows.push(currentRow);

    return (
        <div className="grid grid-cols-7 gap-1 mt-2">
            {rows.map((week, weekIndex) => {
                const isWeekExpanded = expandedDate && week.some(day => day !== null && isSameDay(new Date(currentDate.getFullYear(), currentDate.getMonth(), day), expandedDate));
                const expandedEvents = isWeekExpanded && expandedDate ? events.filter(e => isSameDay(e.date, expandedDate)) : [];

                return (
                    <React.Fragment key={`week-${weekIndex}`}>
                        {/* Render the cells for the week */}
                        {week.map((day, dayIndex) => {
                            if (day === null) {
                                return <div key={`blank-${weekIndex}-${dayIndex}`} className="h-24"></div>;
                            }
                            const cellDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                            const dailyEvents = events.filter(e => isSameDay(e.date, cellDate));
                            const isClickable = dailyEvents.length > 0;
                            const isSelected = expandedDate && isSameDay(cellDate, expandedDate);
                            const isToday = isSameDay(new Date(), cellDate);

                            return (
                                <div
                                    key={day}
                                    className={`h-24 border rounded-md p-1.5 flex flex-col relative transition-all duration-300 group ${
                                        isSelected
                                            ? 'bg-blue-100 border-blue-400 scale-105 shadow-lg z-10'
                                            : isClickable
                                                ? 'cursor-pointer hover:bg-slate-100 hover:shadow'
                                                : 'border-slate-200'
                                    }`}
                                    onClick={isClickable ? () => onDateClick(cellDate) : undefined}
                                >
                                    <span className={`text-sm ${isToday && !isSelected ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold' : ''} ${isSelected ? 'font-bold text-blue-800' : ''}`}>{day}</span>
                                    <div className="mt-1 space-y-1 overflow-y-auto text-xs">
                                        {dailyEvents.slice(0, 2).map(event => (
                                            <div key={event.id} className={`p-1 rounded truncate ${event.type === 'filing' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                                {event.title}
                                            </div>
                                        ))}
                                        {dailyEvents.length > 2 && <div className="text-center text-slate-500 font-bold">...</div>}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Render the expanded view if this week is expanded */}
                        {isWeekExpanded && expandedDate && (
                            <div className="col-span-7 p-4 bg-slate-50 border-x-2 border-b-2 border-slate-300 rounded-b-lg animate-fade-in-down -mt-1 mb-1 z-0">
                                <h4 className="font-bold text-slate-800 mb-3">{expandedDate.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })} 일정 상세</h4>
                                <ul className="space-y-3">
                                    {expandedEvents.map(event => (
                                        <li key={event.id} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                                            <div>
                                                <p className="font-semibold text-slate-800">{event.title}</p>
                                                <span className={`text-xs font-medium py-0.5 px-2 rounded-full w-fit mt-1 ${event.type === 'filing' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                                    {event.type === 'filing' ? '신고 예정' : '정산 기한'}
                                                </span>
                                            </div>
                                            <a href={getGoogleCalendarLink(event)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
                                                <Icon name="plus-circle" className="w-5 h-5 mr-1.5" />
                                                <span>Calendar에 추가</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
};
  
  return (
    <div>
      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  );
};

export default CalendarView;
