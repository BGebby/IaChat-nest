import { Injectable } from '@nestjs/common';
import {
  SearchProductsDto,
  ProductDto,
  SearchProductsResponseDto,
} from '../dto/product.dto';
import { loadProductsFromCSV } from '../loaders/products.loader';

@Injectable()
export class ProductService {
    // Simulated product database -- test data
    // private readonly products: ProductDto[] = [
    //   {
    //     id: '1',
    //     name: 'Time and Tru Women's Tall Slouch Boots',
    //     description: 'Time and Tru Women's Tall Slouch Boots Clothing fashion Color (Emerald, Rose, Brown), Size (6, 7, 9, 10, 8), ',
    //     price: 0.0,
    //     currency: 'USD',
    //     category: 'Clothing',
    //   },
    //   {
    //     id: '2',
    //     name: 'Safely Everyday Laundry Detergent',
    //     description: 'Safely Everyday Laundry Detergent Home Home  In Sale/Discount',
    //     price: 25.0,
    //     currency: 'USD',
    //     category: 'Home',
    //   },
    //   {
    //     id: '2',
    //     name: 'MSI Katana GF66 Gaming Laptop',
    //     description: 'MSI Katana GF66 Gaming Laptop Technology technology  In Sale/Discount',
    //     price: 1500.0,
    //     currency: 'USD',
    //     category: 'Technology',
    //   },
    //];

  private products: ProductDto[] = [];
  
  async onModuleInit() {
    this.products = await loadProductsFromCSV();
      console.log(`Loaded ${this.products.length} products from CSV`);
  }


  async searchProducts(dto: SearchProductsDto): Promise<SearchProductsResponseDto> {
    let filteredProducts = this.products;

    // Filter by search query
    if (dto.query) {
      const queryLower = dto.query.toLowerCase();
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(queryLower) ||
          product.description.toLowerCase().includes(queryLower) ||
          product.category.toLowerCase().includes(queryLower),
      );
    }

    // Filter by category
    if (dto.category) {
      filteredProducts = filteredProducts.filter(
        (product) => product.category.toLowerCase() === dto.category?.toLowerCase(),
      );
    }

    // Filter by price range
    const minPrice = dto.minPrice;

    if (minPrice !== undefined) {
      filteredProducts = filteredProducts.filter(
        (product) => product.price >= minPrice,
      );
    }

    const maxPrice = dto.maxPrice;

    if (maxPrice !== undefined) {
      filteredProducts = filteredProducts.filter(
        (product) => product.price <= maxPrice,
      );
    }


    return {
      products: filteredProducts,
      total: filteredProducts.length,
      query: dto.query,
    };
  }

  getProductById(id: string): ProductDto | undefined {
    return this.products.find((product) => product.id === id);
  }

  getAllCategories(): string[] {
    return [...new Set(this.products.map((product) => product.category))];
  }
}
