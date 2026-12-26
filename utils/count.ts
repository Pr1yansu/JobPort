const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** "three applications", "1 job": small numbers as words, for sentences. */
export const inWords = (count: number, one: string, many = `${one}s`) =>
  `${WORDS[count] ?? count} ${count === 1 ? one : many}`;

export const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
