const CalendarLoader = () => (
    <div className="calendar-loader" aria-hidden="true">
        <div className="calendar-loader-header">
            <span className="calendar-loader-pill calendar-loader-pill-sm" />
            <div className="calendar-header-selects">
                <span className="calendar-loader-pill" />
                <span className="calendar-loader-pill calendar-loader-pill-year" />
            </div>
            <span className="calendar-loader-pill calendar-loader-pill-sm" />
        </div>

        <div className="calendar-loader-weekdays">
            {Array.from({ length: 7 }).map((_, index) => (
                <span key={`weekday-${index}`} className="calendar-loader-cell calendar-loader-cell-sm" />
            ))}
        </div>

        <div className="calendar-loader-grid">
            {Array.from({ length: 35 }).map((_, index) => (
                <span key={`day-${index}`} className="calendar-loader-cell" />
            ))}
        </div>
    </div>
);

export default CalendarLoader;
