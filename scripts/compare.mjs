// Compares the accuracy with other packages: node scripts/compare.mjs
import { createRequire } from 'node:module';
import speller from '@zootools/email-spell-checker';
import { suggestEmail } from '../dist/index.js';
import { makeTypos } from './typos.mjs';

const require = createRequire(import.meta.url);
const mailcheck = require('mailcheck');
const run = speller.run ?? speller.default.run;
const tools = {
  realemail: (domain) => suggestEmail(`anna@${domain}`)?.slice(5),
  mailcheck: (domain) =>
    mailcheck.run({ email: `anna@${domain}`, suggested: (found) => found.domain, empty: () => undefined }),
  '@zootools/email-spell-checker': (domain) => run({ email: `anna@${domain}` })?.domain,
};
const targets = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'yahoo.co.uk',
  'protonmail.com',
  'aol.com',
  'live.com',
  'web.de',
];
const percent = (part, all) => `${Math.round((100 * part) / all)}%`;
const table = {};
for (const [name, suggest] of Object.entries(tools)) {
  const row = (table[name] = {});
  for (const target of targets) {
    const typos = makeTypos(target);
    row[target] = percent(typos.filter((typo) => suggest(typo) === target).length, typos.length);
  }
  for (const [title, list] of [
    ['wrong, all providers', require('email-providers/all.json')],
    ['wrong, common providers', require('email-providers/common.json')],
  ]) {
    row[title] = `${list.filter((domain) => ![undefined, domain].includes(suggest(domain))).length} of ${list.length}`;
  }
}
console.log(table);
