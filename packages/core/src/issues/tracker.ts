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