
function PriceCalculator({
  material,
  onMaterialChange,
  quantity,
  onQuantityChange
}) {
  const prices = {
    PLA: 100,
    ABS: 150,
    PETG: 200
  };

  const totalPrice = prices[material] * quantity;

  return (
    <div className="price-section">
      <h2>Estimated Price</h2>

      <label>Select Material:</label>
      <select
        value={material}
        onChange={(event) =>
          onMaterialChange(event.target.value)
        }
      >
        <option value="PLA">PLA - ₹100</option>
        <option value="ABS">ABS - ₹150</option>
        <option value="PETG">PETG - ₹200</option>
      </select>

      <br /><br />

      <label>Quantity:</label>
      <input
        type="number"
        min="1"
        value={quantity}
        onChange={(event) =>
          onQuantityChange(
            Math.max(1, Number(event.target.value))
          )
        }
      />

      <h3>Total Estimated Price: ₹{totalPrice}</h3>
    </div>
  );
}

export default PriceCalculator;
