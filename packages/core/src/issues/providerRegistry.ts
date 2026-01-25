import * as vscode from 'vscode';
import { IssueTracker } from './tracker';
import { BridgeCapabilities, getDefaultCapabilities, CapabilityProvider } from './capabilities';

const KNOWN_PROVIDERS = [
  'jedwards.linear-tracker-provider',
  'linear-tracker-provider', // Development mode (no publisher prefix)
  // Future providers:
  // 'jedwards.jira-tracker-provider',
  // 'jedwards.github-issues-provider',
];

export class IssueTrackerRegistry {
  private providers: Map<string, IssueTracker> = new Map();

  async discoverProviders(): Promise<void> {
    this.providers.clear();

    // Log all available extensions for debugging
    console.log('All extensions:', vscode.extensions.all.map(e => e.id));

    for (const providerId of KNOWN_PROVIDERS) {
      const ext = vscode.extensions.getExtension(providerId);

      if (!ext) {
        console.log(`Provider ${providerId} not installed`);
        continue;
      }

      try {
        if (!ext.isActive) {
          await ext.activate();
        }

        const api = ext.exports;
        if (api && this.isValidTracker(api)) {
          this.providers.set(providerId, api);
          console.log(`Registered issue tracker provider: ${providerId}`);
        } else {
          console.log(`Provider ${providerId} does not expose a valid IssueTracker API`);
        }
      } catch (error) {
        console.error(`Failed to activate provider ${providerId}:`, error);
      }
    }

    console.log(`Discovered ${this.providers.size} issue tracker provider(s)`);
  }

  private isValidTracker(api: unknown): api is IssueTracker {
    if (!api || typeof api !== 'object') {
      return false;
    }
    const obj = api as Record<string, unknown>;
    return (
      typeof obj.createIssue === 'function' &&
      typeof obj.updateIssue === 'function' &&
      typeof obj.getIssue === 'function' &&
      typeof obj.listIssues === 'function' &&
      typeof obj.queryByExternalId === 'function'  // New required method
    );
  }

  async getProvider(id?: string): Promise<IssueTracker | undefined> {
    // If no providers discovered yet, try discovering
    if (this.providers.size === 0) {
      await this.discoverProviders();
    }

    // If specific ID requested, return that provider
    if (id) {
      return this.providers.get(id);
    }

    // Return the first available provider
    const firstProvider = this.providers.values().next();
    return firstProvider.done ? undefined : firstProvider.value;
  }

  getAvailableProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  hasProviders(): boolean {
    return this.providers.size > 0;
  }

  async selectProvider(): Promise<IssueTracker | undefined> {
    const providers = this.getAvailableProviders();

    if (providers.length === 0) {
      vscode.window.showErrorMessage(
        'No issue tracker providers installed. Install linear-tracker-provider or another provider extension.'
      );
      return undefined;
    }

    if (providers.length === 1) {
      return this.providers.get(providers[0]);
    }

    // Let user select from multiple providers
    const items = providers.map((id) => ({
      label: this.getProviderDisplayName(id),
      description: id,
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select an issue tracker',
    });

    if (!selected) {
      return undefined;
    }

    return this.providers.get(selected.description);
  }

  private getProviderDisplayName(id: string): string {
    const displayNames: Record<string, string> = {
      'jedwards.linear-tracker-provider': 'Linear',
      'jedwards.jira-tracker-provider': 'Jira',
      'jedwards.github-issues-provider': 'GitHub Issues',
    };
    return displayNames[id] || id;
  }

  getCapabilities(): BridgeCapabilities {
    return getDefaultCapabilities(this.getAvailableProviders());
  }
}

// Re-export capabilities types
export { BridgeCapabilities, BRIDGE_API_VERSION } from './capabilities';
