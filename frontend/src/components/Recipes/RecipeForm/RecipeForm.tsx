import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useSearchIngredients } from "../../../hooks/useIngredients";
import { useCreateOrEditRecipe, useRecipe, useSearchSources } from "../../../hooks/useRecipes";
import { useCategories, useCreateOrEditCategory } from "../../../hooks/useCategories";
import type { Recipe } from "../../../types/recipe";
import type { Category } from "../../../types/category";
import type { ImportReviewState } from "../../../types/importer"; 
import type { ImportedOrNormalIngredientsListItem } from "../../../types/ingredient";
import CustomSearch from "../../CustomDesignFeatures/CustomSearch/CustomSearch";
import CustomOnOffChip from "../../CustomDesignFeatures/CustomChips/CustomOnOffChip";
import "../RecipeAdd/RecipeImport/RecipeImport.css";
import CustomDeletableChip from "../../CustomDesignFeatures/CustomChips/CustomDeletableChip";
import "./RecipeForm.css"
import { MdAddCircleOutline } from "react-icons/md";

function RecipeForm() {
  const navigate = useNavigate();
  const { recipeId } = useParams();
  // Set when arriving from the import page (/recipes/import/review).
  const importState = useLocation().state as ImportReviewState | null;
  const draft = importState?.importDraft;
  const [useTranslation, setUseTranslation] = useState(false);
  const draftText = useTranslation && draft?.translation ? draft.translation : draft;
  
  const { data: recipe, isLoading, isError, error, isFetching } = useRecipe(recipeId ? parseInt(recipeId) : undefined);
  const createOrEditRecipe = useCreateOrEditRecipe(recipeId ? parseInt(recipeId) : undefined);

  // TODO!: factorize ingredients and categories search and add to a custom hook to avoid code duplication
  const [ingredients, setIngredients] = useState<ImportedOrNormalIngredientsListItem[]>(recipe?.ingredients ?? draft?.ingredients ?? []);
  const [searchedIngredient, setSearchedIngredient] = useState<string>('')
  const { data : ingredientsData, isLoading: isLoadingIngredientSearch, isError: isErrorIngredientSearch, error: errorIngredientSearch } = useSearchIngredients({ name: searchedIngredient.trim().toLowerCase() }, ingredients);
  const ingredientList = ingredientsData ?? []

  const addIngredient = ({searchedIngredientID, searchedIngredient}: {searchedIngredientID: number | undefined, searchedIngredient: string}) => {
    if (searchedIngredient.trim() !== '') {
      const newIngredient: ImportedOrNormalIngredientsListItem = {
        ingredient: { id: searchedIngredientID, name: searchedIngredient.trim() },
        quantity: 0,
        unit: ''
      };
      setIngredients([...ingredients, newIngredient]);      
    }
  }

  const [categories, setCategories] = useState<Category[]>(recipe?.categories ?? []);

  const { data : existingCategoriesData, isLoading: isLoadingExistingCategories, isError: isErrorExistingCategories, error: errorExistingCategories } = useCategories()
  const existingCategories = existingCategoriesData ?? [];

  const [newCategory, setNewCategory] = useState<string>('');
  const createOrEditCategory = useCreateOrEditCategory();

  const addNewCategory = (newCategory : string) => {
    const cleanedNewCategorie = newCategory.trim().toLowerCase()
    const alreadyExistingCategory = existingCategories.find((category) => category.name == cleanedNewCategorie)
    if (categories.find((category) => category.name == cleanedNewCategorie)){
      //TODO! add a already selected message
    } else if (alreadyExistingCategory) {
        setCategories((prev)=> [...prev, alreadyExistingCategory])
    } else {
      createOrEditCategory.mutate({
        id: undefined,
        categoryData : {
          name: cleanedNewCategorie
        }
      },
      {
        onSuccess: (createdCategory)=>{
          setCategories((prev)=> [...prev, createdCategory])
        }
      })
    }
    setNewCategory('')
  }

  const [originalSource, setOriginalSource] = useState<Recipe['originalSource']>(recipe?.originalSource || importState?.imported.source.url || '')
  const [searchedSource, setSearchedSource] = useState<string>(recipe?.originalSource || importState?.imported.source.url || '')
  const { data : sourcesData, isLoading: isLoadingSourcesSearch, isError: isErrorSourcesSearch, error: errorSourcesSearch } = useSearchSources(searchedSource.trim().toLowerCase());
  const sourceList = sourcesData ?? []

  if (isLoading) return <div className="spinner">Loading...</div>
  if (isError) return <div className="error">Error : {error.message}</div>

  const onUnitChange = (value: string, index: number) => {
    setIngredients(prev => prev.map((ing, i)=>{
      if (i === index) {
        return {...ing, unit: value}
      }
      return ing
    }))
    
  }
  const onQuantityChange = (value: number, index: number) => {
    setIngredients(prev => prev.map((ing, i)=>{
      if (i === index) {
        return {...ing, quantity: value}
      }
      return ing
    }))
  }

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget);

    const quantityInputs = document.getElementsByClassName('input_quantity');
    const focusElement = document.activeElement
    let ingredientsToSave = ingredients
    for (const element of quantityInputs){
      if(element === focusElement) {
        const elementIndex = parseInt(element.getAttribute('data-index') ?? '');
        const quantityDraft = formData.get(`quantity_${elementIndex}`) as string
        const quantity = quantityDraft ? parseFloat(quantityDraft) as number : 0
        ingredientsToSave = ingredientsToSave.map((ing, i) =>
          i === elementIndex ? { ...ing, quantity } : ing
        );
      }
    };

    createOrEditRecipe.mutate(
      {
        name: formData.get('name') as Recipe['name'],
        instructions: formData.get('instructions') as Recipe['instructions'],
        basePortions: formData.get('basePortions') ? parseInt(formData.get('basePortions') as string) : undefined as Recipe['basePortions'],
        status: formData.get('status') as Recipe['status'],
        originalSource: originalSource,
        ovenTemperatureCelsius: formData.get('ovenTemperatureCelsius') ? parseInt(formData.get('ovenTemperatureCelsius') as string) : undefined as Recipe['ovenTemperatureCelsius'],
        ovenMode: formData.get('ovenMode') as Recipe['ovenMode'],
        cookMinutes: formData.get('cookMinutes') ? parseInt(formData.get('cookMinutes') as string) : undefined as Recipe['cookMinutes'],
        totalMinutes: formData.get('totalMinutes') ? parseInt(formData.get('totalMinutes') as string) : undefined as Recipe['totalMinutes'],
        comments: formData.get('comments') as Recipe['comments'],
        importedIngredients: formData.get('importedIngredients') as Recipe['importedIngredients'],
        ingredients: ingredientsToSave,
        categories: categories
      }, 
      {
        onSuccess: (savedRecipeId) => {
          navigate(importState?.returnTo ?? `/recipes/${savedRecipeId}`);
        } 
      }
    )
  }

  return (
    <>
      {isFetching && <span className="refetch-indicator">Mise à jour...</span>}
      {importState && (
        <div className="import-banner">
          <strong>Imported recipe — please check it before saving.</strong>
          <div>
            Source: {importState.imported.source.url
              ? <a href={importState.imported.source.url} target="_blank" rel="noreferrer">{importState.imported.source.url}</a>
              : importState.imported.source.filename}
          </div>
          {draft?.translation && (
            <div>
              Text language:{" "}
              <label>
                <input type="radio" name="draftLanguage" checked={!useTranslation} onChange={() => setUseTranslation(false)} />
                Original ({importState.imported.language})
              </label>{" "}
              <label>
                <input type="radio" name="draftLanguage" checked={useTranslation} onChange={() => setUseTranslation(true)} />
                {draft.translation.language === "en" ? "English" : draft.translation.language}
              </label>
              {useTranslation && <div><em>Machine-translated — check the wording. Switching language resets the name and instructions fields.</em></div>}
            </div>
          )}
        </div>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <div className="recipe_form_line">
          <label htmlFor="name">Name of the recipe:</label>
          <input type="text" name="name" id="name" className="recipe_form_left_item" key={`name-${useTranslation}`} defaultValue={recipe?.name || draftText?.name || ''} required />
          <label htmlFor="sourceSearch" >Source of the recipe:</label>
          <div className="recipe_form_left_item inline">
            <CustomSearch 
              inputName="sourceSearch"
              searchItem={searchedSource} 
              setSearchItem={setSearchedSource} 
              isLoading={isLoadingSourcesSearch} 
              isError={isErrorSourcesSearch} 
              error={errorSourcesSearch} 
              searchResult={sourceList} 
              emptySearchMsg="No source found"
              onCreateItem={({searchItem}) => setOriginalSource(searchItem)}
              onSelectItem={({searchItem}) => setOriginalSource(searchItem)}
              inputProps={{ name: "source", id: "source" }}
              addOption={true}
              resultsOnTop={true}
              hasOnePossibleSelection={true}
             />
          </div>
          <label htmlFor="status">Status:</label>
          <select name="status" id="status" defaultValue={recipe?.status || "0"}>
            <option value="0">To Try</option>
            <option value="1">To Try Again</option>
            <option value="2">OK</option>
          </select>        
        </div>
        <div className="recipe_form_line">
          <label htmlFor="instructions">Instructions:
          </label>
          <textarea id="instructions" name="instructions" className="recipe_form_left_item" key={`instructions-${useTranslation}`} rows={draft ? 15 : 5} cols={draft ? 60 : 33} defaultValue={recipe?.instructions || draftText?.instructions || ''} />
          <label htmlFor="basePortions">Base Portions:</label>
          <input type="number" name="basePortions" id="basePortions" defaultValue={recipe?.basePortions || draft?.basePortions || 4} />
        </div>
        <div className="recipe_form_line">
          <label htmlFor="ovenTemperatureCelsius">Temperature (in celsius):</label>
          <input type="number" name="ovenTemperatureCelsius" id="ovenTemperatureCelsius" className="recipe_form_left_item" defaultValue={recipe?.ovenTemperatureCelsius || draft?.ovenTemperatureCelsius || ''} />
          <label htmlFor="ovenMode">Oven Mode:</label>
            <input type="text" name="ovenMode" id="ovenMode" key={`ovenMode-${useTranslation}`} defaultValue={recipe?.ovenMode || draftText?.ovenMode || ''} />
        </div>
        <div className="recipe_form_line">
          <label htmlFor="cookMinutes">Cooking Time (in minutes):</label>
            <input type="number" name="cookMinutes" id="cookMinutes" className="recipe_form_left_item" defaultValue={recipe?.cookMinutes || draft?.cookMinutes || ''} />
          <label htmlFor="totalMinutes">Total Time (in minutes):</label>
            <input type="number" name="totalMinutes" id="totalMinutes" defaultValue={recipe?.totalMinutes || draft?.totalMinutes || ''} />
        </div>
        <div className="recipe_form_line">
          <label htmlFor="ingredientSearch">Ingredients:</label>
          <CustomSearch 
            inputName="ingredientSearch"
            searchItem={searchedIngredient} 
            setSearchItem={setSearchedIngredient} 
            isLoading={isLoadingIngredientSearch} 
            isError={isErrorIngredientSearch} 
            error={errorIngredientSearch} 
            searchResult={ingredientList} 
            emptySearchMsg="No ingredients found"
            onCreateItem={({searchItemID, searchItem}) => addIngredient({searchedIngredientID : searchItemID, searchedIngredient : searchItem})}
            onSelectItem={({searchItemID, searchItem}) => addIngredient({searchedIngredientID : searchItemID, searchedIngredient : searchItem})} 
            inputProps={{ name: "ingredient", id: "ingredient" }}
            addOption={true}
            resultsOnTop={true}
            />
          <ul className="vertical_chip_list">
            {ingredients.map((ingredient, index) => (
              <li key={ingredient.ingredient.name} className="ingredient_list_item">
                <CustomDeletableChip
                  object={ingredient.ingredient}
                  deleteAction={() => {
                    setIngredients(ingredients.filter((ing) => ing.ingredient.name !== ingredient.ingredient.name))
                  }}
                  prefixObject={{
                    quantity: ingredient.quantity,
                    unit: ingredient.unit,
                    index,
                    onQuantityChange,
                    onUnitChange,
                  }}
                  />
                {ingredient.ingredient.isNew && <span className="ingredient-new" title="Will be created as a new ingredient">new</span>}
                {importState && (ingredient.quantity || ingredient.ingredient.originalName || ingredient.ingredient.group) && (
                  <span className="ingredient-detail">
                    {[ingredient.quantity, ingredient.unit, ingredient.ingredient.originalName && `"${ingredient.ingredient.originalName}"`, ingredient.ingredient.group].filter(Boolean).join(" · ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <label className="hidden">Hidden ingredient list from importer:
            <input type="hidden" name="importedIngredients" value={recipe?.importedIngredients || draft?.importedIngredients || ""} />
          </label>
        </div>
        <div className="recipe_form_line">
          <label>Categories:</label>
          {isLoadingExistingCategories && <div className="spinner">Loading...</div>}
          {isErrorExistingCategories && <div className="error">Error : {errorExistingCategories?.message}</div>}
          <ul id="recipe_search_criteria_categories_list" className="chip_list">
            {existingCategories.map((category) => (
              <li key={category.id}>
                <CustomOnOffChip 
                  object={category} 
                  onClickAction={setCategories} 
                  isActive={categories.some((selected) => selected.id === category.id)} />
              </li>
            ))}
          </ul>
          <div className="recipe_form_category_add">
            <label htmlFor="categoryName"> Add a new category ?</label>
            <input 
              type="text" 
              name="categoryName" 
              id="categoryName" 
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter'){
                  e.preventDefault()
                  if (newCategory.trim() !== '') {
                    addNewCategory(newCategory)
                  }
                }
              }}
            />
            <button 
              type="button" 
              className="button_naked"  
              onMouseDown={event => event.preventDefault()}
              onClick={() => {
                if (newCategory.trim() !== '') {
                  addNewCategory(newCategory)
                }
              }}
            >
              <MdAddCircleOutline size={"1.3rem"} />
            </button>
          </div>
        </div>
        <div className="recipe_form_line">
          <label htmlFor="comments">Comments:</label>
          <textarea id="comments" name="comments" key={`comments-${useTranslation}`}  rows={5} cols={33} defaultValue={recipe?.comments || draftText?.comments || ''} />
        </div>
        <button className="recipe_form_submit_button button_icon">
          <MdAddCircleOutline size={"1.3rem"} />
          {window.location.href.includes('edit') ? 'Update this recipe' : 'Add this recipe'}
        </button>
      </form>
    </>
  )
}

export default RecipeForm
