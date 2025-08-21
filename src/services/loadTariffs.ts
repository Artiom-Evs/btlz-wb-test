import { WbApiError } from "#types/errors.js";
import { ApiResponse, ApiResponseSchema, ApiWarehouse } from "#types/wb-api.js";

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
