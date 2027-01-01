import { describe, expect, it } from 'vitest';
import { sections, sectionOf } from '../../src/data/sections';

describe('sections', () => {
  it('has unique, lowercase slugs', () => {
    const slugs = sections.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('has unique categories', () => {
    const cats = sections.map((s) => s.category);
    expect(new Set(cats).size).toBe(cats.length);
  });

  it('finds the section from an entry id', () => {
    expect(sectionOf('blog/some-post')?.slug).toBe('blog');
    expect(sectionOf('nowhere/x')).toBeUndefined();
  });
});
