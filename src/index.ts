import { BuildZigConfigSchema, exec } from '@vmvarela/semantic-release-shared';
import type { BuildZigConfig, PluginContext, PrepareResult } from '@vmvarela/semantic-release-shared';

export async function verifyConditions(
  pluginConfig: unknown,
  _context: PluginContext,
): Promise<void> {
  BuildZigConfigSchema.parse(pluginConfig);
}

export async function prepare(
  pluginConfig: unknown,
  context: PluginContext,
): Promise<PrepareResult> {
  const config = BuildZigConfigSchema.parse(pluginConfig) as BuildZigConfig;
  const { targets, bundle_sqlite } = config;
  const version = context.nextRelease.version;
  const cwd = context.cwd;

  const artifacts = [];

  for (const target of targets) {
    const ext = target.ext ?? '';
    const assetName = `${target.asset}${ext}`;

    const buildArgs = [
      'build',
      `-Dtarget=${target.target}`,
      '-Doptimize=ReleaseSafe',
      `-Dversion=${version}`,
    ];
    if (bundle_sqlite) {
      buildArgs.push('-Dbundle-sqlite=true');
    }

    context.logger.log(`[build-zig] Building ${target.target}...`);
    await exec('zig', buildArgs, { cwd });

    // Copy binary from zig-out/bin/ to dist/ (read dir in case name differs)
    await exec('mkdir', ['-p', 'dist'], { cwd });
    const { stdout } = await exec('ls', ['zig-out/bin/'], { cwd });
    const binaryName = stdout.trim().split('\n')[0];
    if (!binaryName) {
      throw new Error(`build-zig: no binary found in zig-out/bin/ for target ${target.target}`);
    }
    await exec('cp', [`zig-out/bin/${binaryName}`, `dist/${assetName}`], { cwd });

    artifacts.push({
      path: `dist/${assetName}`,
      name: assetName,
      type: 'binary' as const,
      target: target.target,
    });
  }

  return { artifacts };
}
