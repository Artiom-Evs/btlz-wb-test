/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    await knex.schema.createTable("geos", (table) => {
        table.increments("id").primary();
        table.string("name").notNullable();
        table.unique("name");
    });

    await knex.schema.createTable("warehouses", (table) => {
        table.increments("id").primary();
        table.string("name").notNullable();
        table.integer("geo_id").notNullable();
        table.foreign("geo_id").references("id").inTable("geos");
        table.unique(["name", "geo_id"]);
    });

    await knex.schema.createTable("tariffs", (table) => {
        table.increments("id").primary();
        table.date("date").notNullable();
        table.timestamp("date_and_time").notNullable();

        // warehouse
        table.integer("warehouse_id").notNullable();
        table.foreign("warehouse_id").references("id").inTable("warehouses");

        // delivery
        table.decimal("box_delivery_base", 10, 2).nullable();
        table.decimal("box_delivery_coef_expr", 10, 2).nullable();
        table.decimal("box_delivery_liter", 10, 2).nullable();

        // delivery for Marketplace
        table.decimal("box_delivery_marketplace_base", 10, 2).nullable();
        table.decimal("box_delivery_marketplace_coef_expr", 10, 2).nullable();
        table.decimal("box_delivery_marketplace_liter", 10, 2).nullable();

        // storage
        table.decimal("box_storage_base", 10, 2).nullable();
        table.decimal("box_storage_coef_expr", 10, 2).nullable();
        table.decimal("box_storage_liter", 10, 2).nullable();

        table.unique(["warehouse_id", "date"]);
    });

    return knex.schema;
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    await knex.schema.dropTableIfExists("tariffs");
    await knex.schema.dropTableIfExists("warehouses");
    await knex.schema.dropTableIfExists("geos");

    return knex.schema;
}
