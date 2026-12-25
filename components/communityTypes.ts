export type MealType = 'Breakfast' | 'Lunch' | 'Dinner';

export type Registration = {
  id: string;
  name: string;
  phone: string;
  date: string;
  mealType: MealType;
  people: number;
  createdAt: string;
};

export type MealEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
};

export type AttendanceRecord = {
  registrationId: string;
  date: string;
  mealType: MealType;
  registeredCount: number;
  attendedCount: number;
  updatedAt: string;
};

export type UserProfile = {
  name: string;
  communityName: string;
  phone: string;
};

export type Ingredient = {
  id: string;
  name: string;
  amount: number;
  unit: 'kg' | 'L';
};

export type CommunityData = {
  registrations: Registration[];
  events: MealEvent[];
  attendance: AttendanceRecord[];
  profile: UserProfile;
  ingredients: Ingredient[];
};
