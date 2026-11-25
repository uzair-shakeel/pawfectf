import { getStorage } from "../lib/server/storage.ts";
getStorage().close();
console.log("Database migrations complete.");
