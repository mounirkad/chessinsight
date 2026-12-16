export class InvalidPgnError extends Error {
  readonly status = 422;
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPgnError';
  }
}
