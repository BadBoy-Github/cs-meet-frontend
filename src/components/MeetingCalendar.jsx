import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { Link } from 'react-router-dom';

export const MeetingCalendar = ({ meetings }) => {
  const currentDate = new Date();

  const calendarDays = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const getMeetingsForDay = (day) => {
    return meetings.filter(m => {
      const meetingDate = new Date(m.scheduledAt);
      return format(meetingDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
    });
  };

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        {format(currentDate, 'MMMM yyyy')}
      </h2>
      
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center font-semibold text-gray-600 p-2">{day}</div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day) => {
          const dayMeetings = getMeetingsForDay(day);
          
          return (
            <div key={day.toISOString()} className="min-h-[80px] p-1 border border-gray-300 rounded">
              <div className="text-sm font-medium text-gray-700">{format(day, 'd')}</div>
              {dayMeetings.map(meeting => (
                <Link
                  key={meeting._id}
                  to={`/meeting/${meeting.meetingId}`}
                  className={`block text-xs p-1 mt-1 rounded truncate ${
                    meeting.status === 'live' ? 'bg-red-500 text-white' :
                    meeting.status === 'ended' ? 'bg-gray-500 text-white' : 'bg-blue-500 text-white'
                  }`}
                >
                  {meeting.title}
                </Link>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};