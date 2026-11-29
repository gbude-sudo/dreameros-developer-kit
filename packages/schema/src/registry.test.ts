// Loads every real connector under connectors/ and runs the runtime validator
// on the whole set. The type check alone cannot see a duplicate id, an empty
// rule list, or a field that is the right type and the wrong value.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { validateRegistry } from "./validate.js";
import type { Provider } from "./provider.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "connectors");

async function loadConnectors(): Promise<Provider[]> {
  const loaded: Provider[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    const file = join(root, entry.name, "connector.ts");
    assert.ok(existsSync(file), `connectors/${entry.name} has no connector.ts`);
    const module = await import(pathToFileURL(file).href);
    assert.ok(module.connector, `connectors/${entry.name}/connector.ts must export "connector"`);
    assert.equal(module.connector.id, entry.name, `connectors/${entry.name}: id must match its folder name`);
    loaded.push(module.connector as Provider);
  }
  return loaded;
}

test("every connector in connectors/ passes the runtime validator", async () => {
  const connectors = await loadConnectors();
  assert.ok(connectors.length > 0, "no connectors were found");
  const result = validateRegistry(connectors);
  assert.deepEqual(result.errors, []);
});
