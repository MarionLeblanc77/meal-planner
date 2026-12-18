import { MdClose } from "react-icons/md";
import type { ChipItem } from "../../../types/custom-design-feature";
import "./CustomChip.css"
import CustomIngredientMesurePrefix from "./CustomIngredientMesurePrefix";

interface CustomDeletableChipProps<T extends ChipItem> {
  object: T;
  deleteAction: () => void
  hasIngredientMesurePrefix?: boolean
  prefixQuantity?: number
  prefixUnit?: string
}

function CustomDeletableChip<T extends ChipItem>({ object, deleteAction, hasIngredientMesurePrefix, prefixQuantity, prefixUnit }: CustomDeletableChipProps<T>) {
  return (
    <button
      type="button"
      className="chip chip_deletable"
      onClick={deleteAction}
    >
      {hasIngredientMesurePrefix && <CustomIngredientMesurePrefix quantity={prefixQuantity} unit={prefixUnit} />}
      <span className="chip_deletable_text">
        {object.name}
        <span className="onHover">
          <MdClose />
        </span>
      </span>
    </button>
  )
}

export default CustomDeletableChip