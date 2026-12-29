import { Routes, Route } from "react-router-dom";
import './App.css'
import Home from "./components/Home/Home";
import RecipeAdd from "./components/Recipes/RecipeAdd/RecipeAdd";
import RecipeForm from "./components/Recipes/RecipeForm/RecipeForm";
import Recipe from "./components/Recipes/Recipe/Recipe";
import Ingredients from "./components/Ingredients/Ingredients";
import Categories from "./components/Categories/Categories";
import Authentication from "./components/Authentication/Authentication";
import PrivateRoute from "./components/Authentication/PrivateRoute";
import PrivateLayout from "./components/Authentication/PrivateLayout";
import { useEffect } from "react";
import { useAuth } from "./hooks/useAuth";

function App() {
  const auth = useAuth();
  
  useEffect(() => {
    const rememberMe = localStorage.getItem("rememberMe");
    if (rememberMe === "true") {
      auth.checkUserAction();
    }
  }, []);
  return (
    <>
      <Routes>
        <Route path="/login" element={<Authentication />} />
        <Route element={<PrivateRoute />}>
          <Route element={<PrivateLayout />}>
            <Route index element={<Home />} />

            <Route path="recipes">
              <Route path="add" element={<RecipeAdd />} />
              <Route path="import/review" element={<RecipeForm />} />
              <Route path=":recipeId" element={<Recipe />} />
              <Route path=":recipeId/edit" element={<RecipeForm />} />
            </Route>

            <Route path="ingredients">
              <Route index element={<Ingredients />} />
            </Route>

            <Route path="categories">
              <Route index element={<Categories />} />
            </Route>
        </Route>
        </Route>    
      </Routes>
    </>
  )
}

export default App
