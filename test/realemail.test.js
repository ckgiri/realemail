import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { checkEmail, suggestEmail } from 'realemail';
import { suggestInInput } from 'realemail/input';
import { makeTypos } from '../scripts/typos.mjs';

const providers = createRequire(import.meta.url)('email-providers/common.json');
const domain = (text) => suggestEmail(`anna@${text}`)?.slice(5);

test('corrects common mistakes', () => {
  const pairs = {
    'gmial.com': 'gmail.com',
    'gmail.con': 'gmail.com',
    'gmail.co': 'gmail.com',
    'gmail.cm': 'gmail.com',
    'gmil.con': 'gmail.com',
    gmail: 'gmail.com',
    gmailcom: 'gmail.com',
    'gmai.lcom': 'gmail.com',
    'gmail,com': 'gmail.com',
    'gmail..com': 'gmail.com',
    'hotnail.com': 'hotmail.com',
    'hotmal.con': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'yahooo.com': 'yahoo.com',
    'yaho.co.uk': 'yahoo.co.uk',
    'yahoo.co.ku': 'yahoo.co.uk',
    'iclould.com': 'icloud.com',
    'comcast.nte': 'comcast.net',
    'live.con': 'live.com',
    'aool.com': 'aol.com',
    'my-company.con': 'my-company.com',
    'school.ogr': 'school.org',
  };
  for (const [wrong, right] of Object.entries(pairs)) assert.equal(domain(wrong), right, wrong);
});

test('finds nearly all single mistakes in the largest providers', () => {
  for (const name of ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.co.uk']) {
    const typos = makeTypos(name);
    const found = typos.filter((typo) => domain(typo) === name);
    assert.ok(found.length / typos.length >= 0.95, `${name}: ${found.length} of ${typos.length}`);
  }
});

test('leaves real addresses alone', () => {
  assert.deepEqual(
    providers.filter((name) => domain(name)),
    [],
  );
  for (const name of [
    'my-company.com',
    'example.co',
    'mail.com',
    'gmx.com',
    'university.edu',
    'sub.gmail-team.io',
    'bücher.de',
    'live.co',
  ])
    assert.equal(domain(name), undefined, name);
  for (const text of ['', 'anna', '@', 'anna@', '@gmail.com', '   ']) assert.equal(suggestEmail(text), undefined, text);
});

test('keeps the name before the @ as it is', () => {
  assert.equal(suggestEmail('Anna.Smith+shop@GMIAL.com'), 'Anna.Smith+shop@gmail.com');
  assert.equal(suggestEmail('Anna@Gmail.com'), undefined);
  assert.equal(suggestEmail(' anna@gmail.com '), undefined);
  assert.equal(suggestEmail('mailto:anna@gmail.com'), 'anna@gmail.com');
  assert.equal(suggestEmail('anna @gmail.com'), 'anna@gmail.com');
  assert.equal(suggestEmail('anna@@gmail.com'), 'anna@gmail.com');
  assert.equal(suggestEmail('anna@gmail.com.'), 'anna@gmail.com');
});

test('corrects to domains of your own', () => {
  const options = { domains: ['Acme-Tools.com', 'gmaik.com'] };
  assert.equal(suggestEmail('anna@acme-tolls.com', options), 'anna@acme-tools.com');
  assert.equal(suggestEmail('anna@acme-tools.com', options), undefined);
  assert.equal(suggestEmail('anna@gmaik.com', options), undefined);
});

test('tells what is wrong with the form', () => {
  const problem = (text) => checkEmail(text).problem;
  assert.deepEqual(checkEmail('anna@gmail.com'), { valid: true });
  assert.deepEqual(checkEmail('anna@gmial.com'), { valid: true, suggestion: 'anna@gmail.com' });
  assert.deepEqual(checkEmail('anna@gmail'), { valid: false, problem: 'no-ending', suggestion: 'anna@gmail.com' });
  const list = {
    '': 'empty',
    anna: 'no-at',
    '@gmail.com': 'no-name',
    'anna@': 'no-domain',
    'an na@gmail.com': 'space',
    'anna@gm_ail.com': 'wrong-character',
    'an..na@gmail.com': 'wrong-character',
    'anna@-gmail.com': 'wrong-character',
    'anna@1.2.3.4': 'wrong-character',
    [`${'a'.repeat(65)}@gmail.com`]: 'too-long',
  };
  for (const [text, wanted] of Object.entries(list)) assert.equal(problem(text), wanted, text);
  for (const text of ["o'brien+x@example.co.uk", 'jörg@bücher.de', 'अजय@डाटा.भारत', 'a@b.photography'])
    assert.equal(problem(text), undefined, text);
});

test('long texts take no time', () => {
  const start = performance.now();
  for (const text of [
    'a'.repeat(1e5),
    `${'a@'.repeat(5e4)}`,
    `a@${'gmail.'.repeat(2e4)}com`,
    `a@${'g'.repeat(1e5)}.com`,
  ])
    checkEmail(text);
  assert.ok(performance.now() - start < 1000);
});

test('the form helper needs an input', () => {
  assert.throws(() => suggestInInput(null), /input does not exist/);
});
