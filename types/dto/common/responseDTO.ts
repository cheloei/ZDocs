export default interface responseDTO<T>{
    success: boolean,
    httpStatusCode: number,
    data?: T,
    error?: string
}