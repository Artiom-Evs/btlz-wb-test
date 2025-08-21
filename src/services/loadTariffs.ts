import { Knex } from "knex";
import knex from "#postgres/knex.js";
import { WbApiError } from "#types/errors.js";
import { ApiResponse, ApiResponseSchema, ApiWarehouse } from "#types/wb-api.js";
import { Geo, Warehouse, Tariff } from "#types/database.js";

const fetchTariffs = async (date: Date): Promise<ApiResponse> => {
    const params = new URLSearchParams({
        date: date.toISOString().split("T")[0],
    });

    const url = `https://common-api.wildberries.ru/api/v1/tariffs/box?${params.toString()}`;
    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": process.env.WB_API_TOKEN ?? "",
        },
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new WbApiError(response.status, errorBody);
    }

    const data = await response.json();
    const parsedData = ApiResponseSchema.parse(data);

    return parsedData;
};

const ensureGeosExist = async (geoNames: string[], trx: Knex.Transaction): Promise<Geo[]> => {
    const uniqueGeoNames = [...new Set(geoNames)];
    const geosToInsert = uniqueGeoNames.map((name) => ({ name }));

    await trx("geos").insert(geosToInsert).onConflict("name").ignore();
    return await trx("geos").select("id", "name");
};

const ensureWarehousesExist = async (
    warehouses: ApiWarehouse[],
    geos: Geo[],
    trx: Knex.Transaction,
): Promise<Warehouse[]> => {
    const warehousesToInsert = warehouses.map((warehouse) => ({
        name: warehouse.warehouseName,
        geo_id: geos.find((g) => g.name === warehouse.geoName)!.id,
    }));

    await trx("warehouses").insert(warehousesToInsert).onConflict(["name", "geo_id"]).ignore();

    return await trx("warehouses").select("id", "name", "geo_id");
};

const prepareTariffData = (
    warehouses: ApiWarehouse[],
    dbGeos: Geo[],
    dbWarehouses: Warehouse[],
    dateAndTime: Date,
): Omit<Tariff, "id">[] => {
    return warehouses.map((warehouse) => {
        const dbGeo = dbGeos.find((g) => g.name === warehouse.geoName);
        const dbWarehouse = dbWarehouses.find((w) => w.name === warehouse.warehouseName && w.geo_id === dbGeo?.id);

        if (!dbWarehouse) {
            throw new Error(
                `Warehouse not found: "${warehouse.warehouseName}" with "${warehouse.geoName}" geolocation.`,
            );
        }

        return {
            warehouse_id: dbWarehouse.id,
            date: new Date(dateAndTime.getFullYear(), dateAndTime.getMonth(), dateAndTime.getDate()),
            date_and_time: dateAndTime,
            box_delivery_base: warehouse.boxDeliveryBase,
            box_delivery_coef_expr: warehouse.boxDeliveryCoefExpr,
            box_delivery_liter: warehouse.boxDeliveryLiter,
            box_delivery_marketplace_base: warehouse.boxDeliveryMarketplaceBase,
            box_delivery_marketplace_coef_expr: warehouse.boxDeliveryMarketplaceCoefExpr,
            box_delivery_marketplace_liter: warehouse.boxDeliveryMarketplaceLiter,
            box_storage_base: warehouse.boxStorageBase,
            box_storage_coef_expr: warehouse.boxStorageCoefExpr,
            box_storage_liter: warehouse.boxStorageLiter,
        };
    });
};

const updateTariffs = async (): Promise<void> => {
    const dateAndTime = new Date();
    const dateOnly = new Date(dateAndTime.getFullYear(), dateAndTime.getMonth(), dateAndTime.getDate());

    const trx = await knex.transaction();

    try {
        console.log(`Fetching tariffs for date: ${dateOnly.toISOString().split("T")[0]}`);
        const apiResponse = await fetchTariffs(dateOnly);

        if (!apiResponse.response?.data?.warehouseList?.length) {
            console.warn("No tariffs found for the given date.");
            await trx.rollback();
            return;
        }

        const { warehouseList } = apiResponse.response.data;
        console.log(`Processing ${warehouseList.length} warehouses`);

        const geoNames = warehouseList.map((w) => w.geoName);
        const geos = await ensureGeosExist(geoNames, trx);
        const warehouses = await ensureWarehousesExist(warehouseList, geos, trx);

        const tariffsToUpdate = prepareTariffData(warehouseList, geos, warehouses, dateAndTime);

        await trx("tariffs").insert(tariffsToUpdate).onConflict(["warehouse_id", "date"]).merge();
        console.log(`Updated ${tariffsToUpdate.length} tariff records`);

        await trx.commit();
        console.log("Tariffs updated successfully for date:", dateAndTime.toISOString());
    } catch (error) {
        await trx.rollback();
        console.error("Error updating tariffs:", error);
        throw error;
    }
};

const scheduleTariffUpdate = async (): Promise<void> => {
    // initial logic execution without error catching to ensure it runs at startup
    await updateTariffs();

    const updateIntervalInMinutes = parseInt(process.env.WB_DATA_UPDATE_INTERVAL_MINUTES ?? "60");

    setInterval(
        async () => {
            try {
                await updateTariffs();
            } catch (error) {
                console.error("Error during scheduled tariff update:", error);
            }
        },
        updateIntervalInMinutes * 60 * 1000,
    );

    console.log(`Tariff update scheduled every ${updateIntervalInMinutes} minutes`);
};

export { scheduleTariffUpdate };
