export function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function includes(text: string, searchValue: string): boolean {
  return text.indexOf(searchValue) !== -1;
}

export function pull<T>(array: T[], value: T): T[] {
  let index = array.indexOf(value);
  while (index !== -1) {
    array.splice(index, 1);
    index = array.indexOf(value);
  }
  return array;
}
