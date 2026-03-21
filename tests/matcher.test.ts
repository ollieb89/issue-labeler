import { matchLabels, LabelRule } from '../src/matcher';

const rules: LabelRule[] = [
  { label: 'bug', keywords: ['bug', 'error', 'broken', 'crash'] },
  { label: 'enhancement', keywords: ['feature', 'enhancement', 'improve'] },
  { label: 'documentation', keywords: ['docs', 'documentation', 'readme'] },
];

describe('matchLabels', () => {
  test('matches keyword in title', () => {
    expect(matchLabels('Found a bug in login', '', rules)).toContain('bug');
  });

  test('matches keyword in body', () => {
    expect(matchLabels('Issue', 'The app crashes on startup', rules)).toContain('bug');
  });

  test('is case-insensitive', () => {
    expect(matchLabels('BUG: Login fails', '', rules)).toContain('bug');
    expect(matchLabels('FEATURE request', '', rules)).toContain('enhancement');
  });

  test('returns deduped labels', () => {
    const result = matchLabels('bug bug bug', 'bug crash', rules);
    const bugCount = result.filter(l => l === 'bug').length;
    expect(bugCount).toBe(1);
  });

  test('returns empty when nothing matches', () => {
    expect(matchLabels('hello world', 'everything is fine', rules)).toEqual([]);
  });

  test('matches multiple labels', () => {
    const result = matchLabels('bug in docs', 'documentation is broken', rules);
    expect(result).toContain('bug');
    expect(result).toContain('documentation');
  });
});
