//Returns:  {} <= Result <= source
export function pick<T extends object, K extends keyof T>(
  source: T,
  keep: K[],
): Pick<T, K> {

  const result: Partial<Pick<T, K>> = {};
  //Iterate through list and select only desired keys.  
  for (const key of keep) {
    result[key] = source[key];
  }
  return result as Pick<T, K>;
}
