import { Model } from 'mongoose';
import { Product } from './product.schema';
export interface ProductPageDto {
    content: Product[];
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    isLast: boolean;
}
export declare class ProductsService {
    private productModel;
    constructor(productModel: Model<Product>);
    advancedFind(query: any): Promise<ProductPageDto>;
}
