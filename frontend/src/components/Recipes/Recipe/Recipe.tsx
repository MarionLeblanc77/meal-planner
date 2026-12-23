import { Link, useNavigate, useParams } from "react-router-dom";
import { useDeleteRecipe, useRecipe } from "../../../hooks/useRecipes";
import recipeStatusLabels from "../../../types/recipe-status";
import CustomChip from "../../CustomDesignFeatures/CustomChips/CustomChip";
import "./Recipe.css";
import { formatTime } from "../../../utils/formatTime";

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
              <h1>{recipe.name}</h1>            
              {/* TODO?: Make a unique delete button component if it makes sens visually */}
              <button type="button" onClick={() => {
                deleteRecipe.mutate(recipe.id)
                navigate('/');
              }} >X</button>
              {recipe.originalSource && <p> From: {
                recipe.originalSource.slice(0, 4) === 'http' ? <a href={recipe.originalSource} target="_blank" rel="noopener noreferrer">{recipe.originalSource}</a> :
                <span className="recipe_original_source">{recipe.originalSource}</span>
              }</p>}
              <p> Base Portions: {recipe.basePortions}</p>
              <p> Status: {recipeStatusLabels[recipe.status]}</p>
              <h3>Categories:</h3>
              <ul className="chip_list">
                {recipe.categories.map((category) => (
                  <li key={category.id}>
                    <CustomChip
                      object={category}
                      />
                  </li>
                ))}
              </ul>
              <h3>Preparation:</h3>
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
              <h3>Ingredients:</h3>
              <ul className="vertical_chip_list">
                {recipe.ingredients.map((ingredient) => (
                  <li key={ingredient.ingredient.id}>
                    <CustomChip
                      object={ingredient.ingredient}
                      prefixObject={{quantity: ingredient.quantity, unit: ingredient.unit}}
                      />
                  </li>
                ))}
              </ul>
              {recipe.comments && 
                <div>
                  <h3>Comments:</h3>
                  <p>{recipe.comments}</p>
                </div>
              }
          </div>
          <Link to={`/recipes/${recipe.id}/edit`}>Change this recipe</Link>
        </>
      : <div>Recipe not found</div>
      }
    </>
  )
}

export default Recipe
