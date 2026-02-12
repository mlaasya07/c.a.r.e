// Activity types for categorizing daily recovery entries

export interface ActivityType {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export const ACTIVITY_TYPES: ActivityType[] = [
  {
    id: 'strength',
    label: 'Strength Training',
    icon: '🏋️',
    description: 'Weight lifting, resistance training',
  },
  {
    id: 'cardio',
    label: 'Cardio',
    icon: '🏃',
    description: 'Running, cycling, swimming',
  },
  {
    id: 'hiit',
    label: 'HIIT',
    icon: '⚡',
    description: 'High-intensity interval training',
  },
  {
    id: 'sports',
    label: 'Sports',
    icon: '⚽',
    description: 'Team sports, competitive activities',
  },
  {
    id: 'yoga',
    label: 'Yoga / Stretching',
    icon: '🧘',
    description: 'Flexibility, mobility work',
  },
  {
    id: 'outdoor',
    label: 'Outdoor Activity',
    icon: '🥾',
    description: 'Hiking, climbing, outdoor adventures',
  },
  {
    id: 'rest',
    label: 'Rest Day',
    icon: '😴',
    description: 'Active recovery or complete rest',
  },
  {
    id: 'general',
    label: 'General Activity',
    icon: '🏠',
    description: 'Daily activities, light movement',
  },
];

export function getActivityType(id: string): ActivityType {
  return ACTIVITY_TYPES.find(t => t.id === id) || ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1];
}
