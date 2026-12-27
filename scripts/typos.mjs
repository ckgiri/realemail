const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Letters next to a letter on the keyboard. */
function neighbors(letter) {
  const row = ROWS.findIndex((one) => one.includes(letter));
  if (row < 0) return [];
  const place = ROWS[row].indexOf(letter);
  return [ROWS[row][place - 1], ROWS[row][place + 1], ROWS[row - 1]?.[place], ROWS[row + 1]?.[place]].filter(Boolean);
}

/** Makes all versions of a domain with one typing mistake. */
export function makeTypos(domain) {
  const typos = new Set();
  for (let i = 0; i < domain.length; i++) {
    const [before, after] = [domain.slice(0, i), domain.slice(i + 1)];
    typos.add(before + after);
    typos.add(before + domain[i] + domain[i] + after);
    if (i > 0) typos.add(domain.slice(0, i - 1) + domain[i] + domain[i - 1] + after);
    for (const letter of neighbors(domain[i])) typos.add(before + letter + after);
  }
  typos.delete(domain);
  return [...typos].filter((typo) => !/^\.|\.\.|\.$/.test(typo));
}
