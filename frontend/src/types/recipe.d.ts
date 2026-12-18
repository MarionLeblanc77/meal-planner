import type { Category } from "./category"
import type { Ingredient } from "./ingredient"
import type { RecipeStatus } from "./recipe"

export interface Recipe {
  id: number
  name: string
  instructions?: string
  basePortions?: number
  status: RecipeStatus
  originalSource?: string
  ovenTemperatureCelsius?: number
  ovenMode?: string
  cookMinutes?: number
  totalMinutes?: number
  comments?: string
  importedIngredients?: string
  ingredients: {
    ingredientInfo: Ingredient
    quantity: number
    unit: string
  }[]
  categories: Category[]
}

export type RecipeInput = {
  name?: Recipe['name']
  instructions?: Recipe['instructions']
  basePortions?: Recipe['basePortions']
  status?: Recipe['status']
  originalSource?: Recipe['originalSource']
  ovenTemperatureCelsius?: Recipe['ovenTemperatureCelsius']
  ovenMode?: Recipe['ovenMode']
  cookMinutes?: Recipe['cookMinutes']
  totalMinutes?: Recipe['totalMinutes']
  comments?: Recipe['comments']
  importedIngredients?: Recipe['importedIngredients']
  ingredients?: Recipe['ingredients']
  ingredientIds?: number[]
  hasAllIngredients?: boolean
  categories?: Recipe['categories']
  categoryIds?: number[]
  hasAllCategories?: boolean
  seasonality?: boolean
}