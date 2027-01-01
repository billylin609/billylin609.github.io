// Redirects from the old /coursework/ URLs to their new home under
// /solutions/courses/, computed from the folder tree so the list never goes
// stale. See docs/detailed-design/solutions/README.md §2.
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const COURSES = 'src/content/solutions/courses';

function* pageDirs(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (existsSync(join(p, 'index.md'))) yield p;
    yield* pageDirs(p);
  }
}

/**
 * `{ '/coursework/<path>': '/solutions/courses/<path>', '/coursework': '/solutions' }`
 * @returns {Record<string, string>}
 */
export function courseworkRedirects(root = COURSES) {
  /** @type {Record<string, string>} */
  const redirects = { '/coursework': '/solutions' };
  if (!existsSync(root)) return redirects;
  for (const dir of pageDirs(root)) {
    const path = relative(root, dir).split(sep).join('/');
    redirects[`/coursework/${path}`] = `/solutions/courses/${path}`;
  }
  return redirects;
}
