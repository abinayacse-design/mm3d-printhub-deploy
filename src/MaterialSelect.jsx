
import { useState } from "react";

function MaterialSelect({ onMaterialChange }) {
  const [material, setMaterial] = useState("PLA");

  function handleMaterialChange(event) {
    const selectedMaterial = event.target.value;
    setMaterial(selectedMaterial);
    onMaterialChange(selectedMaterial);
  }

  return (
    <div className="material-section">
      <h2>Choose Your Material</h2>
      <p>Select a material for your 3D printing.</p>

      <select
        value={material}
        onChange={handleMaterialChange}
      >
        <option value="PLA">PLA</option>
        <option value="ABS">ABS</option>
        <option value="PETG">PETG</option>
      </select>

      <p>Selected Material: {material}</p>
    </div>
  );
}

export default MaterialSelect;
