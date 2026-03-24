import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../constants/config";
import type { HeatmapPoint, MatchResponse, MessageResponse, ProfileResponse } from "../types";

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register = (phone_number: string, display_name: string, password: string) =>
  api.post<{ access_token: string }>("/api/auth/register", { phone_number, display_name, password });

export const login = (phone_number: string, password: string) =>
  api.post<{ access_token: string }>("/api/auth/login", { phone_number, password });

// Profile
export const getMyProfile = () => api.get<ProfileResponse | null>("/api/profile/me");

export const submitQuiz = (data: Record<string, number | string | null>) =>
  api.post<ProfileResponse>("/api/profile/quiz", data);

// Location
export const updateLocation = (latitude: number, longitude: number) =>
  api.post("/api/location", { latitude, longitude });

// Discover
export const discover = (latitude: number, longitude: number) =>
  api.get<ProfileResponse[]>(`/api/discover?latitude=${latitude}&longitude=${longitude}`);

// Swipe
export const swipe = (target_user_id: string, direction: "left" | "right") =>
  api.post<{ matched: boolean; match_id?: string }>("/api/swipe", { target_user_id, direction });

// Matches
export const getMatches = () => api.get<MatchResponse[]>("/api/matches");

export const getMessages = (matchId: string, offset = 0) =>
  api.get<MessageResponse[]>(`/api/matches/${matchId}/messages?offset=${offset}&limit=50`);

export const sendMessage = (matchId: string, content: string) =>
  api.post<MessageResponse>(`/api/matches/${matchId}/messages`, { content });

// Heatmap
export const getHeatmap = (latitude: number, longitude: number) =>
  api.get<HeatmapPoint[]>(`/api/heatmap?latitude=${latitude}&longitude=${longitude}`);
