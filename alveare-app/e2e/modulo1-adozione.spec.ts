import { test, expect } from "@playwright/test";

/**
 * Storia di riferimento del Modulo 1 (sezione 1): Giovanni segue Ludovico e
 * segnala che gli servono guanti di lana. Sara, verificata, preme "Ce l'ho
 * io"; chi segue la persona (qui simulato da un coordinatore, perché questo
 * è un browser condiviso senza login reali) conferma; Sara riceve il punto
 * d'incontro per 7 giorni e conferma la consegna.
 */
test("Ce l'ho io → conferma → punto d'incontro → consegna", async ({ page }) => {
  await page.goto("adotta/mappa/");
  await expect(page.getByRole("heading", { name: "Mappa per quartiere" })).toBeVisible();

  // Passa a cittadino verificato (Sara) per poter offrire aiuto.
  await page.getByLabel("Modalità demo:").selectOption("citizen_verified");

  await page.goto("adotta/persona/?id=person-ludovico");
  await expect(page.getByRole("heading", { name: "Ludovico" })).toBeVisible();

  const needItem = page.locator("li", { hasText: "Guanti di lana (L)" });
  await expect(needItem.getByText("Aperta")).toBeVisible();
  await needItem.getByRole("button", { name: "Ce l'ho io" }).click();
  await expect(needItem.getByText(/in attesa di conferma/i)).toBeVisible();

  // Un coordinatore conferma l'offerta per conto di chi segue la persona.
  await page.getByLabel("Modalità demo:").selectOption("coordinator");
  await page.reload();
  const needItemAsCoordinator = page.locator("li", { hasText: "Guanti di lana (L)" });
  await needItemAsCoordinator.getByRole("button", { name: "Accetta" }).click();
  await expect(needItemAsCoordinator.getByText("In arrivo")).toBeVisible();
  await expect(page.getByText("Portici di corso Regina, dopo le 18")).toBeVisible();

  // Sara torna sulla scheda: vede il punto d'incontro e conferma la consegna.
  await page.getByLabel("Modalità demo:").selectOption("citizen_verified");
  await page.reload();
  const needItemAsSara = page.locator("li", { hasText: "Guanti di lana (L)" });
  await expect(needItemAsSara.getByText("Portici di corso Regina, dopo le 18")).toBeVisible();
  await needItemAsSara.getByRole("button", { name: "Conferma consegna" }).click();
  await expect(needItemAsSara.getByText("Consegnata")).toBeVisible();
});
