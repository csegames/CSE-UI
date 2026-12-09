export type JsonValue = string | number | boolean | null | JsonValue[] | JsonRecord;
export type JsonRecord = { [key: string]: JsonValue };

export function isJsonValue(obj: unknown): obj is JsonValue {
  switch (typeof obj) {
    case 'boolean':
      return true;
    case 'number':
      return true;
    case 'string':
      return true;
    case 'object':
      return obj === null || (Array.isArray(obj) && obj.every(isJsonValue)) || Object.values(obj).every(isJsonValue);
    default:
      return false;
  }
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

export function isOptional<T>(value: unknown, func: (x: unknown) => x is T): value is T | undefined {
  return typeof value === 'undefined' || func(value);
}

export function isRecordOf<T>(value: unknown, func: (x: unknown) => x is T): value is Record<string, T> {
  return typeof value === 'object' && value !== null && Object.values(value).every(func);
}

export function isArrayOf<T>(value: unknown, func: (x: unknown) => x is T): value is T[] {
  return Array.isArray(value) && value.every(func);
}

export function isJsonRecord(value: unknown): value is JsonRecord {
  return isRecordOf(value, isJsonValue);
}
