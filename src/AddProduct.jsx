
import { useState } from "react";
import { supabase } from "./supabase";

function AddProduct({ onProductAdded }) {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [material, setMaterial] = useState("PLA");

  async function handleSubmit(event) {
    event.preventDefault();

    const { error } = await supabase
      .from("products")
      .insert([
        {
          product_name: productName,
          description: description,
          price: Number(price),
          material: material
        }
      ]);

    if (error) {
      alert("Error: " + error.message);
    } else {
      alert("Product Added Successfully!");
      setProductName("");
      setDescription("");
      setPrice("");
      setMaterial("PLA");
      onProductAdded();
    }
  }

  return (
    <div className="add-product-section">
      <div className="add-product-heading">
        <h2>Add New Product</h2>
        <p>Add a new 3D printed product to your collection.</p>
      </div>

      <form onSubmit={handleSubmit}>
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
          placeholder="Enter product price"
          min="1"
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

        <button type="submit">Add Product</button>
      </form>
    </div>
  );
}

export default AddProduct;
