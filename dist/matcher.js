"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchLabels = matchLabels;
function matchLabels(title, body, rules) {
    const text = `${title} ${body}`.toLowerCase();
    const matched = new Set();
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
