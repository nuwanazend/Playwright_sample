import fs from 'fs';
import path from 'path';

export type ProductRow = {
  name: string;
  price: number;
  category: string;
  in_stock: boolean;
};

export type ProductPayload = {
  data: ProductRow;
};

const CSV_PATH = path.resolve(__dirname, '../api_test.csv');

export function loadProductsFromCsv(csvPath: string = CSV_PATH): ProductRow[] {
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split(/\r?\n/).slice(1);

  return lines.map((line, index) => {
    const [name, price, category, in_stock] = line.split(',');

    if (!name || !price || !category || in_stock === undefined) {
      throw new Error(`Invalid CSV row ${index + 2} in ${csvPath}`);
    }

    return {
      name: name.trim(),
      price: Number(price),
      category: category.trim(),
      in_stock: in_stock.trim().toUpperCase(),
    };
  });
}

export function toProductPayload(row: ProductRow): ProductPayload {
  return { data: row };
}
