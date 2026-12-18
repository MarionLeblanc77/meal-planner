// Mirrors the backend's ImportResult (src/importer/importer.service.ts).

export type ImportSourceType = "website" | "image" | "pdf"

export interface DraftIngredient {
  /** Set when the name matched an existing ingredient. */
  id?: number
  /** English name, or the matched existing ingredient's name. */
  name: string
  /** As written in the source, when it differs from name. */
  originalName?: string
  note?: string
  group?: string
  isNew: boolean
}

export interface RecipeDraft {
  name: string
  instructions: string
  basePortions?: number
  status: RecipeStatus
  ovenTemperatureCelsius?: number
  ovenMode?: string
  cookMinutes?: number
  totalMinutes?: number
  comments?: string
  ingredients: {
    ingredient: DraftIngredient
    quantity: number
    unit: string
  }[]
  importedIngredients?: string
  /** Machine translation — must be checked by the user. */
  translation?: {
    language: string
    name: string
    instructions: string
    ovenMode?: string
    comments?: string
    machineTranslated: true
  }
}

export interface ImportedRecipe {
  name: string
  summary?: string
  language: string
  images: string[]
  source: { type: ImportSourceType; url?: string; filename?: string }
}

export interface ImportUsage {
  task: string
  model: string
  promptTokens: number
  completionTokens: number
  cost?: number
}

export interface ImportResult {
  source: ImportSourceType
  recipes: { imported: ImportedRecipe; draft: RecipeDraft }[]
  usage: ImportUsage[]
}

/** Passed through router state from the import page to the recipe form. */
export interface ImportReviewState {
  importDraft: RecipeDraft
  imported: ImportedRecipe
  /** Where to go after saving (back to the import list when a page had several recipes). */
  returnTo: string
}

export interface ImportedOrNormalIngredientsListItem {
  ingredient: Recipe['ingredients'][number]['ingredient'] |RecipeDraft['ingredients'][number]['ingredient']
  quantity: number
  unit: string
}