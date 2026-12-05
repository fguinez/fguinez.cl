export interface TextRun {
  text: string;
  emphasis: boolean;
}

/** Splits `*word*` spans out of plain text: the only inline markup a profile summary allows. */
export function splitEmphasis(text: string): TextRun[] {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, index) => ({ text: part, emphasis: index % 2 === 1 }))
    .filter((run) => run.text !== '');
}
