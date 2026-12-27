import { ENDINGS, POPULAR, REAL } from './domains.js';

export interface EmailOptions {
  /** More domains to correct to, for example the one of your company. They win against the built-in ones. */
  domains?: readonly string[];
}

/** What is wrong with the form of an address. */
export type EmailProblem =
  'empty' | 'no-at' | 'no-name' | 'no-domain' | 'no-ending' | 'space' | 'wrong-character' | 'too-long';

export interface EmailCheck {
  /** Tells if the address has the right form. It does not tell if the mailbox exists. */
  valid: boolean;
  problem?: EmailProblem;
  /** The address that the person probably wanted to write. */
  suggestion?: string;
}

const LETTERS = /^[\p{L}\p{M}\p{N}]$/u;

/** Counts the changes between two words: a missing, extra, wrong or swapped letter. Stops above the limit. */
function countChanges(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const isSame = a[i - 1] === b[j - 1];
      let best = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + (isSame ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, before[j - 2]! + 1);
      row.push(best);
    }
    before = last;
    last = row;
  }
  return last[b.length]!;
}

/** Splits "yahoo.co.uk" into "yahoo" and "co.uk". */
function split(domain: string): [name: string, ending: string] {
  const dot = domain.indexOf('.');
  return dot < 0 ? [domain, ''] : [domain.slice(0, dot), domain.slice(dot + 1)];
}

/** Rates how probable it is that someone wanted to write the target. Gives undefined when it is not probable. */
function rate(domain: string, target: string): number | undefined {
  const [targetName, targetEnding] = split(target);
  const [name, ending] = split(domain);

  // "gmail", "gmailcom" and "gmail,com"
  if (!ending) {
    if (name === targetName && targetName.length > 3) return 1;
    const joined = targetName + targetEnding.replaceAll('.', '');
    return targetName.length > 3 && countChanges(name, joined, 1) <= (joined.length > 7 ? 1 : 0) ? 1.5 : undefined;
  }

  // "gmai.lcom": only the dot is in the wrong place.
  if (targetName.length > 4 && domain.replaceAll('.', '') === target.replaceAll('.', '')) return 1;

  // Short names such as "aol" are close to too many real ones.
  const allowed = targetName.length < 5 ? 0 : targetName.length < 7 ? 1 : 2;
  // "gmaill.com" has one change, and people nearly always get the first letter right.
  let inName = countChanges(name, targetName, 2);
  // "aool.com": a letter was pressed two times.
  const isDoubled = inName === 1 && name.length > targetName.length && name.replace(/(.)\1/g, '$1') === targetName;
  const isLongShot =
    inName === 2 &&
    targetName.length === 5 &&
    name[0] === targetName[0] &&
    name.at(-1) === targetName.at(-1) &&
    ending === targetEnding;
  if (inName > allowed && !isLongShot && !isDoubled) return undefined;
  // With two changes, another first letter is probably another name, such as "coxmail" and "hotmail".
  if (inName > 1 && name[0] !== targetName[0]) return undefined;
  if (inName > 0 && name[0] !== targetName[0]) inName += 0.5;

  if (ending === targetEnding) return inName;
  if (ENDINGS[ending] === targetEnding) return inName + 0.5;
  if (targetEnding === 'net' && ['ne', 'et', 'n'].includes(ending) && targetName.length > 4 && inName < 1.5)
    return inName + 1;
  // Short names need an ending that cannot be real.
  if (targetName.length < 5 || inName > 1.5) return undefined;
  // "co", "cm" and "om" are real countries, but not for these providers.
  const isCut = targetEnding === 'com' && ['co', 'cm', 'om', 'c', 'm', 'coim', 'co.com', 'com.com'].includes(ending);
  const isClose = targetEnding.length > 3 && ending.length > 3 && countChanges(ending, targetEnding, 1) === 1;
  return isCut || isClose ? inName + 1 : undefined;
}

function correctDomain(domain: string, own: readonly string[]): string | undefined {
  const known = own.map((one) => one.toLowerCase());
  if (known.includes(domain) || REAL.has(domain) || POPULAR.includes(domain)) return undefined;
  let best: string | undefined;
  let bestRate = Infinity;
  for (const target of [...known, ...POPULAR]) {
    const rated = rate(domain, target);
    if (rated !== undefined && rated < bestRate) [best, bestRate] = [target, rated];
  }
  if (best) return best;
  // "mycompany.con": the name is unknown, but the ending cannot be right.
  const dot = domain.lastIndexOf('.');
  const ending = domain.slice(dot + 1);
  const right = Object.hasOwn(ENDINGS, ending) ? ENDINGS[ending] : undefined;
  return dot > 0 && right ? `${domain.slice(0, dot)}.${right}` : undefined;
}

/** Removes characters that come from typing or copying, and cannot be meant. */
function clean(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/gu, '')
    .trim()
    .replace(/^(?:mailto:|<)/i, '')
    .replace(/[>,;.]+$/, '');
}

function findProblem(text: string): EmailProblem | undefined {
  if (text === '') return 'empty';
  if (/\s/.test(text)) return 'space';
  const at = text.lastIndexOf('@');
  if (at < 0) return 'no-at';
  const name = text.slice(0, at);
  const domain = text.slice(at + 1);
  if (!name) return 'no-name';
  if (!domain) return 'no-domain';
  if (text.length > 254 || name.length > 64) return 'too-long';
  if (!/^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~-]+(?:\.[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~-]+)*$/u.test(name))
    return 'wrong-character';
  const labels = domain.split('.');
  const isLabel = (label: string) =>
    label.length <= 63 &&
    !label.startsWith('-') &&
    !label.endsWith('-') &&
    [...label].every((letter) => letter === '-' || LETTERS.test(letter));
  if (!labels.every((label) => label !== '' && isLabel(label))) return 'wrong-character';
  if (labels.length < 2) return 'no-ending';
  return /^\p{N}+$/u.test(labels.at(-1)!) ? 'wrong-character' : undefined;
}

/** Gives the address that the person probably wanted to write. Gives undefined when nothing looks wrong. */
export function suggestEmail(text: string, options: EmailOptions = {}): string | undefined {
  const typed = clean(text);
  // People press space, comma or two dots in place of one dot, and the "@" two times.
  const fixed = typed.replace(/\s+/g, '').replace(/@{2,}/, '@');
  const at = fixed.lastIndexOf('@');
  if (at < 1) return undefined;
  const domain = fixed
    .slice(at + 1)
    .replace(/[,;:/]/g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.-]+/, '')
    .toLowerCase();
  if (!domain) return undefined;
  const result = `${fixed.slice(0, at)}@${correctDomain(domain, options.domains ?? []) ?? domain}`;
  const isSame = result.toLowerCase() === text.trim().toLowerCase();
  return isSame || findProblem(result) ? undefined : result;
}

/** Checks the form of an address, and looks for typing mistakes. */
export function checkEmail(text: string, options?: EmailOptions): EmailCheck {
  const problem = findProblem(text.trim());
  const suggestion = suggestEmail(text, options);
  return { valid: !problem, ...(problem && { problem }), ...(suggestion && { suggestion }) };
}
