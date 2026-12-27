# realemail

Finds typing mistakes in email addresses, such as `gmial.com`, and suggests the right address.

[![npm version](https://img.shields.io/npm/v/realemail?color=cb3837&logo=npm)](https://www.npmjs.com/package/realemail)
[![CI](https://github.com/ckgiri/realemail/actions/workflows/ci.yml/badge.svg)](https://github.com/ckgiri/realemail/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**[Try the demo](https://ckgiri.github.io/realemail/)**

![An email field with "anna@gmial.com" and the question "Did you mean anna@gmail.com?"](https://raw.githubusercontent.com/ckgiri/realemail/main/docs/hint.png)

- It works in browsers and in Node.js, without any server or network request.
- It rarely "corrects" a real address. The numbers are [below](#compared-with-other-packages).
- It also tells what is wrong with the form of an address, such as a missing `@`.
- It can show the question "Did you mean …?" below an input for you.
- It has TypeScript types and zero dependencies.

It does not check if a mailbox exists. Only an email with a link to confirm can do that.

```sh
npm install realemail
```

## Use

```js
import { suggestEmail } from 'realemail';

suggestEmail('anna@gmial.com'); // 'anna@gmail.com'
suggestEmail('anna@gmail,com'); // 'anna@gmail.com'
suggestEmail('anna@my-company.con'); // 'anna@my-company.com'
suggestEmail('anna@gmail.com'); // undefined, nothing looks wrong
```

Always ask the person, and never change the address by yourself. An unusual address can be right.

### In a form

```js
import { suggestInInput } from 'realemail/input';

suggestInInput(document.querySelector('#email'));
```

After someone leaves the input, a button with the suggestion appears below it. A click on it corrects the address. Screen readers read the suggestion.

The button is in an element with the class `realemail`, so you can style it:

```css
.realemail button {
  color: #a33;
}
```

To use another language, or to run code after a click:

```js
suggestInInput(input, {
  text: (email) => `Meinten Sie ${email}?`,
  onAccept: (email) => console.log(email),
});
```

`suggestInInput` gives a function that removes the helper.

### Check the form of an address

```js
import { checkEmail } from 'realemail';

checkEmail('anna@gmial.com'); // { valid: true, suggestion: 'anna@gmail.com' }
checkEmail('anna@gmail'); // { valid: false, problem: 'no-ending', suggestion: 'anna@gmail.com' }
checkEmail('anna'); // { valid: false, problem: 'no-at' }
```

The problems are `empty`, `no-at`, `no-name`, `no-domain`, `no-ending`, `space`, `wrong-character` and `too-long`. Letters of all languages are allowed.

### Domains of your own

```js
suggestEmail('anna@acme-tolls.com', { domains: ['acme-tools.com'] }); // 'anna@acme-tools.com'
```

All three functions take this option.

## Compared with other packages

The test makes all addresses with one typing mistake: a missing, doubled or swapped letter, or a letter next to the right one on the keyboard. It also takes 8,760 domains of real mail providers from the package `email-providers`, which should stay as they are.

| Package                              | Mistakes found in `gmail.com` | in `hotmail.com` | in `aol.com` | Real domains wrongly corrected |
| ------------------------------------ | ----------------------------- | ---------------- | ------------ | ------------------------------ |
| realemail 1.0                        | 96%                           | 100%             | 46%          | 46 of 8,760                    |
| `mailcheck` 1.1                      | 98%                           | 88%              | 91%          | 1,878 of 8,760                 |
| `@zootools/email-spell-checker` 1.13 | 98%                           | 90%              | 91%          | 660 of 8,760                   |

realemail finds fewer mistakes in short names such as `aol.com`, `live.com` and `web.de`. Too many real domains look like them, for example `all.com` and `love.com`.

The list of 8,760 domains also helped to make the rules, and it contains some wrong domains such as `gmial.com`. Run `node scripts/compare.mjs` to see all numbers.

## Change from mailcheck

```diff
-Mailcheck.run({
-  email,
-  suggested: (suggestion) => show(suggestion.full),
-  empty: () => hide(),
-});
+const suggestion = suggestEmail(email);
+if (suggestion) show(suggestion);
+else hide();
```

## License

[MIT](LICENSE)
