import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { resolve, join } from "node:path";

class Query {
  connection: DatabaseSync;
  sql: string;
  values: Array<string | number | null | Uint8Array>;
  constructor(
    connection: DatabaseSync,
    sql: string,
    values: Array<string | number | null | Uint8Array> = [],
  ) {
    this.connection = connection;
    this.sql = sql;
    this.values = values;
  }
  bind(...values: Array<string | number | null | Uint8Array>) {
    return new Query(this.connection, this.sql, values);
  }
  async first<T = any>() {
    return (
      (this.connection.prepare(this.sql).get(...this.values) as
        | T
        | undefined) ?? null
    );
  }
  async all<T = any>() {
    return {
      results: this.connection.prepare(this.sql).all(...this.values) as T[],
    };
  }
  execute() {
    const result = this.connection.prepare(this.sql).run(...this.values);
    return {
      meta: {
        changes: Number(result.changes),
        last_row_id: Number(result.lastInsertRowid),
      },
    };
  }
  async run() {
    return this.execute();
  }
}

export function createStorage(directory: string, migrate = true) {
  const root = resolve(directory);
  const uploads = join(root, "uploads");
  mkdirSync(uploads, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(join(root, "rafraf.sqlite"));
  connection.exec(
    "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;",
  );
  if (migrate) {
    connection.exec(
      "CREATE TABLE IF NOT EXISTS _rafraf_migrations (name TEXT PRIMARY KEY NOT NULL)",
    );
    const migrations = resolve(process.cwd(), "migrations");
    connection.exec("BEGIN IMMEDIATE");
    try {
      for (const name of readdirSync(migrations)
        .filter((name) => name.endsWith(".sql"))
        .sort()) {
        if (
          connection
            .prepare("SELECT name FROM _rafraf_migrations WHERE name=?")
            .get(name)
        )
          continue;
        connection.exec(readFileSync(join(migrations, name), "utf8"));
        connection
          .prepare("INSERT INTO _rafraf_migrations (name) VALUES (?)")
          .run(name);
      }
      connection.exec("COMMIT");
    } catch (error) {
      connection.exec("ROLLBACK");
      connection.close();
      throw error;
    }
  }
  const filePath = (id: string) => {
    if (!/^[a-f0-9-]{36}$/.test(id))
      throw new Error("Invalid upload identifier");
    return join(uploads, id);
  };
  return {
    DB: {
      prepare: (sql: string) => new Query(connection, sql),
      async batch(queries: Query[]) {
        connection.exec("BEGIN IMMEDIATE");
        try {
          const results = queries.map((query) => query.execute());
          connection.exec("COMMIT");
          return results;
        } catch (error) {
          connection.exec("ROLLBACK");
          throw error;
        }
      },
      exec: (sql: string) => connection.exec(sql),
    },
    BUCKET: {
      async get(id: string) {
        try {
          return { body: new Uint8Array(await readFile(filePath(id))) };
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
          throw error;
        }
      },
      async put(id: string, data: Uint8Array, _options?: unknown) {
        await writeFile(filePath(id), data, { mode: 0o600 });
      },
      async delete(id: string) {
        await unlink(filePath(id)).catch((error) => {
          if (error.code !== "ENOENT") throw error;
        });
      },
    },
    close: () => connection.close(),
  };
}

type Storage = ReturnType<typeof createStorage>;
const globalStorage = globalThis as typeof globalThis & {
  rafrafStorage?: Storage;
};
export function getStorage() {
  return (globalStorage.rafrafStorage ??= createStorage(
    process.env.RAFRAF_DATA_DIR || "./data",
  ));
}
