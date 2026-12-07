import { test, expect } from "@playwright/test";

/**
 * Storia di riferimento del Modulo 2 (sezione 1): alle 19:30 San Salvario
 * segna 5 pasti ancora necessari. Una squadra preme "Li porto io": il
 * numero passa a "in arrivo" e dopo la consegna si aggiorna a 0.
 */
test("San Salvario: Li porto io → consegna → ancora necessari a 0", async ({ page }) => {
  await page.goto("pasti/");
  await page.getByLabel("Modalità demo:").selectOption("team_volunteer");
  await page.reload();

  const zoneCard = page
    .locator("div.rounded-2xl", { has: page.getByRole("heading", { name: "San Salvario" }) })
    .first();
  const stillNeeded = zoneCard.locator("p.text-3xl");
  await expect(stillNeeded).toHaveText("5");
  await expect(zoneCard.getByText("ancora necessari")).toBeVisible();

  await zoneCard.getByPlaceholder("N.").fill("5");
  await zoneCard.getByRole("button", { name: "Li porto io" }).click();

  const newAssignmentRow = zoneCard.locator("li", { hasText: "porta 5 pasti — in arrivo" }).last();
  await expect(newAssignmentRow).toBeVisible();

  await newAssignmentRow.getByRole("button", { name: "Consegnati 5" }).click();

  await expect(stillNeeded).toHaveText("0");
});
