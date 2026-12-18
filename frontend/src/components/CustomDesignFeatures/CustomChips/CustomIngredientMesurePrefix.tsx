import "./CustomChip.css"

interface CustomIngredientMesurePrefixProps {
  quantity?: number;
  unit?: string;
}

function CustomIngredientMesurePrefix({ quantity, unit }: CustomIngredientMesurePrefixProps) {
  return (
    <input readOnly value={` ${quantity} ${unit}`} />
  )
}

export default CustomIngredientMesurePrefix