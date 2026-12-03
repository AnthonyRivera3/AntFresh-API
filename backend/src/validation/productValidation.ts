
import type { TablesInsert } from "../types/database.types.js";

type ProductInsert = TablesInsert<"products">;

type ValidationResult =
    | { valid: true; product: ProductInsert }
    | { valid: false; error: string };

const MAX_INTEGER = 2147483647;

function isValidText(value: unknown): value is string {
    return (
        typeof value === "string" &&
        value.trim().length > 0
    );
}

function isValidInteger(
    value: unknown,
    minimum: number
): value is number {
    return (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= minimum &&
        value <= MAX_INTEGER
    );
}

export function validateProduct(
    body: unknown
): ValidationResult {

    // Verify that the request body is an object
    if (
        typeof body !== "object" ||
        body === null ||
        Array.isArray(body)
    ) {
        return {
            valid: false,
            error: "Request body must be a JSON object"
        };
    }

    const {
        sku,
        name,
        brand,
        department_id,
        price,
        quantity,
        pallet_count,
        units_per_pallet
    } = body as Record<string, unknown>;

    // Validate SKU
    if (!isValidText(sku)) {
        return {
            valid: false,
            error: "SKU is required"
        };
    }

    // Validate name
    if (!isValidText(name)) {
        return {
            valid: false,
            error: "Product name is required"
        };
    }

    // Validate brand
    if (!isValidText(brand)) {
        return {
            valid: false,
            error: "Brand is required"
        };
    }

    // Validate department ID
    if (!isValidInteger(department_id, 1)) {
        return {
            valid: false,
            error: "Department ID must be a positive integer"
        };
    }

    // Validate price
    if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0 ||
        price > 99999999.99 ||
        Number(price.toFixed(2)) !== price
    ) {
        return {
            valid: false,
            error: "Price must be a nonnegative number with up to two decimal places"
        };
    }

    // Validate total inventory
    if (!isValidInteger(quantity, 0)) {
        return {
            valid: false,
            error: "Quantity must be a nonnegative integer"
        };
    }

    // Validate pallet count
    if (!isValidInteger(pallet_count, 0)) {
        return {
            valid: false,
            error: "Pallet count must be a nonnegative integer"
        };
    }

    // Validate pallet capacity
    if (!isValidInteger(units_per_pallet, 1)) {
        return {
            valid: false,
            error: "Units per pallet must be a positive integer"
        };
    }

    // Ensure that inventory quantity is consistent
    // with the number of products stored on pallets
    if (quantity < pallet_count * units_per_pallet) {
        return {
            valid: false,
            error: "Quantity cannot be less than the units stored on full pallets"
        };
    }

    // Create a validated product using generated types
    const product: ProductInsert = {
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        brand: brand.trim(),
        department_id,
        price,
        quantity,
        pallet_count,
        units_per_pallet
    };

    return {
        valid: true,
        product
    };
}
