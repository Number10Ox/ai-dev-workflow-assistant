// Re-export capabilities for consumers
export { BridgeCapabilities, BRIDGE_API_VERSION } from './issues/capabilities';

// Re-export registry
export { IssueTrackerRegistry } from './issues/providerRegistry';

// Re-export tracker interfaces
export { Issue, IssueCreateInput, IssueFilter, IssueTracker } from './issues/tracker';
