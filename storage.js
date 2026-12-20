import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
let sql;
export async function read(key) {
  if (!process.env.VERCEL) {
    if (!sql) {
      mkdirSync(".local", { recursive: true });
      sql = new DatabaseSync(".local/stayfill.db");
      sql.exec(
        "CREATE TABLE IF NOT EXISTS workspaces(id TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL)",
      );
    }
    const row = sql.prepare("select * from workspaces where id=?").get(key);
    return [
      row ? JSON.parse(row.data) : null,
      (data) => {
        const body = JSON.stringify(data);
        const result = row
          ? sql
              .prepare(
                "update workspaces set data=?, version=version+1 where id=? and version=?",
              )
              .run(body, key, row.version)
          : sql
              .prepare("insert or ignore into workspaces values(?,?,1)")
              .run(key, body);
        if (!result.changes)
          throw Error("Workspace changed. Refresh and retry.");
      },
    ];
  }
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, WORKSPACE_KEY } = process.env;
  const base = SUPABASE_URL + "/rest/v1/workspaces";
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    "x-workspace-key": WORKSPACE_KEY,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  const url = base + "?id=eq." + encodeURIComponent(key);
  const r = await fetch(url, { headers, cache: "no-store" });
  if (!r.ok) throw Error("Database unavailable");
  const [row] = await r.json();
  return [
    row?.data,
    async (data) => {
      const result = await fetch(
        row ? url + "&version=eq." + row.version : base,
        {
          headers,
          method: row ? "PATCH" : "POST",
          body: JSON.stringify({
            id: key,
            data,
            updated_at: new Date().toISOString(),
            version: (row?.version || 0) + 1,
          }),
        },
      );
      if (!result.ok || !(await result.json()).length)
        throw { public: "Save conflict. Refresh and try again." };
    },
  ];
}
