import RecipeForm from "../RecipeForm/RecipeForm"
import RecipeImport from "./RecipeImport/RecipeImport"

function RecipeAdd() {

  return (
    <>
      <h1>Add a recipe</h1>
      <div className="section">
        <h2>Import a recipe automatically</h2>
        <RecipeImport/>
      </div>
      <h3> ------------------------------ OR ------------------------------ </h3>
      <div className="section">
        <h2>Add a recipe manually</h2>
        <RecipeForm/>
      </div>
    </>
  )
}

export default RecipeAdd