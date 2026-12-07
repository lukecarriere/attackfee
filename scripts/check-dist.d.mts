export type PackageMeta = {
  name?: string;
  private?: boolean;
  publishConfig?: { access?: string; provenance?: boolean };
};

export function provenanceFault(meta: PackageMeta, packageName?: string): string;

export function packageProvenance(packagesDir: string): { name: string; fault: string }[];
