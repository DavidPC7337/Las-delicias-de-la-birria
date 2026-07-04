import dotenv from "dotenv";
dotenv.config();
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_STRING);

async function debug() {
  // Check the actual raw SQL result structure for combo detalles
  const rows = await sql`
    SELECT cd.*, p.id_producto as p_id_producto, p.nombre as p_nombre
    FROM combo_detalles cd
    LEFT JOIN productos p ON cd.id_producto = p.id_producto
    WHERE cd.id_combo = 1
    LIMIT 5
  `;
  
  console.log("Raw SQL result keys:", Object.keys(rows[0] || {}));
  console.log("Raw SQL result:", JSON.stringify(rows, (_, v) => typeof v === 'bigint' ? Number(v) : v, 2));
  
  // Also check if there are any entries in producto_grupos_toppings
  const groups = await sql`
    SELECT pgt.*, gt.nombre as grupo_nombre
    FROM producto_grupos_toppings pgt
    JOIN grupos_toppings gt ON pgt.id_grupo = gt.id_grupo
    LIMIT 10
  `;
  console.log("\nGrupos asignados:", JSON.stringify(groups, (_, v) => typeof v === 'bigint' ? Number(v) : v, 2));
  
  // Check what products are in the combos
  const comboProducts = await sql`
    SELECT cd.id_combo, cd.id_producto, p.nombre
    FROM combo_detalles cd
    JOIN productos p ON cd.id_producto = p.id_producto
    WHERE cd.id_combo = 1
  `;
  console.log("\nProductos en combo 1:", JSON.stringify(comboProducts, (_, v) => typeof v === 'bigint' ? Number(v) : v, 2));
  
  // Check if any of those products have topping groups
  if (comboProducts.length > 0) {
    const productIds = comboProducts.map(r => r.id_producto);
    const topGroups = await sql`
      SELECT pgt.id_producto, pgt.id_grupo, gt.nombre
      FROM producto_grupos_toppings pgt
      JOIN grupos_toppings gt ON pgt.id_grupo = gt.id_grupo
      WHERE pgt.id_producto = ANY(${productIds})
    `;
    console.log("\nTopping groups for those products:", JSON.stringify(topGroups, (_, v) => typeof v === 'bigint' ? Number(v) : v, 2));
  }
}

debug().catch(console.error);
