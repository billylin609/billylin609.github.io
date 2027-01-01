import { describe, expect, it } from 'vitest';
import { courseworkRedirects } from '../../src/plugins/coursework-redirects.mjs';

describe('courseworkRedirects', () => {
  const r = courseworkRedirects();

  it('sends the old section to /solutions', () => {
    expect(r['/coursework']).toBe('/solutions');
  });

  it('maps every course page to its new path', () => {
    expect(r['/coursework/syde572/assignment1']).toBe('/solutions/courses/syde572/assignment1');
    expect(r['/coursework/syde572/assignment5']).toBe('/solutions/courses/syde572/assignment5');
  });

  it('does not treat figure folders as pages', () => {
    expect(Object.keys(r).some((k) => k.includes('/figs'))).toBe(false);
  });
});
