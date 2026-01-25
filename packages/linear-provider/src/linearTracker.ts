import { LinearClient, LinearError, InvalidInputLinearError } from '@linear/sdk';
import { backOff } from 'exponential-backoff';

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

  private async withRateLimitHandling<T>(operation: () => Promise<T>): Promise<T> {
    return backOff(
      async () => {
        try {
          return await operation();
        } catch (err) {
          if (err instanceof LinearError) {
            const rateLimitError = err.errors?.find(
              (e: any) => e.extensions?.code === 'RATELIMITED'
            );
            if (rateLimitError) {
              throw err; // Trigger backoff retry
            }
            if (err instanceof InvalidInputLinearError) {
              throw err; // Don't retry input errors
            }
          }
          throw err;
        }
      },
      {
        numOfAttempts: 5,
        startingDelay: 1000,
        timeMultiple: 2,
        jitter: 'full',
        maxDelay: 30000,
        retry: (err: any) => {
          if (err instanceof InvalidInputLinearError) return false;
          if (err instanceof LinearError) {
            return err.errors?.some((e: any) => e.extensions?.code === 'RATELIMITED') ?? false;
          }
          return true;
        },
      }
    );
  }

  async createIssue(input: IssueCreateInput): Promise<Issue> {
    return this.withRateLimitHandling(async () => {
      const teams = await this.client.teams();
      const team = teams.nodes[0];
      if (!team) {
        throw new Error('No teams found in Linear workspace');
      }

      // Note: TypeScript SDK types don't include externalId/projectId, but Linear GraphQL API supports them
      // Using 'as any' to bypass type checking - these fields work at runtime
      const issueCreate = await this.client.createIssue({
        teamId: team.id,
        title: input.title,
        description: input.description,
        externalId: input.externalId,
        projectId: input.container,  // Map container to projectId
      } as any);

      if (!issueCreate.success || !issueCreate.issue) {
        throw new Error('Failed to create Linear issue');
      }

      return this.mapLinearIssueToIssue(issueCreate.issue);
    });
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue> {
    return this.withRateLimitHandling(async () => {
      const issueUpdate = await this.client.updateIssue(id, {
        title: updates.title,
        description: updates.description,
        assigneeId: updates.assignee,
      });

      if (!issueUpdate.success || !issueUpdate.issue) {
        throw new Error('Failed to update Linear issue');
      }

      return this.mapLinearIssueToIssue(issueUpdate.issue);
    });
  }

  async getIssue(id: string): Promise<Issue> {
    return this.withRateLimitHandling(async () => {
      const issue = await this.client.issue(id);
      if (!issue) {
        throw new Error('Issue not found');
      }
      return this.mapLinearIssueToIssue(issue);
    });
  }

  async listIssues(filter?: IssueFilter): Promise<Issue[]> {
    return this.withRateLimitHandling(async () => {
      const linearFilter: any = {};

      if (filter?.status) {
        linearFilter.state = { name: { eq: filter.status } };
      }
      if (filter?.externalId) {
        linearFilter.externalId = { eq: filter.externalId };
      }
      if (filter?.container) {
        linearFilter.project = { id: { eq: filter.container } };
      }

      const issues = await this.client.issues({
        filter: Object.keys(linearFilter).length > 0 ? linearFilter : undefined,
      });

      return issues.nodes.map((issue) => this.mapLinearIssueToIssue(issue));
    });
  }

  async queryByExternalId(externalId: string): Promise<Issue | null> {
    return this.withRateLimitHandling(async () => {
      // Note: TypeScript SDK types don't include externalId filter, but Linear GraphQL API supports it
      // Using 'as any' to bypass type checking - this field works at runtime
      const issues = await this.client.issues({
        filter: { externalId: { eq: externalId } } as any,
      });

      if (issues.nodes.length === 0) {
        return null;
      }

      return this.mapLinearIssueToIssue(issues.nodes[0]);
    });
  }

  private mapLinearIssueToIssue(linearIssue: any): Issue {
    return {
      id: linearIssue.id,
      title: linearIssue.title,
      description: linearIssue.description || '',
      status: linearIssue.state?.name || 'Unknown',
      assignee: linearIssue.assignee?.id,
      labels: linearIssue.labels?.nodes?.map((label: any) => label.name) || [],
      url: linearIssue.url,
      externalId: linearIssue.externalId,
      identifier: linearIssue.identifier,
      container: linearIssue.project?.id,
    };
  }
}
