
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001'; // Thay đổi nếu BE chạy port khác hoặc deploy

export interface Product {
	_id: string;
	ten_san_pham: string;
	link_anh: string[];
	gia: number;
	so_luong_danh_gia: number;
	dia_chi: string;
	mo_ta: string;
}

export interface ProductPageDto {
	content: Product[];
	pageNumber: number;
	pageSize: number;
	totalElements: number;
	totalPages: number;
	isLast: boolean;
}

export async function fetchProducts(params: Record<string, any> = {}): Promise<ProductPageDto> {
	const response = await axios.get(`${API_BASE_URL}/products`, { params });
	return response.data;
}
