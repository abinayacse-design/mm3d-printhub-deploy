
import { useState } from "react";
import { supabase } from "./supabase";

function ModelUpload({ onFileSelect, selectedMaterial }) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event) {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    const extension = selectedFile.name
      .slice(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (![".stl", ".obj"].includes(extension)) {
      alert("Please select only STL or OBJ files.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      alert("File size must be below 50 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        alert("Please login before uploading.");
        return;
      }

      const { data: customer, error: customerError } =
        await supabase
          .from("users")
          .select('id, "Name", email')
          .eq("auth_user_id", user.id)
          .maybeSingle();

      if (customerError || !customer) {
        alert("Customer details not found: " +
          (customerError?.message || ""));
        return;
      }

      const safeFileName = selectedFile.name.replace(
        /[^a-zA-Z0-9._-]/g, "_"
      );

      const filePath =
        `${user.id}/${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("3d-models")
        .upload(filePath, selectedFile, {
          contentType: selectedFile.type || "application/octet-stream",
          upsert: false
        });

      if (uploadError) {
        alert("Upload Error: " + uploadError.message);
        return;
      }

      const { data: savedModel, error: saveError } =
        await supabase
          .from("custom_models")
          .insert({
            user_id: customer.id,
            model_name: selectedFile.name,
            file_url: filePath,
            material: selectedMaterial
          })
          .select("id")
          .single();

      if (saveError) {
        alert("Database Error: " + saveError.message);
        return;
      }

      onFileSelect(selectedFile, savedModel.id);

      alert("3D Model uploaded and saved successfully!");

    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="upload-section">
      <div className="upload-heading">
        <h2>Upload Your 3D Model</h2>
        <p>Select your STL or OBJ file</p>
      </div>

      <label className="upload-box">
        <div className="upload-icon">↑</div>
        <span className="upload-title">
          {uploading ? "Uploading..." : "Choose 3D Model"}
        </span>
        <span className="upload-description">
          Supported formats: STL, OBJ (Max 50 MB)
        </span>

        <input
          type="file"
          accept=".stl,.obj"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </label>
    </div>
  );
}

export default ModelUpload;
