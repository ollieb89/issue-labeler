const core = require('@actions/core');
const github = require('@actions/github');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const DEFAULT_CONFIG = {
  labels: [
    {
      name: 'bug',
      color: 'd73a4a',
      description: 'Something is not working',
      keywords: ['bug', 'error', 'broken', 'fail', 'crash', 'exception', 'not working', 'regression', 'issue', 'defect']
    },
    {
      name: 'feature',
      color: '0075ca',
      description: 'New feature or request',
      keywords: ['feature', 'request', 'enhancement', 'add', 'new', 'implement', 'support', 'wish', 'would be nice', 'proposal']
    },
    {
      name: 'documentation',
      color: '0075ca',
      description: 'Improvements or additions to documentation',
      keywords: ['doc', 'docs', 'documentation', 'readme', 'wiki', 'guide', 'typo', 'spelling', 'unclear', 'explain']
    },
    {
      name: 'question',
      color: 'd876e3',
      description: 'Further information is requested',
      keywords: ['question', 'how to', 'how do', 'help', 'confused', 'clarify', 'understand', "what's", 'why does', 'can i']
    },
    {
      name: 'security',
      color: 'e4e669',
      description: 'Security vulnerability or concern',
      keywords: ['security', 'vulnerability', 'cve', 'exploit', 'injection', 'xss', 'csrf', 'auth', 'permission', 'sensitive']
    },
    {
      name: 'performance',
      color: 'f9d0c4',
      description: 'Performance related issue',
      keywords: ['slow', 'performance', 'speed', 'memory', 'cpu', 'leak', 'optimize', 'latency', 'timeout', 'bottleneck']
    },
    {
      name: 'dependencies',
      color: '0366d6',
      description: 'Dependency related',
      keywords: ['dependency', 'dependencies', 'package', 'upgrade', 'update', 'npm', 'yarn', 'version', 'outdated']
    },
    {
      name: 'ci/cd',
      color: 'e4e669',
      description: 'CI/CD pipeline related',
      keywords: ['ci', 'cd', 'pipeline', 'workflow', 'action', 'deploy', 'build', 'test', 'github actions']
    }
  ]
};

function loadConfig(configPath) {
  try {
    if (fs.existsSync(configPath)) {
      const content = fs.readFileSync(configPath, 'utf8');
      const config = yaml.load(content);
      core.info(`Loaded config from ${configPath}`);
      return config;
    }
  } catch (e) {
    core.warning(`Failed to load config from ${configPath}: ${e.message}`);
  }
  core.info('Using default label config');
  return DEFAULT_CONFIG;
}

function matchesKeywords(text, keywords) {
  const lower = text.toLowerCase();
  return keywords.some(kw => lower.includes(kw.toLowerCase()));
}

function getMatchingLabels(title, body, config) {
  const fullText = `${title} ${body || ''}`;
  const matched = [];
  for (const label of config.labels || []) {
    if (matchesKeywords(fullText, label.keywords || [])) {
      matched.push(label);
    }
  }
  return matched;
}

async function ensureLabel(octokit, owner, repo, label) {
  try {
    await octokit.rest.issues.getLabel({ owner, repo, name: label.name });
  } catch (e) {
    if (e.status === 404) {
      try {
        await octokit.rest.issues.createLabel({
          owner, repo,
          name: label.name,
          color: label.color || 'ededed',
          description: label.description || ''
        });
        core.info(`Created label: ${label.name}`);
      } catch (createErr) {
        core.warning(`Could not create label "${label.name}": ${createErr.message}`);
      }
    }
  }
}

async function run() {
  try {
    const token = core.getInput('token');
    const configPath = core.getInput('config-path');
    const syncLabels = core.getInput('sync-labels') === 'true';
    const postComment = core.getInput('comment') === 'true';

    const octokit = github.getOctokit(token);
    const context = github.context;

    if (context.eventName !== 'issues') {
      core.warning(`This action is designed for "issues" events. Got: ${context.eventName}`);
      core.setOutput('labels-applied', '');
      core.setOutput('label-count', '0');
      return;
    }

    const action = context.payload.action;
    if (!['opened', 'edited', 'reopened'].includes(action)) {
      core.info(`Skipping action: ${action}`);
      core.setOutput('labels-applied', '');
      core.setOutput('label-count', '0');
      return;
    }

    const issue = context.payload.issue;
    const { owner, repo } = context.repo;
    const issueNumber = issue.number;
    const title = issue.title || '';
    const body = issue.body || '';

    core.info(`Processing issue #${issueNumber}: "${title}"`);

    const config = loadConfig(path.join(process.env.GITHUB_WORKSPACE || '.', configPath));
    const matchedLabels = getMatchingLabels(title, body, config);

    if (matchedLabels.length === 0) {
      core.info('No matching labels found.');
      core.setOutput('labels-applied', '');
      core.setOutput('label-count', '0');
      return;
    }

    core.info(`Matched labels: ${matchedLabels.map(l => l.name).join(', ')}`);

    if (syncLabels) {
      for (const label of matchedLabels) {
        await ensureLabel(octokit, owner, repo, label);
      }
    }

    // Get existing labels to avoid duplicates
    const { data: existingLabels } = await octokit.rest.issues.listLabelsOnIssue({
      owner, repo, issue_number: issueNumber
    });
    const existingNames = new Set(existingLabels.map(l => l.name));
    const newLabels = matchedLabels.filter(l => !existingNames.has(l.name));

    if (newLabels.length === 0) {
      core.info('All matched labels already applied.');
      core.setOutput('labels-applied', matchedLabels.map(l => l.name).join(','));
      core.setOutput('label-count', String(matchedLabels.length));
      return;
    }

    await octokit.rest.issues.addLabels({
      owner, repo,
      issue_number: issueNumber,
      labels: newLabels.map(l => l.name)
    });

    core.info(`Applied: ${newLabels.map(l => l.name).join(', ')}`);

    if (postComment && newLabels.length > 0) {
      const labelList = newLabels.map(l => `\`${l.name}\``).join(', ');
      await octokit.rest.issues.createComment({
        owner, repo,
        issue_number: issueNumber,
        body: `🏷️ Auto-labeled this issue with: ${labelList}\n\n*Labels applied by [issue-labeler](https://github.com/ollieb89/issue-labeler)*`
      });
    }

    // Summary
    await core.summary
      .addHeading('🏷️ Issue Labeler Results')
      .addTable([
        [{ data: 'Label', header: true }, { data: 'Status', header: true }],
        ...matchedLabels.map(l => [l.name, existingNames.has(l.name) ? '⏭️ Already applied' : '✅ Applied'])
      ])
      .write();

    core.setOutput('labels-applied', matchedLabels.map(l => l.name).join(','));
    core.setOutput('label-count', String(matchedLabels.length));

  } catch (err) {
    core.setFailed(`Action failed: ${err.message}`);
  }
}

run();
