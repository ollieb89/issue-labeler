# 🏷️ Issue Labeler

> Automatically label GitHub issues based on title and body content using keyword rules.

[![CI](https://github.com/ollieb89/issue-labeler/actions/workflows/ci.yml/badge.svg)](https://github.com/ollieb89/issue-labeler/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Features

- 🏷️ Auto-labels issues on open, edit, or reopen
- 🔧 Fully configurable via `.github/issue-labeler.yml`
- 🎨 Auto-creates missing labels with correct colors
- 📊 GitHub Actions summary with results
- 💬 Optional comment when labels are applied
- ⚡ Zero runtime deps (ncc bundled)

## Usage

```yaml
name: Issue Labeler

on:
  issues:
    types: [opened, edited, reopened]

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ollieb89/issue-labeler@v1
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
```

## Inputs

| Input | Description | Default |
|-------|-------------|---------|
| `token` | GitHub token | `${{ github.token }}` |
| `config-path` | Path to config file | `.github/issue-labeler.yml` |
| `sync-labels` | Create labels if missing | `true` |
| `comment` | Post comment when labeling | `false` |

## Outputs

| Output | Description |
|--------|-------------|
| `labels-applied` | Comma-separated applied labels |
| `label-count` | Number of labels applied |

## Config File

Create `.github/issue-labeler.yml` in your repo:

```yaml
labels:
  - name: bug
    color: d73a4a
    description: Something is not working
    keywords:
      - bug
      - error
      - broken
      - crash

  - name: feature
    color: 0075ca
    description: New feature or request
    keywords:
      - feature
      - request
      - enhancement
```

> If no config file is found, built-in defaults are used covering: `bug`, `feature`, `documentation`, `question`, `security`, `performance`, `dependencies`, `ci/cd`.

## License

MIT © [ollieb89](https://github.com/ollieb89)

---

## 🔐 Level Up Your Security

Using GitHub Actions? Grab the **[GitHub Actions Security Checklist](https://trivexia.gumroad.com/l/bfsbud)** — 50+ battle-tested checks covering secrets management, supply chain attacks, permission scoping, and runner hardening.
