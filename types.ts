
export interface UserDetails {
  age: string;
  weight: string;
  bloodPressure: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

export interface Disease {
  name: string;
  probability: number;
}

export interface TreatmentDay {
  day: number;
  medicine: string;
  diet: string;
  hydration: string;
  rest: string;
}

export interface TreatmentPlan {
  disease: string;
  duration_days: number;
  plan: TreatmentDay[];
  severity: 'Mild' | 'Moderate' | 'Severe' | string;
  consultancy: string;
}

export interface SymptomSeverity {
  day: string;
  severity: number;
}

export interface DashboardData {
  predictedDiseases: Disease[];
  treatmentPlan: TreatmentPlan;
  symptomSeverity: SymptomSeverity[];
  userDetails: UserDetails;
}
