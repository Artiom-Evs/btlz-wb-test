/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.alterTable("tariffs", (table) => {
        table.index("date", "tariffs_date_index");
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.alterTable("tariffs", (table) => {
        table.dropIndex("date", "tariffs_date_index");
    });
}
