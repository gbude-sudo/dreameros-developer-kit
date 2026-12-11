// Packs the schema package the way npm publish does, installs the tarball in
// an empty folder, and imports it from plain Node. This is the check that the
// published package works for someone who does not use TypeScript.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const work = mkdtempSync(join(tmpdir(), "dros-pack-"));

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", shell: process.platform === "win32" });
  if (r.status !== 0) {
    console.error(`FAILED: ${cmd} ${args.join(" ")}\n${r.stdout}\n${r.stderr}`);
    process.exit(1);
  }
  return r.stdout.trim();
}

try {
  const tarball = run("npm", ["pack", "--pack-destination", work], join(root, "packages", "schema")).split("\n").pop();
  const app = join(work, "app");
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, "package.json"), JSON.stringify({ name: "app", private: true, type: "module" }));
  run("npm", ["install", "--no-audit", "--no-fund", join(work, tarball)], app);
  writeFileSync(
    join(app, "check.mjs"),
    [
      'import { validateConnector, validateRegistry } from "@dreameros/connectors-schema";',
      'const good = { id: "my_tool", name: "My Tool", category: "work", auth_mode: "oauth", status: "coming_online", icon_slug: "my-tool", tagline: "One line.", tier_required: "light", ifp_rules: ["Reads your task list."] };',
      "const a = validateConnector(good);",
      'const b = validateConnector({ ...good, id: "Bad Id" });',
      "const c = validateRegistry([good, good]);",
      'if (!a.valid) { console.error("a good connector was rejected", a.errors); process.exit(1); }',
      'if (b.valid) { console.error("a bad id was accepted"); process.exit(1); }',
      'if (c.valid) { console.error("a repeated id was accepted"); process.exit(1); }',
      'console.log("pack check ok: good accepted, bad id rejected, repeated id rejected");',
    ].join("\n"),
  );
  console.log(run("node", ["check.mjs"], app));
} finally {
  rmSync(work, { recursive: true, force: true });
}
