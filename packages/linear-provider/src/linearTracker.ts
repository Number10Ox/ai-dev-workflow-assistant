import { LinearClient } from '@linear/sdk';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: string;
  assignee?: string;
  labels?: string[];
  url?: string;
}

export interface IssueTracker {
  createIssue(title: string, description: string, labels?: string[]): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue>;
  getIssue(id: string): Promise<Issue>;
  listIssues(status?: string): Promise<Issue[]>;
}

export class LinearTracker implements IssueTracker {
  private client: LinearClient;

  constructor(apiKey: string) {
    this.client = new LinearClient({ apiKey });
  }

  async createIssue(title: string, description: string, labels?: string[]): Promise<Issue> {
    const teams = await this.client.teams();
    const team = teams.nodes[0];
    if (!team) {
      throw new Error('No teams found in Linear workspace');
    }

    const issueCreate = await this.client.createIssue({
      teamId: team.id,
      title,
      description,
    });

    if (!issueCreate.success || !issueCreate.issue) {
      throw new Error('Failed to create Linear issue');
    }

    const linearIssue = issueCreate.issue;
    return this.mapLinearIssueToIssue(linearIssue);
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue> {
    const issueUpdate = await this.client.updateIssue(id, {
      title: updates.title,
      description: updates.description,
      assigneeId: updates.assignee,
    });

    if (!issueUpdate.success || !issueUpdate.issue) {
      throw new Error('Failed to update Linear issue');
    }

    return this.mapLinearIssueToIssue(issueUpdate.issue);
  }

  async getIssue(id: string): Promise<Issue> {
    const issue = await this.client.issue(id);
    if (!issue) {
      throw new Error('Issue not found');
    }
    return this.mapLinearIssueToIssue(issue);
  }

  async listIssues(status?: string): Promise<Issue[]> {
    const issues = await this.client.issues({
      filter: status ? { state: { name: { eq: status } } } : undefined,
    });
    return issues.nodes.map((issue) => this.mapLinearIssueToIssue(issue));
  }

  private mapLinearIssueToIssue(linearIssue: any): Issue {
    return {
      id: linearIssue.id,
      title: linearIssue.title,
      description: linearIssue.description || '',
      status: linearIssue.state?.name || 'Unknown',
      assignee: linearIssue.assignee?.id,
      labels: linearIssue.labels?.nodes?.map((label: any) => label.name) || [],
      url: `https://linear.app/issue/${linearIssue.identifier}`,
    };
  }
}
