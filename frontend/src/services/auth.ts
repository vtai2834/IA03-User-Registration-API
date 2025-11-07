import { apiClient } from '../utils/api-client';

export type RegisterPayload = {
  email: string;
  password: string;
};

export type RegisterResponse = {
  message: string;
  user: {
    id: string;
    email: string;
    createdAt: string;
  };
};

export type LoginPayload = RegisterPayload;

export type LoginResponse = RegisterResponse;

export const registerUser = async (payload: RegisterPayload): Promise<RegisterResponse> => {
  const { data } = await apiClient.post<RegisterResponse>('/user/register', payload);
  return data;
};

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>('/user/login', payload);
  return data;
};

