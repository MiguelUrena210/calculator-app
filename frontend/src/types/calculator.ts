export type BinaryOperation = 'add' | 'subtract' | 'multiply' | 'divide' | 'power';
export type Operation = BinaryOperation | 'sqrt' | 'percentage';
export interface CalculationRequest { operation: Operation; a: number; b?: number }
export interface CalculationResponse extends CalculationRequest { result: number }
