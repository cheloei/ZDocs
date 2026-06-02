import type responseDTO from '../../types/dto/common/responseDTO'

export function successResponse<T>(data: T, statusCode: number = 200): responseDTO<T> {
  return {
    success: true,
    httpStatusCode: statusCode,
    data,
  };
}

export function errorResponse(
  message: string,
  statusCode: number = 400
): responseDTO<null> {
  return {
    success: false,
    httpStatusCode: statusCode,
    error: message,
  };
}