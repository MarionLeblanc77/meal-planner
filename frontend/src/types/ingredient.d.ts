export interface Ingredient {
  id: number
  name: string
  onSeason?: boolean
}

export type IngredientInput = {
  id?: Ingredient['id']
  name?: Ingredient['name']
  onSeason?: Ingredient['onSeason']
}

export interface ImportedOrNormalIngredientsListItem {
  ingredient: Recipe['ingredients'][number] | RecipeDraft['ingredients'][number]
  quantity: number
  unit: string
}