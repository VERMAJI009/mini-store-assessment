type Props = {
  productPath: string;
  alt: string;
  className: string;
  soldOut?: boolean;
  eager?: boolean;
};

export default function ProductImage({
  productPath,
  alt,
  className,
  soldOut = false,
}: Props) {
  return (
    <img
      src={`${productPath}.jpg`}
      alt={alt}
      className={`block bg-[#EFEBE3] object-cover ${className}${soldOut ? " grayscale" : ""}`}
    />
  );
}
