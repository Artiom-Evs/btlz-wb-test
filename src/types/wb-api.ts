import { z } from "zod";

export type ApiWarehouse = z.infer<typeof WarehouseSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;

const NullableStringNumberSchema = z.string().transform<string | null>((val) => {
    const regex = /^\d+(?:[.,]\d+)?$/;

    if (typeof val !== "string" || !regex.test(val)) {
        return null;
    }

    return val.replace(",", ".");
});

export const WarehouseSchema = z.object({
    geoName: z.string(),
    warehouseName: z.string(),
    boxDeliveryBase: NullableStringNumberSchema,
    boxDeliveryCoefExpr: NullableStringNumberSchema,
    boxDeliveryLiter: NullableStringNumberSchema,
    boxDeliveryMarketplaceBase: NullableStringNumberSchema,
    boxDeliveryMarketplaceCoefExpr: NullableStringNumberSchema,
    boxDeliveryMarketplaceLiter: NullableStringNumberSchema,
    boxStorageBase: NullableStringNumberSchema,
    boxStorageCoefExpr: NullableStringNumberSchema,
    boxStorageLiter: NullableStringNumberSchema,
});

export const ApiResponseSchema = z.object({
    response: z.object({
        data: z.object({
            dtNextBox: z.string().date(),
            dtTillMax: z.string().date(),
            warehouseList: WarehouseSchema.array(),
        }),
    }),
});
