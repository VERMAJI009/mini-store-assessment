import { readFileSync } from "node:fs";
import { Router } from "express";
import { z } from "zod";
import {
  createOrder,
  getLatestDeliveryByUser,
  listOrdersByUser,
  type OrderItem,
} from "../storage/orders.js";

type CatalogueProduct = {
  productId: number;
  name: string;
  price: number;
  stock: number;
};

const catalogueFile = new URL("../../data/products.json", import.meta.url);

const orderSchema = z.object({
  delivery: z.object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z
      .string()
      .trim()
      .max(254)
      .pipe(z.email("Enter a valid email address.")),
    phone: z
      .string()
      .trim()
      .regex(/^\d{10}$/, "Enter a 10-digit phone number."),
    address: z
      .string()
      .trim()
      .min(5, "Enter your full street address.")
      .max(200),
    city: z.string().trim().min(2, "Enter your city.").max(80),
    state: z.string().trim().min(2, "Enter your state.").max(80),
    postalCode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
  }),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, "Your cart is empty."),
});

export const ordersRouter = Router();

ordersRouter.get("/", (req, res) => {
  res.set("Cache-Control", "no-store");

  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ message: "Please sign in to view your orders." });
    return;
  }

  res.json(listOrdersByUser(userId));
});

ordersRouter.get("/latest-delivery", (req, res) => {
  res.set("Cache-Control", "no-store");

  const userId = req.session.userId;

  if (!userId) {
    res
      .status(401)
      .json({ message: "Please sign in to use saved delivery details." });
    return;
  }

  res.json({ delivery: getLatestDeliveryByUser(userId) });
});

ordersRouter.post("/", (req, res) => {
  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ message: "Please sign in to place an order." });
    return;
  }
  const result = orderSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      message: "Please check your delivery details and cart.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { delivery, items } = result.data;

  const json = readFileSync(catalogueFile, "utf8").replace(/^\uFEFF/, "");
  const catalogue = JSON.parse(json) as CatalogueProduct[];
  const orderItems: OrderItem[] = [];

  for (const item of items) {
    const product = catalogue.find(
      (entry) => entry.productId === item.productId,
    );

    if (!product) {
      res.status(409).json({
        message:
          "A product in your cart is no longer available. Update your cart and try again.",
      });
      return;
    }

    if (item.quantity > product.stock) {
      res.status(409).json({
        message: `Only ${product.stock} pieces are available in stock.`,
      });
      return;
    }

    orderItems.push({
      productId: product.productId,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = 0;

  const order = createOrder({
    userId,
    delivery,
    items: orderItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  });

  res.status(201).json(order);
});
