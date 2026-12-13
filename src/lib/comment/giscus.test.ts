import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyGiscusMessage, getGiscusDiscussionUrl, getGiscusOrigin, getGiscusTerm } from './giscus';

test('getGiscusTerm mirrors giscus pathname mapping', () => {
  assert.equal(getGiscusTerm('/'), 'index');
  assert.equal(getGiscusTerm('/post/hello-world'), 'post/hello-world');
  assert.equal(getGiscusTerm('/post/hello-world/'), 'post/hello-world/');
  assert.equal(getGiscusTerm('/post/notes.md'), 'post/notes');
});

test('getGiscusDiscussionUrl searches the page term', () => {
  assert.equal(
    getGiscusDiscussionUrl('lvdao222/lvdao-blog', 'post/hello world'),
    'https://github.com/lvdao222/lvdao-blog/discussions?discussions_q=post%2Fhello%20world',
  );
  assert.equal(getGiscusDiscussionUrl('lvdao222/lvdao-blog', ''), 'https://github.com/lvdao222/lvdao-blog/discussions');
});

test('getGiscusOrigin falls back to the public host', () => {
  assert.equal(getGiscusOrigin(undefined), 'https://giscus.app');
  assert.equal(getGiscusOrigin('https://giscus.example.com/'), 'https://giscus.example.com');
  assert.equal(getGiscusOrigin('not a url'), 'https://giscus.app');
});

test('classifyGiscusMessage ignores foreign origins and payloads', () => {
  const origin = 'https://giscus.app';
  assert.equal(classifyGiscusMessage({ origin: 'https://evil.example', data: { giscus: {} } }, origin), 'ignore');
  assert.equal(classifyGiscusMessage({ origin, data: null }, origin), 'ignore');
  assert.equal(classifyGiscusMessage({ origin, data: { giscus: 'nope' } }, origin), 'ignore');
  assert.equal(classifyGiscusMessage({ origin, data: { giscus: {} } }, origin), 'ignore');
});

test('classifyGiscusMessage reports readiness and real failures', () => {
  const origin = 'https://giscus.app';
  assert.equal(classifyGiscusMessage({ origin, data: { giscus: { resizeHeight: 320 } } }, origin), 'ready');
  assert.equal(classifyGiscusMessage({ origin, data: { giscus: { error: 'Discussion not found' } } }, origin), 'ignore');
  assert.equal(classifyGiscusMessage({ origin, data: { giscus: { error: 'giscus is not installed' } } }, origin), 'error');
});
