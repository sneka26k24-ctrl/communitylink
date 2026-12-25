import { AttendanceRecord, CommunityData, MealEvent, MealType, Registration } from './communityTypes';

export const mealTypes: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

export function localDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

export function displayDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function getMealEstimate(
  registrations: Registration[],
  attendance: AttendanceRecord[],
  date: string,
  mealType: MealType,
) {
  const currentRegistrations = registrations
    .filter((item) => item.date === date && item.mealType === mealType)
    .reduce((sum, item) => sum + item.people, 0);

  const attendanceByDate = new Map<string, number>();
  const registrationsById = new Map(registrations.map((item) => [item.id, item]));
  attendance.forEach((record) => {
    const registration = registrationsById.get(record.registrationId);
    if (registration && record.date < date && record.mealType === mealType) {
      attendanceByDate.set(
        record.date,
        (attendanceByDate.get(record.date) ?? 0) + record.attendedCount,
      );
    }
  });

  const recentDailyAttendance = Array.from(attendanceByDate.entries())
    .sort(([first], [second]) => second.localeCompare(first))
    .slice(0, 7)
    .map(([, count]) => count);
  const historicalAverage = recentDailyAttendance.length
    ? recentDailyAttendance.reduce((sum, count) => sum + count, 0) / recentDailyAttendance.length
    : null;
  const estimatedMeals =
    historicalAverage === null
      ? currentRegistrations
      : Math.max(0, Math.round(currentRegistrations * 0.65 + historicalAverage * 0.35));

  return { currentRegistrations, historicalAverage, estimatedMeals };
}

export function getRegistrationAttendance(
  registration: Registration,
  attendance: AttendanceRecord[],
): number {
  return (
    attendance.find((item) => item.registrationId === registration.id)?.attendedCount ?? 0
  );
}

export function createAttendanceRecord(
  registration: Registration,
  attendedCount: number,
): AttendanceRecord {
  return {
    registrationId: registration.id,
    date: registration.date,
    mealType: registration.mealType,
    registeredCount: registration.people,
    attendedCount,
    updatedAt: new Date().toISOString(),
  };
}

export function attendanceForDate(
  registrations: Registration[],
  attendance: AttendanceRecord[],
  date: string,
  mealType?: MealType,
): { registered: number; attended: number } {
  const selected = registrations.filter(
    (registration) =>
      registration.date === date && (!mealType || registration.mealType === mealType),
  );
  return selected.reduce(
    (totals, registration) => ({
      registered: totals.registered + registration.people,
      attended: totals.attended + getRegistrationAttendance(registration, attendance),
    }),
    { registered: 0, attended: 0 },
  );
}

export function formatQuantity(value: number, unit: string): string {
  const digits = value >= 10 ? 1 : 2;
  return `${Number(value.toFixed(digits))} ${unit}`;
}

export function createDemoData(): CommunityData {
  const today = dateOffset(0);
  const yesterday = dateOffset(-1);
  const twoDaysAgo = dateOffset(-2);
  const tomorrow = dateOffset(1);
  const registrations: Registration[] = [
    { id: 'demo-today-breakfast-1', name: 'Meera Patel', phone: '9876543210', date: today, mealType: 'Breakfast', people: 2, createdAt: new Date().toISOString() },
    { id: 'demo-today-lunch-1', name: 'Arun Kumar', phone: '9876543211', date: today, mealType: 'Lunch', people: 3, createdAt: new Date().toISOString() },
    { id: 'demo-today-lunch-2', name: 'Fatima Shaikh', phone: '9876543212', date: today, mealType: 'Lunch', people: 2, createdAt: new Date().toISOString() },
    { id: 'demo-yesterday-lunch-1', name: 'Meera Patel', phone: '9876543210', date: yesterday, mealType: 'Lunch', people: 2, createdAt: new Date().toISOString() },
    { id: 'demo-two-days-lunch-1', name: 'Ravi Singh', phone: '9876543213', date: twoDaysAgo, mealType: 'Lunch', people: 4, createdAt: new Date().toISOString() },
    { id: 'demo-tomorrow-dinner-1', name: 'Nisha Rao', phone: '9876543214', date: tomorrow, mealType: 'Dinner', people: 3, createdAt: new Date().toISOString() },
  ];
  const attendance: AttendanceRecord[] = [
    { registrationId: 'demo-yesterday-lunch-1', date: yesterday, mealType: 'Lunch', registeredCount: 2, attendedCount: 2, updatedAt: new Date().toISOString() },
    { registrationId: 'demo-two-days-lunch-1', date: twoDaysAgo, mealType: 'Lunch', registeredCount: 4, attendedCount: 3, updatedAt: new Date().toISOString() },
  ];
  const events: MealEvent[] = [
    { id: 'event-community-lunch', title: 'Community lunch', date: today, time: '12:30 PM', description: 'A shared meal at the neighborhood kitchen.' },
    { id: 'event-weekend-dinner', title: 'Weekend dinner service', date: tomorrow, time: '6:30 PM', description: 'Dinner service and volunteer gathering.' },
  ];

  return {
    registrations,
    events,
    attendance,
    profile: { name: 'Kitchen Organizer', communityName: 'Greenfield Community Kitchen', phone: '' },
    ingredients: [
      { id: 'rice', name: 'Rice', amount: 0.12, unit: 'kg' },
      { id: 'vegetables', name: 'Vegetables', amount: 0.15, unit: 'kg' },
      { id: 'dal', name: 'Dal', amount: 0.06, unit: 'kg' },
      { id: 'oil', name: 'Cooking oil', amount: 0.015, unit: 'L' },
      { id: 'salt', name: 'Salt', amount: 0.005, unit: 'kg' },
      { id: 'onions', name: 'Onions & basics', amount: 0.04, unit: 'kg' },
    ],
  };
}
