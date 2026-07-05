export type ServiceSuccess<T> = {
  success: true;
  data: T;
};

export type ServiceError = {
  success: false;
  error: string;
  details?: unknown;
};

export type ServiceResponse<T> = ServiceSuccess<T> | ServiceError;
