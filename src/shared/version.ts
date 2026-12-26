export const APP_NAME = 'VIVORA';
export const APP_PACKAGE_NAME = 'vivora';
export const APP_VERSION = '7.1.0';
export const RELEASE_LABEL = 'VIVORA V7.1 Full Experience Build';
export const BASELINE_COMMIT = 'dc7065c12eca79c17e063606782e6115d9143368';

export const TOOLCHAIN_PINS = {
  node: '22',
  bun: '1.4.5',
  typescript: '^7.0.2',
  vite: '^8.3.0',
} as const;

export const APP_RELEASE_DATE = '2026-12-26';

export interface SystemVersionInfo {
  name: string;
  packageName: string;
  version: string;
  releaseLabel: string;
  releaseDate: string;
  baselineCommit: string;
  toolchain: typeof TOOLCHAIN_PINS;
}

export function getSystemVersionInfo(): SystemVersionInfo {
  return {
    name: APP_NAME,
    packageName: APP_PACKAGE_NAME,
    version: APP_VERSION,
    releaseLabel: RELEASE_LABEL,
    releaseDate: APP_RELEASE_DATE,
    baselineCommit: BASELINE_COMMIT,
    toolchain: TOOLCHAIN_PINS,
  };
}
