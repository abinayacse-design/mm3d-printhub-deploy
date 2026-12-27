
import { useState } from "react";
import { supabase } from "./supabase";

function EditProduct({ product, onUpdated, onCancel }) {
  const [productName, setProductName] = useState(product.product_name);
  const [description, setDescription] = useState(product.description || "");
  const [price, setPrice] = useState(product.price);
  const [material, setMaterial] = useState(product.material || "PLA");
  const [loading, setLoading] = useState(false);

  async function handleUpdate(event) {
    event.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from("products")
      .update({
        product_name: productName,
        description: description,
        price: Number(price),
        material: material
      })
      .eq("id", product.id);

    setLoading(false);

    if (error) {
      alert("Update Error: " + error.message);
      return;
    }

    alert("Product Updated Successfully!");
    onUpdated();
  }

  return (
    <div className="add-product-section">
      <div className="add-product-heading">
        <h2>Edit Product</h2>
        <p>Update your product information below.</p>
      </div>

      <form onSubmit={handleUpdate}>
        <label>Product Name</label>
        <input
          type="text"
          placeholder="Enter product name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          placeholder="Enter product description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>Price (₹)</label>
        <input
          type="number"
          min="1"
          placeholder="Enter price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <label>Material</label>
        <select
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
        >
          <option value="PLA">PLA</option>
          <option value="ABS">ABS</option>
          <option value="PETG">PETG</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Product"}
        </button>

        <button
          type="button"
          className="cancel-edit-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditProduct;
