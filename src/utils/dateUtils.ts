
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export const formatDisplayDate = (date?: string | Date | null) => {
  if (!date) return '';
  
 
  if (typeof date === 'string' && !date.includes('Z') && !date.includes('+')) {
    return dayjs.utc(date).local().format('MMM D, YYYY, hh:mm A');
  }
  
  return dayjs(date).format('MMM D, YYYY, hh:mm A');
};

export const toLocalDate = (utcDateStr?: string | null) => {
  if (!utcDateStr) return null;
  

  if (typeof utcDateStr === 'string' && !utcDateStr.includes('Z') && !utcDateStr.includes('+')) {
    return dayjs.utc(utcDateStr).toDate();
  }
  
  return new Date(utcDateStr);
};