import knex from "#postgres/knex.js";
import { Spreadsheet, Tariff } from "#types/database.js";
import { JWT } from "google-auth-library";
import { GoogleSpreadsheet, GoogleSpreadsheetWorksheet } from "google-spreadsheet";

const googleApiAuth = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL!,
    key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const getLastTariffsDate = async (): Promise<Date> => {
    const lasttariffsDate = await knex("tariffs").distinct("date").orderBy("date", "desc").first();
    const lastDate: Date | undefined = lasttariffsDate?.date;

    if (!lastDate) {
        throw new Error("No tariffs found in the database.");
    }

    return lastDate;
};

const getSortedTariffs = async (date: Date): Promise<Tariff[]> => {
    return await knex("tariffs")
        .join("warehouses", "tariffs.warehouse_id", "warehouses.id")
        .join("geos", "warehouses.geo_id", "geos.id")
        .select("tariffs.*", "geos.name as geo_name", "warehouses.name as warehouse_name")
        .where("tariffs.date", date)
        .orderBy("box_delivery_coef_expr", "box_storage_coef_expr");
};

const getSpreadsheetIds = async (): Promise<string[]> => {
    const spreadsheets: Spreadsheet[] = await knex("spreadsheets").select("spreadsheet_id");

    if (spreadsheets.length === 0) {
        throw new Error("No spreadsheets found in the database.");
    }

    return spreadsheets.map((s) => s.spreadsheet_id);
};

const getTariffSheetRows = (tariffs: Tariff[]): Record<string, string | number>[] => {
    return tariffs.map((tariff) => ({
        geolocation: tariff.geo_name ?? "-",
        warehouse: tariff.warehouse_name ?? "-",
        box_delivery_coef_expr: tariff.box_delivery_coef_expr ?? "-",
        box_delivery_base: tariff.box_delivery_base ?? "-",
        box_delivery_liter: tariff.box_delivery_liter ?? "-",
        box_delivery_marketplace_coef_expr: tariff.box_delivery_marketplace_coef_expr ?? "-",
        box_delivery_marketplace_base: tariff.box_delivery_marketplace_base ?? "-",
        box_delivery_marketplace_liter: tariff.box_delivery_marketplace_liter ?? "-",
        box_storage_base: tariff.box_storage_base ?? "-",
        box_storage_coef_expr: tariff.box_storage_coef_expr ?? "-",
        box_storage_liter: tariff.box_storage_liter ?? "-",
    }));
};

const loadSpreadsheet = async (spreadsheetId: string) => {
    const doc = new GoogleSpreadsheet(spreadsheetId, googleApiAuth);
    await doc.loadInfo();
    return doc;
};

const setSheetHeaderRow = async (sheet: GoogleSpreadsheetWorksheet): Promise<void> => {
    const headers = [
        "geolocation",
        "warehouse",
        "box_delivery_coef_expr",
        "box_delivery_base",
        "box_delivery_liter",
        "box_delivery_marketplace_coef_expr",
        "box_delivery_marketplace_base",
        "box_delivery_marketplace_liter",
        "box_storage_base",
        "box_storage_coef_expr",
        "box_storage_liter",
    ];

    await sheet.setHeaderRow(headers);
};

const updateSpreadsheets = async (): Promise<void> => {
    try {
        const lastDate = await getLastTariffsDate();
        const lastTariffs = await getSortedTariffs(lastDate);
        const sheetRows = getTariffSheetRows(lastTariffs);
        const spreadsheetIds: string[] = await getSpreadsheetIds();

        for (const spreadsheetId of spreadsheetIds) {
            try {
                const doc = await loadSpreadsheet(spreadsheetId);
                const sheetTitle = `stocks_coef_${lastDate.toISOString().split("T")[0]}`;
                let sheet = doc.sheetsByTitle[sheetTitle];

                if (!sheet) {
                    sheet = await doc.addSheet({ title: sheetTitle });
                } else {
                    await sheet.clear();
                }

                await setSheetHeaderRow(sheet);
                await sheet.addRows(sheetRows);

                console.log(`Updated spreadsheet: ${spreadsheetId}, sheet: ${sheetTitle}`);
            } catch (error) {
                console.error(`Error updating spreadsheet ${spreadsheetId}:`, error);
            }
        }
    } catch (error) {
        console.error("Error updating spreadsheets:", error);
        throw error;
    }
};

const scheduleSheetsUpdate = async (): Promise<void> => {
    // initial logic execution without error catching to ensure it runs at startup
    await updateSpreadsheets();

    const updateIntervalInMinutes = parseInt(process.env.WB_DATA_UPDATE_INTERVAL_MINUTES ?? "60");

    setInterval(
        async () => {
            try {
                await updateSpreadsheets();
            } catch (error) {
                console.error("Error during scheduled spreadsheet update:", error);
            }
        },
        updateIntervalInMinutes * 60 * 1000,
    );

    console.log(`Spreadsheets update scheduled every ${updateIntervalInMinutes} minutes`);
};

export { scheduleSheetsUpdate };
