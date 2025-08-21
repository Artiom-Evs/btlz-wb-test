// interfaces to represent data from the database

export interface Geo {
    id: number;
    name: string;
}

export interface Warehouse {
    id: number;
    name: string;
    geo_id: number;
    geo?: Geo;
}

export interface Tariff {
    id: number;
    warehouse_id: number;
    warehouse_name?: string;
    geo_id?: number;
    geo_name?: string;
    date: Date;
    date_and_time: Date;
    box_delivery_base: string | null;
    box_delivery_coef_expr: string | null;
    box_delivery_liter: string | null;
    box_delivery_marketplace_base: string | null;
    box_delivery_marketplace_coef_expr: string | null;
    box_delivery_marketplace_liter: string | null;
    box_storage_base: string | null;
    box_storage_coef_expr: string | null;
    box_storage_liter: string | null;
}

export interface Spreadsheet {
    spreadsheet_id: string;
}

// Legacy aliases for backwards compatibility
export interface DbGeo extends Geo {}
export interface DbWarehouse extends Warehouse {}
export interface DbTariff extends Tariff {}
