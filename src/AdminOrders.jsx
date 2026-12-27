
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customModels, setCustomModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    setLoading(true);

    const { data: orderData, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Orders Error: " + error.message);
      setLoading(false);
      return;
    }

    setOrders(orderData || []);

    if (orderData?.length) {
      const userIds = [...new Set(orderData.map(o => o.user_id).filter(Boolean))];
      const productIds = [...new Set(orderData.map(o => o.product_id).filter(Boolean))];
      const modelIds = [...new Set(orderData.map(o => o.custom_model_id).filter(Boolean))];

      if (userIds.length) {
        const { data } = await supabase
          .from("users")
          .select('id, "Name", email, phone')
          .in("id", userIds);

        setCustomers(data || []);
      }

      if (productIds.length) {
        const { data } = await supabase
          .from("products")
          .select("id, product_name")
          .in("id", productIds);

        setProducts(data || []);
      }

      if (modelIds.length) {
        const { data } = await supabase
          .from("custom_models")
          .select("id, model_name")
          .in("id", modelIds);

        setCustomModels(data || []);
      }
    }

    setLoading(false);
  }

  async function updateStatus(orderId, newStatus) {
    const { error } = await supabase
      .from("orders")
      .update({ order_status: newStatus })
      .eq("id", orderId);

    if (error) {
      alert("Status Update Error: " + error.message);
      return;
    }

    alert("Order status updated successfully!");
    fetchOrders();
  }

  function getCustomer(userId) {
    return customers.find(c => c.id === userId);
  }

  function getProduct(productId) {
    return products.find(p => p.id === productId);
  }

  function getModel(modelId) {
    return customModels.find(m => m.id === modelId);
  }

  return (
    <section className="admin-orders">
      <div className="admin-orders-heading">
        <p className="tag">ORDER MANAGEMENT</p>
        <h2>Customer <span>Orders</span></h2>
        <p>View customer orders and manage order status.</p>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No customer orders found.</p>
      ) : (
        <div className="admin-orders-list">
          {orders.map(order => {
            const customer = getCustomer(order.user_id);
            const product = getProduct(order.product_id);
            const model = getModel(order.custom_model_id);

            return (
              <div className="admin-order-card" key={order.id}>
                <h3>Order #{order.id}</h3>

                <p>
                  <strong>Customer:</strong>{" "}
                  {customer?.Name || "Unknown"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {customer?.email || "Not available"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {customer?.phone || "Not available"}
                </p>

                <p>
                  <strong>Item:</strong>{" "}
                  {product?.product_name ||
                    model?.model_name ||
                    "Not available"}
                </p>

                <p><strong>Material:</strong> {order.material}</p>
                <p><strong>Quantity:</strong> {order.quantity}</p>
                <p><strong>Total:</strong> ₹{order.total_price}</p>

                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(order.created_at).toLocaleDateString("en-IN")}
                </p>

                <div className="admin-order-status">
                  <label>Update Order Status:</label>

                  <select
                    value={order.order_status || "pending"}
                    onChange={(e) =>
                      updateStatus(order.id, e.target.value)
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AdminOrders;
