const { config } = require("dotenv");
config({ path: ".env" });
const mysql = require("mysql2/promise");

const cs = process.env.DATABASE_URL || process.env.DATABASE_STRING;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  for (let attempt = 1; attempt <= 30; attempt++) {
    let c;
    try {
      c = await mysql.createConnection({ uri: cs, connectTimeout: 5000 });
      console.log(`Intento ${attempt}: CONECTADO`);
      const [mine] = await c.query("SELECT CONNECTION_ID() AS id");
      const myId = mine[0].id;
      const [rows] = await c.query(
        "SELECT id, host, command, time FROM information_schema.processlist WHERE user='mifamil1_birria_user' AND id <> ?",
        [myId]
      );
      console.log(`Total otras conexiones: ${rows.length}`);
      let killed = 0;
      for (const r of rows) {
        try {
          await c.query(`KILL ${r.id}`);
          killed++;
          console.log(`  matada id=${r.id} host=${r.host} cmd=${r.command} time=${r.time}s`);
        } catch (e) {
          console.log(`  id=${r.id}: ${e.message}`);
        }
      }
      console.log(`Matadas: ${killed}`);
      const [after] = await c.query(
        "SELECT host, COUNT(*) as n FROM information_schema.processlist WHERE user='mifamil1_birria_user' GROUP BY host"
      );
      let total = 0;
      after.forEach((r) => { console.log(`${r.host} | ${r.n} conns`); total += r.n; });
      console.log("TOTAL tras limpieza:", total);
      await c.end();
      break;
    } catch (e) {
      if (c) { try { await c.end(); } catch {} }
      const code = e.code || e.message;
      if (code !== "ER_TOO_MANY_USER_CONNECTIONS") {
        console.log(`Intento ${attempt}: ERROR ${code}`);
      } else {
        console.log(`Intento ${attempt}: saturado, esperando 30s...`);
      }
      await delay(30000);
    }
  }
})().catch((e) => console.log("FATAL:", e.code || e.message));
