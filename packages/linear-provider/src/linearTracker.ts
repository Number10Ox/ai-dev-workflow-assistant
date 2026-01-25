import { LinearClient } from '@linear/sdk';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: string;
  assignee?: string;
  labels?: string[];
  url?: string;
  externalId?: string;      // External system identifier for deduplication
  identifier?: string;      // Human-readable ID (e.g., "ENG-123")
  container?: string;       // Container/project ID (provider-agnostic)
}

export interface IssueCreateInput {
  title: string;
  description: string;
  labels?: string[];
  externalId?: string;      // For deduplication across systems
  container?: string;       // Project/epic/milestone (provider maps to native concept)
}

export interface IssueFilter {
  externalId?: string;      // Query by external ID
  container?: string;       // Filter by container
  status?: string;          // Filter by status
}

export interface IssueTracker {
  createIssue(input: IssueCreateInput): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue>;
  getIssue(id: string): Promise<Issue>;
  listIssues(filter?: IssueFilter): Promise<Issue[]>;
  queryByExternalId(externalId: string): Promise<Issue | null>;
}

export class LinearTracker implements IssueTracker {
  private client: LinearClient;

  constructor(apiKey: string) {
    this.client = new LinearClient({ apiKey });
  }

  async createIssue(input: IssueCreateInput): Promise<Issue> {
    const teams = await this.client.teams();
    const team = teams.nodes[0];
    if (!team) {
      throw new Error('No teams found in Linear workspace');
    }

    const issueCreate = await this.client.createIssue({
      teamId: team.id,
      title: input.title,
      description: input.description,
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

  async listIssues(filter?: IssueFilter): Promise<Issue[]> {
    const issues = await this.client.issues({
      filter: filter?.status ? { state: { name: { eq: filter.status } } } : undefined,
    });
    return issues.nodes.map((issue) => this.mapLinearIssueToIssue(issue));
  }

  async queryByExternalId(externalId: string): Promise<Issue | null> {
    // Linear doesn't have a native externalId field in the base API
    // This would need to use custom fields or metadata
    // For now, return null - will be implemented in a future plan
    return null;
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
      identifier: linearIssue.identifier,
    };
  }
}
