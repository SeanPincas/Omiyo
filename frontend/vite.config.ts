import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';

/** Shows one address to open, instead of the container's internal ones. */
const showAddress: Plugin = {
	name: 'omiyo-show-address',
	configureServer(server) {
		server.printUrls = () => {
			const { port } = server.config.server;
			server.config.logger.info(`Omiyo frontend: http://localhost:${port}`);
		};
	}
};

export default defineConfig({
	// The backend allows exactly this address, so never move to another port.
	server: {
		port: 5173,
		strictPort: true,
		// Docker on Windows has to look at every file again and again to notice a change. Ten times
		// a second, the default, kept it so busy that pages took many seconds to open.
		watch: { interval: 1500, binaryInterval: 10_000 },
		// Prepares the pages when it starts, so the first visit does not wait for all of them
		warmup: {
			ssrFiles: ['./src/hooks.server.ts', './src/routes/**/*.{svelte,ts}'],
			clientFiles: ['./src/routes/**/*.svelte']
		}
	},
	plugins: [
		showAddress,
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			// Links in a layout stay when the page changes, so they must not depend on the address
			paths: { relative: false }
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
