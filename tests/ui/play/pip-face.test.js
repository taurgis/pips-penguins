/** Pip on the help button is the fox of the icon, in every Pip game. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawings } from '../../../tools/brand/art.mjs';
import { FACE, pipFace } from '../../../src/ui/play/pip-face.js';
import { installBrowser } from '../../app/fake-browser.js';

test('every shape of the face is a shape of the icon', () => {
  const icon = drawings();
  for (const [tag, attributes] of FACE) {
    for (const [name, value] of Object.entries(attributes)) {
      assert.ok(icon.includes(`${name}="${value}"`), `${tag} ${name}="${value}"`);
    }
  }
});

test('the face is a drawing that is not read aloud', () => {
  installBrowser();
  const face = pipFace();
  assert.equal(face.getAttribute('aria-hidden'), 'true');
  assert.equal(face.children.length, FACE.length);
});
