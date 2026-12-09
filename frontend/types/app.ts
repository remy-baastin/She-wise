export type AppState = 'home' | 'onboarding' | 'results' | 'mentor';

export interface UserData {
  userId: string;
  input: string;
  location: string;
  hours: number;
  image?: string;
}

export interface Results {
  skill_analysis: any;
  image_analysis: any;
  income_plan: any;
  automated_actions: any[];
}
