export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export type Couple = {
  id: string;
  partner1: string;
  partner2: string;
  children: string[];
};
export type Exclusions = {
  [buyer: string]: string[];
};
export type DrawResult = {
  [buyer: string]: string[];
};
export type RecipientCounts = {
  [recipient: string]: number;
};
export type DrawState = {
  id: string; // a fixed ID for the singleton DO state
  assignments: DrawResult;
  recipientCounts: RecipientCounts;
  acheteurs: string[];
  beneficiaires: string[];
  couples: Couple[];
};