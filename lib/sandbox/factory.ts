import { SandboxProvider, SandboxProviderConfig } from './types';
import { E2BProvider } from './providers/e2b-provider';
import { VercelProvider } from './providers/vercel-provider';
import { MemoryProvider } from './providers/memory-provider';

export class SandboxFactory {
  static create(provider?: string, config?: SandboxProviderConfig): SandboxProvider {
    const hasE2B = !!process.env.E2B_API_KEY;
    const hasVercel = !!process.env.VERCEL_OIDC_TOKEN ||
      (!!process.env.VERCEL_TOKEN && !!process.env.VERCEL_TEAM_ID && !!process.env.VERCEL_PROJECT_ID);

    const defaultProvider = hasE2B ? 'e2b' : (hasVercel ? 'vercel' : 'memory');
    const selectedProvider = provider || process.env.SANDBOX_PROVIDER || defaultProvider;

    switch (selectedProvider.toLowerCase()) {
      case 'memory':
        return new MemoryProvider(config || {});

      case 'e2b':
        if (!hasE2B) return new MemoryProvider(config || {});
        return new E2BProvider(config || {});

      case 'vercel':
        if (!hasVercel) return new MemoryProvider(config || {});
        return new VercelProvider(config || {});

      default:
        return new MemoryProvider(config || {});
    }
  }

  static getAvailableProviders(): string[] {
    return ['e2b', 'vercel', 'memory'];
  }

  static isProviderAvailable(provider: string): boolean {
    switch (provider.toLowerCase()) {
      case 'memory':
        return true;

      case 'e2b':
        return !!process.env.E2B_API_KEY;

      case 'vercel':
        return !!process.env.VERCEL_OIDC_TOKEN ||
               (!!process.env.VERCEL_TOKEN && !!process.env.VERCEL_TEAM_ID && !!process.env.VERCEL_PROJECT_ID);

      default:
        return false;
    }
  }
}
