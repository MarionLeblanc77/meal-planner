import "./CustomChip.css"

interface CustomIngredientMesurePrefixProps {
  quantity?: number;
  unit?: string;
}

function CustomIngredientMesurePrefix({ quantity, unit }: CustomIngredientMesurePrefixProps) {
  return (
    <input>
     {quantity} {unit}
    </input>
  )
}

export default CustomIngredientMesurePrefix