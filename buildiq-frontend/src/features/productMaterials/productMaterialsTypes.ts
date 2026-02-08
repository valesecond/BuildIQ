export type ProductMaterialResponse = {
  id?: number;
  rawMaterialId: number;
  rawMaterialName: string;
  requiredQuantity: number;
};

export type ProductMaterialUpsertRequest = {
  rawMaterialId: number;
  requiredQuantity: number;
};
