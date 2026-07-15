import dotenv from "dotenv";
dotenv.config();
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_STRING });
await client.connect();

async function debug() {
  const { rows } = await client.query(`
    SELECT cd.*, p.id_producto as p_id_producto, p.nombre as p_nombre
    FROM combo_detalles cd
    LEFT JOIN productos p ON cd.id_producto = p.id_producto
    WHERE cd.id_combo = 1
    LIMIT 5
  `);

  console.log("Raw SQL result keys:", Object.keys(rows[0] || {}));
  console.log(
    "Raw SQL result:",
    JSON.stringify(rows, (_, v) => (typeof v === "bigint" ? Number(v) : v), 2),
  );

  const { rows: groups } = await client.query(`
    SELECT pgt.*, gt.nombre as grupo_nombre
    FROM producto_grupos_toppings pgt
    JOIN grupos_toppings gt ON pgt.id_grupo = gt.id_grupo
    LIMIT 10
  `);
  console.log(
    "\nGrupos asignados:",
    JSON.stringify(
      groups,
      (_, v) => (typeof v === "bigint" ? Number(v) : v),
      2,
    ),
  );

  const { rows: comboProducts } = await client.query(`
    SELECT cd.id_combo, cd.id_producto, p.nombre
    FROM combo_detalles cd
    JOIN productos p ON cd.id_producto = p.id_producto
    WHERE cd.id_combo = 1
  `);
  console.log(
    "\nProductos en combo 1:",
    JSON.stringify(
      comboProducts,
      (_, v) => (typeof v === "bigint" ? Number(v) : v),
      2,
    ),
  );

  if (comboProducts.length > 0) {
    const productIds = comboProducts.map((r) => r.id_producto);
    const { rows: topGroups } = await client.query(
      `SELECT pgt.id_producto, pgt.id_grupo, gt.nombre
       FROM producto_grupos_toppings pgt
       JOIN grupos_toppings gt ON pgt.id_grupo = gt.id_grupo
       WHERE pgt.id_producto = ANY($1)`,
      [productIds]
    );
    console.log(
      "\nTopping groups for those products:",
      JSON.stringify(
        topGroups,
        (_, v) => (typeof v === "bigint" ? Number(v) : v),
        2,
      ),
    );
  }

  await client.end();
}

debug().catch(console.error);
