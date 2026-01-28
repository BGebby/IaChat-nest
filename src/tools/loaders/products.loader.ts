import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';
import { randomUUID } from 'crypto';
import { ProductDto } from '../dto/product.dto';

export async function loadProductsFromCSV(): Promise<ProductDto[]> {
  const products: ProductDto[] = [];
  
  // 1. Get path from .env
  const envPath = process.env.PRODUCTS_CSV_PATH;
  
  let absolutePath: string;

  if (envPath) {
    // If .env has a path, use it relative to the root
    absolutePath = path.isAbsolute(envPath) 
      ? envPath 
      : path.join(process.cwd(), envPath);
  } else {
    // 2. DEFAULT FALLBACK (Works inside 'dist' and 'src')
    // This looks for 'data' inside the current folder of the service
    absolutePath = path.join(__dirname, '..', 'data', 'products_list.csv');
  }

  if (!fs.existsSync(absolutePath)) {
    console.error(`❌ CSV not found at: ${absolutePath}`);
    return []; 
  }
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(absolutePath)
      .pipe(csv())
      .on('data', (row) => {
        const match = row.price?.match(/(\d+(\.\d+)?)/);
        const price = match ? Number(match[1]) : 0;
        products.push({
          id: randomUUID(),
          name: row.displayTitle,
          description: row.embeddingText,
          price: price,
          currency: 'USD', // o si viene implícito
          category: row.productType?.toLowerCase() ?? 'other',
          imageUrl: row.imageUrl,
          //url: row.url,
          discount: row.discount ? Number(row.discount) : undefined,
          variants: row.variants,
          createdAt: row.createDate ? new Date(row.createDate) : undefined,
        });
      })
      .on('end', () => resolve(products))
      .on('error', reject);
  });
}
