import { DatabaseSync } from 'node:sqlite';
import { initialize } from './seed.js';
import pg from 'pg';

export async function createStore() {
  if (process.env.RENDER && !process.env.DATABASE_URL) throw new Error('DATABASE_URL is required on Render');
  const local = new DatabaseSync(process.env.DATABASE_URL ? ':memory:' : (process.env.DB_PATH || 'store.sqlite'));
  local.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS data(kind TEXT,id TEXT,body TEXT,PRIMARY KEY(kind,id));');
  const localList = k => local.prepare('SELECT body FROM data WHERE kind=?').all(k).map(r => JSON.parse(r.body));
  const localPut = (k,v) => local.prepare('INSERT OR REPLACE INTO data VALUES(?,?,?)').run(k,v.id,JSON.stringify(v));
  initialize({db:local,list:localList,put:localPut});
  if (!process.env.DATABASE_URL) {
    const store = {
      list: async k => localList(k),
      put: async (k,v) => localPut(k,v),
      del: async (k,id) => local.prepare('DELETE FROM data WHERE kind=? AND id=?').run(k,id),
      transaction: async fn => {
        local.exec('BEGIN');
        try { const result = await fn(store); local.exec('COMMIT'); return result; }
        catch (error) { local.exec('ROLLBACK'); throw error; }
      }
    };
    return store;
  }
  const pool = new pg.Pool({connectionString:process.env.DATABASE_URL});
  const adapter = client => ({
    list: async (k,lock=false) => (await client.query('SELECT body FROM data WHERE kind=$1'+(lock?' FOR UPDATE':''),[k])).rows.map(r=>JSON.parse(r.body)),
    put: async (k,v) => client.query('INSERT INTO data(kind,id,body) VALUES($1,$2,$3) ON CONFLICT(kind,id) DO UPDATE SET body=EXCLUDED.body',[k,v.id,JSON.stringify(v)]),
    del: async (k,id) => client.query('DELETE FROM data WHERE kind=$1 AND id=$2',[k,id])
  });
  const store = {...adapter(pool), transaction: async fn => {
    const client=await pool.connect();
    try { await client.query('BEGIN'); const result=await fn(adapter(client)); await client.query('COMMIT'); return result; }
    catch(error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }};
  await pool.query('CREATE TABLE IF NOT EXISTS data(kind TEXT,id TEXT,body TEXT,PRIMARY KEY(kind,id))');
  await store.transaction(async tx => {
    if ((await tx.list('meta')).some(m=>m.id==='seed')) return;
    for (const kind of ['categories','products','meta']) for (const item of localList(kind)) await tx.put(kind,item);
  });
  local.close();
  return store;
}
