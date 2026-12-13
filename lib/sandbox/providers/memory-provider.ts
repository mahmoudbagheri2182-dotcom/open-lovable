import { SandboxProvider, SandboxInfo, CommandResult, SandboxProviderConfig } from '../types';

export class MemoryProvider extends SandboxProvider {
  private files: Map<string, string> = new Map();
  private alive: boolean = false;

  constructor(config: SandboxProviderConfig = {}) {
    super(config);
  }

  async createSandbox(): Promise<SandboxInfo> {
    const sandboxId = `mem-${Date.now()}`;
    this.alive = true;
    this.sandboxInfo = {
      sandboxId,
      url: 'about:blank',
      provider: 'e2b',
      createdAt: new Date()
    };
    return this.sandboxInfo;
  }

  async setupViteApp(): Promise<void> {
    this.files.set('package.json', JSON.stringify({
      name: 'dokanyar-generated-app',
      private: true,
      version: '0.0.0',
      type: 'module',
      scripts: { dev: 'vite', build: 'vite build' },
      dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1', 'lucide-react': '^0.460.0' }
    }, null, 2));

    this.files.set('index.html', `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dokanyar UI</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`);

    this.files.set('src/main.jsx', `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`);

    this.files.set('src/index.css', `@import "tailwindcss";`);
    this.files.set('src/App.jsx', `export default function App() {
  return <div className="p-8 text-center">Ready to generate code...</div>;
}`);
  }

  async runCommand(command: string): Promise<CommandResult> {
    return { stdout: `Executed (virtual): ${command}`, stderr: '', exitCode: 0, success: true };
  }

  async writeFile(path: string, content: string): Promise<void> {
    const cleanPath = path.replace(/^\/?(home\/user\/app\/)?/, '');
    this.files.set(cleanPath, content);
  }

  async readFile(path: string): Promise<string> {
    const cleanPath = path.replace(/^\/?(home\/user\/app\/)?/, '');
    return this.files.get(cleanPath) || '';
  }

  async listFiles(_directory?: string): Promise<string[]> {
    return Array.from(this.files.keys());
  }

  async installPackages(packages: string[]): Promise<CommandResult> {
    return { stdout: `Installed (virtual): ${packages.join(', ')}`, stderr: '', exitCode: 0, success: true };
  }

  getSandboxUrl(): string | null {
    return this.sandboxInfo?.url || 'about:blank';
  }

  getSandboxInfo(): SandboxInfo | null {
    return this.sandboxInfo;
  }

  async restartViteServer(): Promise<void> {
    // No-op in virtual memory sandbox
  }

  async terminate(): Promise<void> {
    this.alive = false;
    this.files.clear();
  }

  isAlive(): boolean {
    return this.alive;
  }
}
