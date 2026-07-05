import type { ServiceResponse } from "../types/serviceResponsesTypes";

export const successResponse = <T>(data: T): ServiceResponse<T> => {
  return {
    success: true,
    data,
  };
};

export const errorResponse = (
  error: string,
  details?: unknown,
): ServiceResponse<never> => {
  return {
    success: false,
    error,
    details,
  };
};
