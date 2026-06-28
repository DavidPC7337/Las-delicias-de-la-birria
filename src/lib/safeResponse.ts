import type { UserDTO } from "../dtos/user.dto";

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiError = {
  success: false;
  error: string;
  details?: unknown;
};

type ApiResponse<T> = ApiSuccess<T> | ApiError;

export const successResponse = <T>(data: T): ApiResponse<T> => {
  return {
    success: true,
    data,
  };
};

export const errorResponse = (
  error: string,
  details?: unknown,
): ApiResponse<never> => {
  return {
    success: false,
    error,
    details,
  };
};
