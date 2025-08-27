
import React from 'react';
import { TaxEvent } from '../types';
import Icon from './Icon';
import { getGoogleCalendarLink } from '../utils/calendar';

interface ListViewProps {
  events: TaxEvent[];
}

const ListView: React.FC<ListViewProps> = ({ events }) => {
  const sortedEvents = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-3">
      {sortedEvents.length > 0 ? (
        sortedEvents.map(event => (
          <div key={event.id} className="p-4 bg-white rounded-lg flex items-center justify-between shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div>
              <p className="font-semibold text-slate-800">{event.title}</p>
              <p className="text-sm text-slate-500">{formatDate(event.date)}</p>
            </div>
            <div className="flex items-center space-x-4">
               <a
                  href={getGoogleCalendarLink(event)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  aria-label={`${event.title} Google Calendar에 추가`}
                >
                  <Icon name="plus-circle" className="w-5 h-5 mr-1.5" />
                  <span>Google Calendar에 추가</span>
                </a>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                  event.type === 'filing' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {event.type === 'filing' ? '신고 예정' : '정산 기한'}
                </span>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-10">
          <p className="text-slate-500">예정된 세금 신고 일정이 없습니다.</p>
        </div>
      )}
    </div>
  );
};

export default ListView;
