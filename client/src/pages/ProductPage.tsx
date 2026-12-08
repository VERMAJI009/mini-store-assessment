import { useParams } from "react-router";
import ProductDetails from "../features/catalog/ProductDetails";

export default function ProductPage() {
  const { productId } = useParams();

  if (!productId) {
    return <p className="p-6">Product not found.</p>;
  }

  return <ProductDetails key={productId} productId={productId} />;
}
