
import { useState } from "react";
import { supabase } from "./supabase";

function PlaceOrder({
  productId = null,
  customModelId = null,
  material,
  quantity,
  totalPrice,
  onOrderPlaced
}) {
  const [loading, setLoading] = useState(false);

  async function handlePlaceOrder() {
    if (!productId && !customModelId) {
      alert("Please select a product or upload a custom model.");
      return;
    }

    setLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        alert("Please login first.");
        return;
      }

      const { data: customer, error: customerError } =
        await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", authData.user.id)
          .single();

      if (customerError || !customer) {
        alert("Customer details not found. Please login again.");
        return;
      }

      const { error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: customer.id,
          product_id: productId,
          custom_model_id: customModelId,
          material: material,
          quantity: quantity,
          total_price: totalPrice,
          order_status: "pending"
        });

      if (orderError) {
        throw orderError;
      }

      alert("Order placed successfully!");
      if (onOrderPlaced) onOrderPlaced();
    } catch (error) {
      alert("Order failed: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="place-order-section">
      <h3>Order Summary</h3>

      <p>Material: {material}</p>
      <p>Quantity: {quantity}</p>
      <h3>Total Price: ₹{totalPrice}</h3>

      <button onClick={handlePlaceOrder} disabled={loading}>
        {loading ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
}

export default PlaceOrder;
