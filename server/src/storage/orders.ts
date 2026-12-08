import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type DeliveryDetails = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
};

export type OrderItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

type NewOrder = {
  userId?: string;
  delivery: DeliveryDetails;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

type StoredOrder = NewOrder & {
  orderId: string;
  placedAt: string;
};

const dataDirectory = process.env.DATA_DIR
  ? resolve(process.env.DATA_DIR)
  : fileURLToPath(new URL("../../data/runtime/", import.meta.url));

const ordersDirectory = join(dataDirectory, "orders");

export function createOrder(input: NewOrder) {
  const order = {
    ...input,
    orderId: randomUUID(),
    placedAt: new Date().toISOString(),
  };

  mkdirSync(ordersDirectory, { recursive: true });

  const orderFile = join(ordersDirectory, `${order.orderId}.json`);
  const tempFile = `${orderFile}.tmp`;

  writeFileSync(tempFile, JSON.stringify(order), "utf8");
  renameSync(tempFile, orderFile);

  return order;
}

function readOrdersByUser(userId: string): StoredOrder[] {
  if (!existsSync(ordersDirectory)) return [];

  const files = readdirSync(ordersDirectory).filter((file) =>
    file.endsWith(".json"),
  );

  return files
    .map((file) => {
      const data = readFileSync(join(ordersDirectory, file), "utf8");
      return JSON.parse(data) as StoredOrder;
    })
    .filter((order) => order.userId === userId)
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
}

export function listOrdersByUser(userId: string) {
  return readOrdersByUser(userId).map(
    ({ orderId, placedAt, items, total }) => ({
      orderId,
      placedAt,
      items,
      total,
    }),
  );
}

export function getLatestDeliveryByUser(
  userId: string,
): DeliveryDetails | null {
  return readOrdersByUser(userId)[0]?.delivery ?? null;
}
