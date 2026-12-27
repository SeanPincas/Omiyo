import { defineConfig } from '@playwright/test';
import { clerkSettings } from './tests/support/fakeClerk.ts';

export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.e2e.ts',
	// The tests share one pretend backend, so they take turns.
	workers: 1,
	use: { baseURL: 'http://localhost:4173' },
	webServer: [
		{ command: 'node tests/support/fakeBackend.ts', port: 4174 },
		{
			command: 'npm run build && npm run preview',
			port: 4173,
			env: { API_URL: 'http://localhost:4174', INTERNAL_API_KEY: 'test-key', ...clerkSettings }
		}
	]
});
