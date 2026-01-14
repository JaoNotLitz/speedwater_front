import axios from 'axios';
import { User, ScoreboardEntry, CloudinaryResponse } from '../types';

const API_BASE_URL = 'https://speed-water.vercel.app';
const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dde9f4m4r/image/upload';
const CLOUDINARY_PRESET = 'profilePictureWater';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const authService = {
  login: async (userName: string, password: string): Promise<User> => {
    // The API returns 200 on success but we need to fetch user details or structure it manually
    // Since the /login endpoint might not return full user object in standard REST, 
    // we often store the username and fetch fresh data from scoreboard or similar if needed.
    // However, for this implementation, we will assume successful login allows us to proceed.
    // We will use the scoreboard or a specific get-user logic to hydrate state.
    
    await api.post('/login', { userName, password });
    
    // Hack: Since the provided API spec doesn't explicitly have a "get me" endpoint, 
    // we return a basic user object. The app will refresh stats via scoreboard/context.
    return {
      user_name: userName,
      daily_water: 0,
      week_water: 0,
      total_water: 0,
    };
  },

  signup: async (userName: string, password: string, recoveryEmail: string): Promise<void> => {
    await api.post('/signup', {
      userName,
      password,
      recoveryEmail,
      profilePictureURL: "",
    });
  },
};

export const dataService = {
  getScoreboard: async (): Promise<ScoreboardEntry[]> => {
    const response = await api.get<ScoreboardEntry[]>('/scoreboard');
    return response.data;
  },

  addWater: async (userName: string, amount: number): Promise<void> => {
    await api.patch(`/add-water/${userName}`, { amount });
  },

  updateProfilePicture: async (userName: string, profilePictureURL: string): Promise<void> => {
    await api.patch(`/update-profile/${userName}`, { profilePictureURL });
  },
  
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_PRESET);

    const response = await axios.post<CloudinaryResponse>(CLOUDINARY_URL, formData);
    return response.data.secure_url;
  }
};
