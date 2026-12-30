import { MdClose } from "react-icons/md";
import type { ChipItem } from "../../../types/custom-design-feature";
import "./CustomChip.css"
import { useState } from "react";

interface CustomDeletableChipProps<T extends ChipItem> {
  object: T;
  deleteAction: () => void
  prefixObject?: {
    quantity: number
    unit: string
    index: number
    onQuantityChange: (value: number, index: number) => void
    onUnitChange: (value: string, index:number) => void
  }
}

function CustomDeletableChip<T extends ChipItem>({ object, deleteAction, prefixObject }: CustomDeletableChipProps<T>) {
  const [draftQuantity, setDraftQuantity] = useState<string>(prefixObject?.quantity?.toString() || "")

  return (
    <div className="chip chip_deletable" >
      {prefixObject &&
        <>
          <input 
            className="input_naked input_quantity" 
            data-index={prefixObject.index}
            type="number" 
            name={`quantity_${prefixObject.index}`}
            id={`quantity_${prefixObject.index}`}
            step='any'
            min='0'
            value={draftQuantity === "0" ? "" : draftQuantity} 
            onChange={(e) => setDraftQuantity(e.currentTarget.value)} 
            onBlur={() => prefixObject.onQuantityChange(draftQuantity === "" ? 0 : parseFloat(draftQuantity), prefixObject.index)}/>
          <input 
            className="input_naked input_unit" 
            type="text" name="unit" 
            value={prefixObject.unit ?? ""}  
            onChange={(e)=> { prefixObject.onUnitChange(e.currentTarget.value, prefixObject.index) }}/>
        </>
      }
      <span className="chip_deletable_text">
        {object.name}
        <span className="onHover">
          <button
            type="button"
            className="button_naked"
            onClick={deleteAction}
          >
            <MdClose />
          </button>
        </span>
      </span>
    </div>
  )
}

export default CustomDeletableChip