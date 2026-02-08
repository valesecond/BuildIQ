export type Product = {
    id?: number;
    code: string;
    name: string;
    price: number;
};

export type ProductsState = {
    items: Product[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
};