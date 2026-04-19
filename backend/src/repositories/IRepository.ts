// Generic repository interface. Every repo follows this shape so the
// service layer doesn't have to know about Mongoose at all.
export interface IRepository<T, CreateDTO = Partial<T>, UpdateDTO = Partial<T>> {
  findById(id: string): Promise<T | null>;
  findOne(query: Record<string, unknown>): Promise<T | null>;
  findAll(query?: Record<string, unknown>): Promise<T[]>;
  create(data: CreateDTO): Promise<T>;
  update(id: string, data: UpdateDTO): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}
