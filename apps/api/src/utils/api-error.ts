export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string = "ERR_GENERAL",
    public details: any = null
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
