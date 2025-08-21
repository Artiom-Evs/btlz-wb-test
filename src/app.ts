import { migrate, seed } from "#postgres/knex.js";
import { scheduleTariffUpdate } from "#services/loadTariffs.js";
import { scheduleSheetsUpdate } from "#services/updateSpreadsheets.js";

await migrate.latest();
await seed.run();
console.log("All migrations and seeds have been run");

await scheduleTariffUpdate();
await new Promise((resolve) => setTimeout(resolve, 5000));
await scheduleSheetsUpdate();
