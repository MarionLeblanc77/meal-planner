import { Link, useNavigate, useParams } from "react-router-dom";
import { useDeleteRecipe, useRecipe } from "../../../hooks/useRecipes";
import recipeStatusLabels from "../../../types/recipe-status";
import CustomChip from "../../CustomDesignFeatures/CustomChips/CustomChip";
import "./Recipe.css";
import { formatTime } from "../../../utils/formatTime";
import { MdDeleteForever, MdEdit } from "react-icons/md";

function Recipe() {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const { data: recipe, isLoading, isError, error, isFetching } = useRecipe(recipeId ? parseInt(recipeId) : undefined);
  // TODO?: Make a unique delete button component if it makes sens visually
  const deleteRecipe = useDeleteRecipe();

  if (isLoading) return <div className="spinner">Loading...</div>
  if (isError) return <div className="error">Error : {error.message}</div>

  return (
    <>
      {isFetching && <span className="refetch-indicator">Mise à jour...</span>}
      {recipe ?
        <>
          <div>
              <h1 className="text_with_icon">
                {recipe.name}    
                {/* TODO?: Make a unique delete button component if it makes sens visually */}
                <button type="button" className="button_naked" onClick={() => {
                  deleteRecipe.mutate(recipe.id)
                  navigate('/');
                }}>
                  <MdDeleteForever size={"1.3rem"}/>
                </button>
              </h1>
              {recipe.originalSource && <p> From: {
                recipe.originalSource.slice(0, 4) === 'http' ? <a href={recipe.originalSource} target="_blank" rel="noopener noreferrer">{recipe.originalSource}</a> :
                <span className="recipe_original_source">{recipe.originalSource}</span>
              }</p>}
              <p> Status: {recipeStatusLabels[recipe.status]}</p>
              <h3>Categories:</h3>
              <ul className="chip_list recipe_categories">
                {recipe.categories.map((category) => (
                  <li key={category.id}>
                    <CustomChip
                      object={category}
                      />
                  </li>
                ))}
              </ul>
              <div className="recipe_body">
                <div className="recipe_body_ingredients">
                  <p> Base Portions: {recipe.basePortions}</p>
                  <h3>Ingredients:</h3>
                  <ul className="vertical_chip_list recipe_body_ingredients_list">
                    {recipe.ingredients.map((ingredient) => (
                      <li key={ingredient.ingredient.id}>
                        <CustomChip
                          object={ingredient.ingredient}
                          prefixObject={{quantity: ingredient.quantity, unit: ingredient.unit}}
                          />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="recipe_body_preparations">
                  {recipe.ovenTemperatureCelsius && (
                    <div>
                      <h4>Oven instructions</h4>
                      <p>Temperature: {recipe.ovenTemperatureCelsius}°C</p>
                      {recipe.ovenMode && (
                        <p>Oven Mode: {recipe.ovenMode}</p>
                      )}
                    </div>
                  )}
                  {recipe.cookMinutes && <p>Cooking Time: {formatTime(recipe.cookMinutes)}</p>}
                  <p>Total Time: {formatTime(recipe.totalMinutes)}</p>
                  <h4>Instructions:</h4>
                  <p>{recipe.instructions}</p>              
                </div>
              </div>              
              {recipe.comments && 
                <div>
                  <h3>Comments:</h3>
                  <p>{recipe.comments}</p>
                </div>
              }
          </div>
          <Link to={`/recipes/${recipe.id}/edit`} className="text_with_icon">
            Change this recipe
            <MdEdit size={"1.3rem"}/>
          </Link>
        </>
      : <div>Recipe not found</div>
      }
    </>
  )
}

export default Recipe
