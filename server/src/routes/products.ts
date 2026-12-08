import { readFileSync } from "node:fs";
import { Router } from "express";

const categories = [
  "stationery",
  "desk-organisation",
  "drinkware",
  "small-decor",
] as const;

type Product = {
  productId: number;
  name: string;
  category: string;
  price: number;
  description: string;
  material: string;
  dimensions: string;
  stock: number;
};

const file = new URL("../../data/products.json", import.meta.url);
const json = readFileSync(file, "utf-8");
const products = JSON.parse(json) as Product[];

const productsRouter = Router();

productsRouter.get("/", (req, res) => {
  const category = req.query.category;

  // No category provided
  if (category === undefined) {
    return res.status(200).json(products);
  }

  // Multiple categories passed in the query params
  if (typeof category !== "string") {
    return res.status(400).json({
      message: "Category must be a string",
    });
  }

  // Checking if category belongs to the defined categories
  if (!(categories as readonly string[]).includes(category)) {
    return res.status(400).json({
      message: "Category does not exist",
    });
  }

  const filteredProducts = products.filter(
    (product) => product.category === category,
  );

  res.status(200).json(filteredProducts);
});

productsRouter.get("/:productId", (req, res) => {
  const productId = Number(req.params.productId);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return res.status(400).json({
      message: "Invalid product Id",
    });
  }

  const product = products.find((item) => item.productId === productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.status(200).json(product);
});

export { productsRouter };
