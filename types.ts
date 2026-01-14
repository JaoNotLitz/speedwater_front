export interface User {
  user_name: string;
  daily_water: number;
  week_water: number;
  total_water: number;
  profile_picture_url?: string;
}

export interface AuthResponse {
  message: string;
  user?: User; 
}

export interface ScoreboardEntry {
  user_name: string;
  daily_water: number;
  week_water: number;
  total_water: number;
  profile_picture_url?: string;
}

export enum WaterAmount {
  Small = 200,
  Medium = 500,
}

export interface CloudinaryResponse {
  secure_url: string;
  [key: string]: any;
}