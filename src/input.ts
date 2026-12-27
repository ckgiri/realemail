import { suggestEmail, type EmailOptions } from './index.js';

export interface InputOptions extends EmailOptions {
  /** Makes the text of the button. Default: "Did you mean anna@gmail.com?" */
  text?: (suggestion: string) => string;
  /** Runs after someone takes the suggestion. */
  onAccept?: (suggestion: string) => void;
}

/**
 * Shows a button with the suggestion below an input, after someone leaves it. A click on the button corrects the
 * address. Gives a function that removes everything.
 */
export function suggestInInput(input: HTMLInputElement | null, options: InputOptions = {}): () => void {
  if (!input) throw new TypeError('realemail: the input does not exist.');
  const { text = (suggestion) => `Did you mean ${suggestion}?`, onAccept } = options;
  const page = input.ownerDocument;
  // Screen readers read changes in this element. It has to be in the page before the text.
  const status = page.createElement('div');
  status.setAttribute('role', 'status');
  status.className = 'realemail';
  const button = page.createElement('button');
  button.type = 'button';
  input.after(status);
  let suggestion: string | undefined;

  const hide = () => {
    suggestion = undefined;
    status.replaceChildren();
  };
  const check = () => {
    const found = suggestEmail(input.value, options);
    if (found === suggestion) return;
    hide();
    if (!found) return;
    suggestion = found;
    button.textContent = text(found);
    status.append(button);
  };
  const accept = () => {
    if (!suggestion) return;
    const accepted = suggestion;
    input.value = accepted;
    hide();
    input.focus();
    // Frameworks and form checks listen to these events.
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    onAccept?.(accepted);
  };

  input.addEventListener('change', check);
  input.addEventListener('blur', check);
  input.addEventListener('input', hide);
  button.addEventListener('click', accept);
  return () => {
    input.removeEventListener('change', check);
    input.removeEventListener('blur', check);
    input.removeEventListener('input', hide);
    status.remove();
  };
}
