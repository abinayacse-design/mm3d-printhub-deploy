
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

function CustomerDashboard({ user, onLogout }) {
  const name = user?.user_metadata?.name || "Customer";
  const email = user?.email || "";
  const phone = user?.user_metadata?.phone || "";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, [user]);

  async function fetchOrders() {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setOrderError("");

    try {
      const { data: customer, error: customerError } = await supabase
        .from("users")
        .select("id")
        .eq("auth_user_id", user.id)
        .single();

      if (customerError) throw customerError;

      const { data, error } = await supabase
        .from("orders")
        .select("id, created_at, material, quantity, total_price, order_status")
        .eq("user_id", customer.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setOrders(data || []);
    } catch (error) {
      setOrderError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout Error: " + error.message);
      return;
    }

    onLogout();
  }

  return (
    <div className="customer-dashboard">
      <h2>Welcome, {name}!</h2>
      <p>Your Customer Dashboard</p>

      <div className="customer-details">
        <h3>My Account Details</h3>
        <p>Name: {name}</p>
        <p>Email: {email}</p>
        <p>Phone: {phone || "Not available"}</p>
      </div>

      <div className="customer-orders">
        <h3>My Orders</h3>

        {loading ? (
          <p>Loading your orders...</p>
        ) : orderError ? (
          <p className="order-error">Unable to load orders: {orderError}</p>
        ) : orders.length === 0 ? (
          <p>You have not placed any orders yet.</p>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="customer-order-card" key={order.id}>
                <h4>Order #{order.id}</h4>
                <p>
                  Date:{" "}
                  {new Date(order.created_at).toLocaleDateString("en-IN")}
                </p>
                <p>Material: {order.material}</p>
                <p>Quantity: {order.quantity}</p>
                <p>Total Price: ₹{order.total_price}</p>
                <p>
                  Status:{" "}
                  <span className={`order-status ${order.order_status}`}>
                    {order.order_status}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={handleLogout}>Customer Logout</button>
    </div>
  );
}

export default CustomerDashboard;
