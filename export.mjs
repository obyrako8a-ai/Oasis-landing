import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const file = process.env.OASIS_DB || fileURLToPath(new URL("./data/signups.sqlite", import.meta.url));
const database = new DatabaseSync(file, { readOnly: true });
try {
  const signups = database.prepare("SELECT email, consent_at, consent_version FROM signups ORDER BY consent_at");
  console.log(JSON.stringify([...signups.iterate()], null, 2));
} finally {
  database.close();
}
