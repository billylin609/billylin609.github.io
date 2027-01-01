// The four top-level sections of the site, in nav order.
//
// `slug` is both the URL and the content directory: a page at
// src/content/<slug>/<name>/index.md is served at /<slug>/<name>/ and listed
// on /<slug>. `category` is the matching front-matter value, which the schema
// in content.config.ts enforces.
export const sections = [
  {
    slug: 'resume',
    label: 'Resume & Portfolio',
    short: 'Resume',
    category: 'Resume',
    title: 'Resume &\nportfolio.',
    lede: 'Where I have worked and studied, and the projects worth showing.',
  },
  {
    slug: 'blog',
    label: 'Development',
    short: 'Development',
    category: 'Develop',
    title: 'Development\nblog.',
    lede: 'Case studies of things I have built and the problems that came up while building them.',
  },
  {
    slug: 'travel',
    label: 'Travel + Gallery',
    short: 'Travel',
    category: 'Travel',
    title: 'Travel +\ngallery.',
    lede: 'Places I have been, and the photographs that came back with me.',
  },
  {
    slug: 'solutions',
    label: 'Solutions',
    short: 'Solutions',
    category: 'Solutions',
    title: 'Work, written out\nin full.',
    lede: 'Course assignments and worked problems, written out so the reasoning is visible, with the equations selectable and each page downloadable as a PDF.',
  },
] as const;

export type Section = (typeof sections)[number];
export type SectionSlug = Section['slug'];

/** The section a collection entry belongs to, taken from its first path segment. */
export const sectionOf = (id: string) =>
  sections.find((s) => s.slug === id.split('/')[0]);

export const sectionBySlug = (slug: string) => sections.find((s) => s.slug === slug);
