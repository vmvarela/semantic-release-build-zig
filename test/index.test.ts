import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { verifyConditions, prepare } from '../src/index.js';
import type { PluginContext } from '@vmvarela/semantic-release-shared';

const validConfig = {
  targets: [
    { target: 'x86_64-linux-musl', asset: 'my-cli-x86_64-linux' },
    { target: 'aarch64-macos', asset: 'my-cli-aarch64-macos' },
  ],
  zig_version: '0.16.0',
};

const context: PluginContext = {
  logger: { log: () => {}, error: () => {} },
  nextRelease: { version: '1.0.0' },
  branch: { name: 'main' },
  repositoryUrl: 'https://github.com/vmvarela/my-cli',
  env: {},
  cwd: '/tmp/test',
};

describe('build-zig', () => {
  describe('verifyConditions', () => {
    it('passes valid config', async () => {
      await expect(verifyConditions(validConfig, context)).resolves.toBeUndefined();
    });

    it('rejects missing targets', async () => {
      await expect(
        verifyConditions({ ...validConfig, targets: [] }, context),
      ).rejects.toThrow();
    });

    it('rejects invalid target shape', async () => {
      await expect(
        verifyConditions({ ...validConfig, targets: [{ bad: 'data' }] }, context),
      ).rejects.toThrow();
    });
  });

  describe('prepare', () => {
    it('requires zig installed', async () => {
      await expect(prepare(validConfig, context)).rejects.toThrow(); // zig not available in test
    });
  });
});
