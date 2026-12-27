
import PlaceOrder from "./PlaceOrder";

function ProductDetails({ product, onClose }) {
  if (!product) return null;

  const material = product.material || "PLA";
  const quantity = 1;
  const totalPrice = Number(product.price);

  return (
    <div className="product-details">
      <h2>{product.product_name}</h2>

      <p>{product.description}</p>

      <h3>Price: ₹{product.price}</h3>

      <p>Material: {material}</p>

      <PlaceOrder
        productId={product.id}
        material={material}
        quantity={quantity}
        totalPrice={totalPrice}
      />

      <button onClick={onClose}>
        Back to Products
      </button>
    </div>
  );
}

export default ProductDetails;
