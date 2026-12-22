const DAY_NAMES = {
    mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};
const DAYS = Object.keys(DAY_NAMES);

let shownWeekStart = null;

function currentWeekStart() {
    const today = new Date();
    return addDays(today, -((today.getDay() + 6) % 7));
}

function formatWeekRange(monday) {
    const sunday = addDays(monday, 6);
    const end = sunday.getMonth() === monday.getMonth() ? sunday.getDate() : formatDayAndMonth(sunday);
    return `${formatDayAndMonth(monday)} – ${end}`;
}

function formatDayAndMonth(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function toIsoDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}
