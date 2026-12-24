import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));

interface PackageJson {
  scripts: Record<string, string>;
  devDependencies?: Record<string, string>;
}

interface PackageLock {
  packages?: Record<string, { devDependencies?: Record<string, string> }>;
}

const readJson = <T>(file: string): T =>
  JSON.parse(readFileSync(root + file, "utf8")) as T;

describe("release script", () => {
  it("release script binary is declared in devDependencies", () => {
    const pkg = readJson<PackageJson>("package.json");
    const bin = pkg.scripts.release.split(/\s+/)[0];

    expect(bin).toBe("commit-and-tag-version");
    expect(pkg.devDependencies?.[bin]).toBeDefined();

    const lock = readJson<PackageLock>("package-lock.json");
    expect(lock.packages?.[""]?.devDependencies?.[bin]).toBeDefined();
    expect(lock.packages?.[`node_modules/${bin}`]).toBeDefined();
  });
});
