# On-screen keyboard

Built on 2026-12-29 from Sean's design C (black ink), with his light version. For people without Japanese
keys. It is on every page.

## What it does

| Part | Design |
|---|---|
| Button | Round and red, lower left on every page. Black while the keyboard is open. Pressing it again closes the keyboard |
| Opening | The keyboard grows out of the button to the middle of the window. Closing shrinks it back into the button |
| Head, left | Hiragana, Katakana, QWERTY |
| Head, middle | A long rounded line. Hold it to move the keyboard anywhere |
| Head, right | Sun and moon for light or dark, and the X |
| Keys | Every kana with its English sound. ゛ makes が of か, ゜ makes ぱ of は, 小 makes っ of つ, ー is a long sound |
| Phones and tablets | The same keys in the same places as on a laptop. On phones the English sound stands under the character |

- A key gets a red line when it is pointed at, and is full red while it is pressed. Enter is always red.
- It starts dark, with hiragana. The browser remembers the last keys and colors.
- It never covers the field that is typed in: then it stands right under or above that field.
- It types into the field that was used last, also in a dialog such as Edit word.
- While it is open, a phone does not show its own keyboard.
- In a Japanese field, QWERTY letters turn into kana, as with a real keyboard.

## Where it is in the code

`features/keyboard/`: `OnScreenKeyboard.svelte` is the button and the place, `KeyboardPanel.svelte` the
keyboard, `keys.ts` what is on the keys, `marks.ts` the keys ゛ ゜ 小, `typeInto.ts` how it types.
Tests: `tests/keyboard.e2e.ts`.
