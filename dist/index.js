"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core = __importStar(require("@actions/core"));
const github = __importStar(require("@actions/github"));
const config_1 = require("./config");
const matcher_1 = require("./matcher");
async function run() {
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
        const rules = (0, config_1.loadConfig)(configPath);
        const labels = (0, matcher_1.matchLabels)(issue.title || '', issue.body || '', rules);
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
    }
    catch (error) {
        core.setFailed(error.message);
    }
}
run();
