import { expect, test } from "@playwright/test";
import { FIGURE_ROUTES, INSTANCE_URL, LOCAL_URL } from "./constants";
import { newLocalContext, newProfileRatesInstanceContext } from "./helpers/contexts";
import { readFigures } from "./helpers/figures";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession } from "./helpers/instanceSession";
import { exportLocalBackup, loadLocalDemo } from "./helpers/localDemo";

test("the demo backup gives the same figures in local mode and on the instance", async ({ browser }, testInfo) => {
  const localContext = await newLocalContext(browser);
  const local = await localContext.newPage();
  await loadLocalDemo(local);
  const file = await exportLocalBackup(local, testInfo);
  const expected = await readFigures(local, LOCAL_URL);
  await localContext.close();
  for (const route of FIGURE_ROUTES) expect(expected[route], route).toMatch(/\d/);

  const contextA = await newProfileRatesInstanceContext(browser);
  const pageA = await contextA.newPage();
  await ensureSession(pageA);
  await importBackupFile(pageA, file);
  const imported = await readFigures(pageA, INSTANCE_URL);
  for (const route of FIGURE_ROUTES) expect(imported[route], `import ${route}`).toBe(expected[route]);

  await pageA.reload();
  const reloaded = await readFigures(pageA, INSTANCE_URL);
  for (const route of FIGURE_ROUTES) expect(reloaded[route], `reload ${route}`).toBe(expected[route]);

  const contextB = await newProfileRatesInstanceContext(browser);
  const pageB = await contextB.newPage();
  await ensureSession(pageB);
  const second = await readFigures(pageB, INSTANCE_URL);
  for (const route of FIGURE_ROUTES) expect(second[route], `second context ${route}`).toBe(expected[route]);

  await contextA.close();
  await contextB.close();
});
