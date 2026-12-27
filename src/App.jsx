
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import AddProduct from "./AddProduct";
import AdminLogin from "./AdminLogin";
import EditProduct from "./EditProduct";
import CustomerAuth from "./CustomerAuth";
import CustomerDashboard from "./CustomerDashboard";
import ProductDetails from "./ProductDetails";
import AdminModels from "./AdminModels";
import PlaceOrder from "./PlaceOrder";
import AdminOrders from "./AdminOrders";
import "./App.css";

import {
  Box,
  Upload,
  ArrowRight,
  Printer,
  ShieldCheck,
  Truck
} from "lucide-react";

import ModelViewer from "./ModelViewer";
import ModelUpload from "./ModelUpload";
import MaterialSelect from "./MaterialSelect";
import PriceCalculator from "./PriceCalculator";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [customModelId, setCustomModelId] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState("PLA");
  const [quantity, setQuantity] = useState(1);
  const [products, setProducts] = useState([]);
  const [adminUser, setAdminUser] = useState(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showCustomerAuth, setShowCustomerAuth] = useState(false);
  const [customerUser, setCustomerUser] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  async function checkAdmin(user) {
    if (!user) {
      setAdminUser(null);
      return;
    }

    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.log("Admin Check Error:", error.message);
      setAdminUser(null);
      return;
    }

    setAdminUser(data ? user : null);
  }

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        const user = data.session.user;
        await checkAdmin(user);

        if (user.user_metadata?.role === "customer") {
          setCustomerUser(user);
        }
      }
    }

    checkSession();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.log("Product Fetch Error:", error.message);
    } else {
      setProducts(data || []);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function handleDelete(productId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      alert("Delete Error: " + error.message);
      return;
    }

    alert("Product Deleted Successfully!");
    setEditingProduct(null);
    fetchProducts();
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout Error: " + error.message);
      return;
    }

    setAdminUser(null);
    setCustomerUser(null);
    setShowAdminLogin(false);
    setShowCustomerAuth(false);
    setEditingProduct(null);
    setSelectedProduct(null);
    alert("Logged out successfully!");
  }

  return (
    <div className="app">

      
{/* Navbar */}
<nav className="navbar">
  <h2>MM3D <span>PrintHub</span></h2>

  <div className="nav-links">
    <a href="#home">Home</a>
    <a href="#products">Products</a>
    <a href="#services">Services</a>
    <a href="#about">About</a>
  </div>

  <div className="navbar-actions">
    {adminUser ? (
      <button className="login-btn" onClick={handleLogout}>
        Admin Logout
      </button>
    ) : customerUser ? (
      <button
        className="login-btn"
        onClick={() => setCustomerUser(null)}
      >
        Customer Logout
      </button>
    ) : (
      <>
        <button
          className="login-btn"
          onClick={() => {
            setShowCustomerAuth(!showCustomerAuth);
            setShowAdminLogin(false);
          }}
        >
          Customer Login
        </button>

        <button
          className="admin-login-btn"
          onClick={() => {
            setShowAdminLogin(!showAdminLogin);
            setShowCustomerAuth(false);
          }}
        >
          Admin Login
        </button>
      </>
    )}
  </div>
</nav>

{/* Customer Account */}
{customerUser ? (
  <CustomerDashboard
    user={customerUser}
    onLogout={() => {
      setCustomerUser(null);
      setShowCustomerAuth(false);
      setAdminUser(null);
    }}
  />
) : showCustomerAuth ? (
  <CustomerAuth
    onLogin={(user) => {
      setCustomerUser(user);
      setAdminUser(null);
      setShowCustomerAuth(false);
    }}
  />
) : null}

{/* Admin Login */}
{showAdminLogin && !adminUser && (
  <AdminLogin
    onLogin={(user) => {
      setAdminUser(user);
      setCustomerUser(null);
      setShowAdminLogin(false);
    }}
  />
)}

{/* Admin Status */}
{adminUser && (
  <p style={{ textAlign: "center", padding: "15px", color: "#ff765e" }}>
    Admin logged in successfully.
  </p>
)}

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tag">WELCOME TO MM3D PRINTHUB</p>

          <h1>
            Bring Your Ideas
            <br />
            To <span>3D Life.</span>
          </h1>

          <p className="description">
            Explore ready-made 3D products or upload
            your own designs. Choose materials and
            get your custom 3D prints.
          </p>

          <div className="hero-buttons">
            <a href="#products" className="primary-btn">
  Explore Products <ArrowRight size={18} />
</a>

            <button className="secondary-btn">
              <Upload size={18} /> Upload Model
            </button>
          </div>
        </div>

        <div className="hero-image">
          <div className="printer-circle">
            <Printer size={150} strokeWidth={1.2} />
            <span>3D PRINTING</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features" id="services">
        <div>
          <Box />
          <h3>Custom 3D Printing</h3>
          <p>Print your own models</p>
        </div>

        <div>
          <ShieldCheck />
          <h3>Quality Materials</h3>
          <p>Choose your material</p>
        </div>

        <div>
          <Truck />
          <h3>Order Tracking</h3>
          <p>Track your orders</p>
        </div>
      </section>

      {/* Products */}
      <section className="products" id="products">
        <p className="tag">OUR COLLECTION</p>
        <h2>Explore Our <span>Products</span></h2>

        {selectedProduct ? (
          <ProductDetails
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
          />
        ) : (
          <div className="product-grid">
            {products.length > 0 ? (
              products.map((product) => (
                <div className="product-card" key={product.id}>
                  <div className="product-icon">🖨️</div>

                  <h3>{product.product_name}</h3>
                  <p>{product.description}</p>
                  <h4>Starting at ₹{product.price}</h4>
                  <p>Material: {product.material}</p>

                  <button onClick={() => setSelectedProduct(product)}>
                    View Details
                  </button>

                  {adminUser && (
                    <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
                      <button onClick={() => setEditingProduct(product)}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(product.id)}>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>No products available yet.</p>
            )}
          </div>
        )}
      </section>

      
      {/* Admin Dashboard */}
      {adminUser && (
        <section className="admin-dashboard">
          <div className="admin-dashboard-heading">
            <p className="tag">ADMIN PANEL</p>
            <h2>Admin <span>Dashboard</span></h2>
            <p>Manage your products and keep your collection updated.</p>
          </div>

          <div className="admin-stats">
            <div className="admin-stat-card">
              <h3>{products.length}</h3>
              <p>Total Products</p>
            </div>

            <div className="admin-stat-card">
              <h3>Manage</h3>
              <p>Product Collection</p>
            </div>
          </div>

          {editingProduct ? (
            <EditProduct
              product={editingProduct}
              onUpdated={() => {
                setEditingProduct(null);
                fetchProducts();
              }}
              onCancel={() => setEditingProduct(null)}
            />
          ) : (
            <AddProduct onProductAdded={fetchProducts} />
          )}
          <AdminModels />
          <AdminOrders />
        </section>
      )}

      {/* 3D Model Preview */}
      <section className="model-section">
        <p className="tag">3D MODEL PREVIEW</p>
        <h2>Explore 3D Models</h2>
        <p>Rotate and view your 3D model.</p>

        <ModelViewer file={selectedFile} />
        <ModelUpload
  onFileSelect={(file, modelId) => {
    setSelectedFile(file);
    setCustomModelId(modelId);
  }}
  selectedMaterial={selectedMaterial}
/>
        <MaterialSelect onMaterialChange={setSelectedMaterial} />
        <PriceCalculator
  material={selectedMaterial}
  onMaterialChange={setSelectedMaterial}
  quantity={quantity}
  onQuantityChange={setQuantity}
/>
{selectedFile && (
  <PlaceOrder
    customModelId={customModelId}
    material={selectedMaterial}
    quantity={quantity}
    totalPrice={
      ({ PLA: 100, ABS: 150, PETG: 200 }[selectedMaterial] || 100) * quantity
    }
  />
)}
      </section>

      {/* About */}
      <section className="about" id="about">
        <h2>Make Your Ideas Real</h2>
        <p>
          Upload your 3D model, select your preferred
          material and create something amazing.
        </p>
      </section>

      {/* Footer */}
      <footer>
        © 2026 MM3D PrintHub. All Rights Reserved.
      </footer>

    </div>
  );
}

export default App;
