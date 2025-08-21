import { z } from "zod";

export type ApiWarehouse = z.infer<typeof WarehouseSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;

const StringNumberSchema = z.string().transform((val) => val.replace(",", "."));

export const WarehouseSchema = z.object({
    geoName: z.string(),
    warehouseName: z.string(),
    boxDeliveryBase: StringNumberSchema,
    boxDeliveryCoefExpr: StringNumberSchema,
    boxDeliveryLiter: StringNumberSchema,
    boxDeliveryMarketplaceBase: StringNumberSchema,
    boxDeliveryMarketplaceCoefExpr: StringNumberSchema,
    boxDeliveryMarketplaceLiter: StringNumberSchema,
    boxStorageBase: StringNumberSchema,
    boxStorageCoefExpr: StringNumberSchema,
    boxStorageLiter: StringNumberSchema,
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
