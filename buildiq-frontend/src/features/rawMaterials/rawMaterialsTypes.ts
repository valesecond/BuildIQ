export type RawMaterial = {
  id?: number;
  code: string;
  name: string;
  stockQuantity: number;
};

export type RawMaterialsState = {
  items: RawMaterial[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};
