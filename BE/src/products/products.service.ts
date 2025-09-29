import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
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

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async advancedFind(query: any): Promise<ProductPageDto> {
    const {
      page = 1,
      limit = 10,
      search = '',
      minPrice,
      maxPrice,
      sort = '',
      dia_chi,
    } = query as {
      page?: number;
      limit?: number;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      sort?: string;
      dia_chi?: string;
    };

    // Xử lý tìm kiếm từng từ trong tên sản phẩm và mô tả
    const searchStr: string = typeof search === 'string' ? search : '';
    const searchWords: string[] = searchStr
      .split(' ')
      .filter((w: string) => w.trim().length > 0)
      .map((w: string) => w.trim());

    const searchRegex = searchWords.length
      ? {
          $or: [
            { ten_san_pham: { $regex: searchWords.join('|'), $options: 'i' } },
            { mo_ta: { $regex: searchWords.join('|'), $options: 'i' } },
          ],
        }
      : {};

    // Lọc khoảng giá (giá là number)
    const priceFilter: Record<string, unknown> = {};
    if (minPrice !== undefined || maxPrice !== undefined) {
      const giaFilter: Record<string, number> = {};
      if (minPrice !== undefined) {
        giaFilter.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined) {
        giaFilter.$lte = Number(maxPrice);
      }
      priceFilter.gia = giaFilter;
    }

    // Lọc theo khu vực
    const addressFilter = dia_chi
      ? { dia_chi: { $regex: dia_chi, $options: 'i' } }
      : {};

    // Gộp filter
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const filter: Record<string, any> = {
      ...searchRegex,
      ...addressFilter,
      ...priceFilter,
    };

    // Sắp xếp
    let sortOption: any = {};
    if (sort === 'gia_asc') sortOption = { gia: 1 };
    else if (sort === 'gia_desc') sortOption = { gia: -1 };

    // Phân trang
    const skip = (Number(page) - 1) * Number(limit);

    // Đếm tổng số bản ghi
    const totalElements = await this.productModel.countDocuments(filter);

    // Truy vấn dữ liệu
    const content = await this.productModel
      .find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit))
      .exec();

    const pageNumber = Number(page);
    const pageSize = Number(limit);
    const totalPages = Math.ceil(totalElements / pageSize);
    const isLast = pageNumber >= totalPages - 1;

    return {
      content,
      pageNumber,
      pageSize,
      totalElements,
      totalPages,
      isLast,
    };
  }
}
