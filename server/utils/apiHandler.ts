// server/utils/apiHandler.ts
import type responseDTO from '~~/types/dto/common/responseDTO';

function isResponseDTO(obj: any): obj is responseDTO<any> {
  return obj && typeof obj === 'object' && 'success' in obj && 'httpStatusCode' in obj;
}

export async function handleApi<T>(
  event: any,
  callback: () => Promise<T>
): Promise<responseDTO<any>> {
  try {
    const result = await callback();
    if (isResponseDTO(result)) {
      event.node.res.statusCode = result.httpStatusCode;
      return result;
    }
    event.node.res.statusCode = 200;
    return {
      success: true,
      httpStatusCode: 200,
      data: result,
    };
  } catch (error: any) {
    const statusCode = error.statusCode || 500;
    event.node.res.statusCode = statusCode;
    return {
      success: false,
      httpStatusCode: statusCode,
      error: error.message || 'Internal error',
    };
  }
}