
import { TaxEvent } from '../types';

export const getGoogleCalendarLink = (event: TaxEvent): string => {
    const formatGCDate = (date: Date): string => {
        // Returns date in YYYYMMDD format
        return date.toISOString().replace(/-/g, '').split('T')[0];
    }
    const startDate = event.date;
    // Google Calendar 'dates' parameter for all-day events should be start/end+1
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 1);

    const title = encodeURIComponent(event.title);
    const details = encodeURIComponent(`AI 세금계산서 비서가 생성한 세금 신고 일정입니다.`);
    const dates = `${formatGCDate(startDate)}/${formatGCDate(endDate)}`;

    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}`;
}
