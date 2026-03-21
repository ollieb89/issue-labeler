import * as core from '@actions/core';
import * as github from '@actions/github';
import { loadConfig } from './config';
import { matchLabels } from './matcher';

async function run(): Promise<void> {
  try {
    const token = core.getInput('token', { required: true });
    const configPath = core.getInput('config-path') || '.github/labeler.json';
    const dryRun = core.getInput('dry-run') === 'true';

    const context = github.context;
    if (context.eventName !== 'issues') {
      core.info('Not an issues event — skipping');
      return;
    }

    const issue = context.payload.issue;
    if (!issue) {
      core.setFailed('No issue in payload');
      return;
    }

    const rules = loadConfig(configPath);
    const labels = matchLabels(issue.title || '', issue.body || '', rules);

    if (labels.length === 0) {
      core.info('No matching labels found');
      return;
    }

    core.info(`Matched labels: ${labels.join(', ')}`);

    if (dryRun) {
      core.info('[dry-run] Would apply: ' + labels.join(', '));
      return;
    }

    const octokit = github.getOctokit(token);
    await octokit.rest.issues.addLabels({
      owner: context.repo.owner,
      repo: context.repo.repo,
      issue_number: issue.number,
      labels,
    });

    core.info(`Applied labels: ${labels.join(', ')}`);
  } catch (error) {
    core.setFailed((error as Error).message);
  }
}

run();
