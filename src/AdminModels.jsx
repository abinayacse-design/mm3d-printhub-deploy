import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import ModelViewer from "./ModelViewer";

function AdminModels() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);

  async function fetchModels() {
    setLoading(true);

    const { data: modelData, error: modelError } = await supabase
      .from("custom_models")
      .select("*")
      .order("created_at", { ascending: false });

    if (modelError) {
      alert("Error loading models: " + modelError.message);
      setLoading(false);
      return;
    }

    const { data: userData, error: userError } = await supabase
      .from("users")
      .select('id, "Name", email');

    if (userError) {
      alert("Error loading customers: " + userError.message);
      setLoading(false);
      return;
    }

    const combinedModels = (modelData || []).map((model) => {
      const customer = (userData || []).find(
        (user) => String(user.id) === String(model.user_id)
      );

      return {
        ...model,
        customerName: customer?.Name || "Unknown",
        customerEmail: customer?.email || "Unknown"
      };
    });

    setModels(combinedModels);
    setLoading(false);
  }

  async function previewModel(model) {
    const { data, error } = await supabase.storage
      .from("3d-models")
      .createSignedUrl(model.file_url, 60 * 60);

    if (error) {
      alert("Preview Error: " + error.message);
      return;
    }

    setPreviewFile({
      name: model.model_name,
      url: data.signedUrl
    });
  }

  async function openFile(filePath) {
    const { data, error } = await supabase.storage
      .from("3d-models")
      .createSignedUrl(filePath, 60 * 60);

    if (error) {
      alert("File Error: " + error.message);
      return;
    }

    window.open(data.signedUrl, "_blank");
  }

  useEffect(() => {
    fetchModels();
  }, []);

  return (
    <div className="admin-models-section">

      <div className="admin-models-heading">
        <h2>Customer Uploaded Models</h2>
        <p>View and manage 3D models uploaded by customers.</p>
      </div>

      {loading ? (
        <p>Loading models...</p>
      ) : models.length === 0 ? (
        <p>No uploaded models found.</p>
      ) : (
        <div className="admin-models-list">
          {models.map((model) => (
            <div className="admin-model-card" key={model.id}>

              <h3>{model.model_name}</h3>

              <div className="admin-model-info">
                <p>
                  <strong>Customer:</strong> {model.customerName}
                </p>

                <p>
                  <strong>Email:</strong> {model.customerEmail}
                </p>

                <p>
                  <strong>Material:</strong> {model.material}
                </p>

                <p>
                  <strong>Uploaded:</strong>{" "}
                  {new Date(model.created_at).toLocaleString()}
                </p>
              </div>

              <div className="admin-model-actions">

                <button
                  type="button"
                  className="open-file-btn"
                  onClick={() => openFile(model.file_url)}
                >
                  Open File
                </button>

                <button
                  type="button"
                  className="preview-model-btn"
                  onClick={() => previewModel(model)}
                >
                  Preview 3D Model
                </button>

              </div>

            </div>
          ))}
        </div>
      )}

      {previewFile && (
        <div className="admin-model-preview">

          <div className="preview-heading">
            <div>
              <h3>3D Model Preview</h3>
              <p>{previewFile.name}</p>
            </div>

            <button
              type="button"
              className="close-preview-btn"
              onClick={() => setPreviewFile(null)}
            >
              Close Preview
            </button>
          </div>

          <ModelViewer file={previewFile} />

        </div>
      )}

    </div>
  );
}

export default AdminModels;