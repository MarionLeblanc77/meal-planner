import type { ChipItem } from "../../../types/custom-design-feature";
import "./CustomChip.css"

interface CustomDeletableChipProps<T extends ChipItem> {
  object: T;
  prefixObject? : {
    quantity: number
    unit: string
  }
}


function CustomDeletableChip<T extends ChipItem>({ object, prefixObject }: CustomDeletableChipProps<T>) {
  return (
    <button
      type="button"
      className="chip"
    >
      <span className="chip_quantity">
        {prefixObject?.quantity === 0 ? null : prefixObject?.quantity}
      </span>
      <span className="chip_unit">
        {prefixObject?.unit}
      </span>
      <span className="chip_name">
        {object.name}
      </span>
    </button>
  )
}

export default CustomDeletableChip