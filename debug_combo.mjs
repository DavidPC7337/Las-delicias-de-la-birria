import dotenv from "dotenv";
dotenv.config();
import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_STRING);

async function debug() {
  const [rows] = await connection.query(`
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

  const [groups] = await connection.query(`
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

  const [comboProducts] = await connection.query(`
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
    const placeholders = productIds.map(() => "?").join(",");
    const [topGroups] = await connection.query(
      `SELECT pgt.id_producto, pgt.id_grupo, gt.nombre
       FROM producto_grupos_toppings pgt
       JOIN grupos_toppings gt ON pgt.id_grupo = gt.id_grupo
       WHERE pgt.id_producto IN (${placeholders})`,
      productIds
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

  await connection.end();
}

debug().catch(console.error);
