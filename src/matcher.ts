export interface LabelRule {
  label: string;
  keywords: string[];
}

export function matchLabels(title: string, body: string, rules: LabelRule[]): string[] {
  const text = `${title} ${body}`.toLowerCase();
  const matched = new Set<string>();
  for (const rule of rules) {
    for (const keyword of rule.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        matched.add(rule.label);
        break;
      }
    }
  }
  return Array.from(matched);
}
