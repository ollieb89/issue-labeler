# issue-labeler

> Auto-label GitHub issues by title/body keyword matching.

[![CI](https://github.com/ollieb89/issue-labeler/actions/workflows/ci.yml/badge.svg)](https://github.com/ollieb89/issue-labeler/actions/workflows/ci.yml)

## What it does

Automatically applies labels to new issues based on keyword matches in the title and body. Configure rules in a JSON file, supports dry-run mode.

## Usage

```yaml
name: Label Issues
on:
  issues:
    types: [opened, edited]

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: ollieb89/issue-labeler@v1.0.0
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          config-path: .github/labeler.json
          dry-run: false
```

## Configuration

Create `.github/labeler.json`:

```json
[
  { "label": "bug", "keywords": ["bug", "error", "broken", "crash"] },
  { "label": "enhancement", "keywords": ["feature", "enhancement", "improve"] },
  { "label": "documentation", "keywords": ["docs", "documentation", "readme"] }
]
```

## Inputs

| Input | Required | Default | Description |
|-------|----------|---------|-------------|
| `token` | ✅ | — | GitHub token |
| `config-path` | ❌ | `.github/labeler.json` | Path to label config |
| `dry-run` | ❌ | `false` | Log without applying |

## Features

- 🏷️ Keyword-based label matching
- 🔍 Searches both title and body
- 🔤 Case-insensitive matching
- 🚫 No duplicate labels
- 🧪 Dry-run mode

## Keywords

github-actions, issue-labeler, automation, label, github, developer-tools, ci-cd

## License

MIT © 2026 ollieb89
