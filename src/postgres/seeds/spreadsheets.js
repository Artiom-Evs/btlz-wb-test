/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function seed(knex) {
    const spreadsheet_id = process.env.GOOGLE_INITIAL_SPREADSHEET_ID ?? "some_spreadsheet";

    await knex("spreadsheets").insert([{ spreadsheet_id }]).onConflict(["spreadsheet_id"]).ignore();
}
