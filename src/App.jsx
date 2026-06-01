import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('chicken');
  const [loading, setLoading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  
  // Shopping List State: Loads from LocalStorage on refresh
  const [shoppingList, setShoppingList] = useState(() => {
    const saved = localStorage.getItem('shoppingList');
    return saved ? JSON.parse(saved) : [];
  });

  // Save Shopping List to LocalStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
  }, [shoppingList]);

  // Fetch recipes whenever the 'query' state changes
  useEffect(() => {
    const getRecipes = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`
        );
        const data = await response.json();
        setRecipes(data.meals || []);
      } catch (error) {
        console.error("Error fetching data", error);
      }
      setLoading(false);
    };
    getRecipes();
  }, [query]);

  // Helper function to extract ingredients and measures into a single array
  const getIngredients = (meal) => {
    let ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        ingredients.push(`${ingredient} (${measure})`);
      }
    }
    return ingredients;
  };

  const addToShoppingList = (item) => {
    if (!shoppingList.includes(item)) {
      setShoppingList([...shoppingList, item]);
    }
  };

  const removeFromShoppingList = (index) => {
    const newList = shoppingList.filter((_, i) => i !== index);
    setShoppingList(newList);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim() !== "") {
      setQuery(search);
      setSearch('');
    }
  };

  return (
    <div className="App">
      <header>
        <h1>Recipe Finder</h1>
        <form onSubmit={handleSearch} className="search-form">
          <input 
            className="search-bar" 
            type="text" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            placeholder="Search for a meal (e.g., pasta)..." 
          />
          <button className="search-button" type="submit">Search</button>
        </form>
      </header>

      <main className="main-layout">
        <section className="recipes-section">
          {loading ? (
            <h2 className="status-msg">Loading recipes...</h2>
          ) : (
            <div className="recipes">
              {recipes.length > 0 ? (
                recipes.map(recipe => (
                  <div key={recipe.idMeal} className="recipe-card">
                    <img src={recipe.strMealThumb} alt={recipe.strMeal} />
                    <div className="recipe-info">
                      <h3>{recipe.strMeal}</h3>
                      <button 
                        className="view-btn" 
                        onClick={() => setSelectedRecipe(recipe)}
                      >
                        View Recipe
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="status-msg">No recipes found. Try searching for something else!</p>
              )}
            </div>
          )}
        </section>

        {/* SHOPPING LIST SIDEBAR */}
        <aside className="shopping-list">
          <h2>My Shopping List</h2>
          {shoppingList.length === 0 ? (
            <p>Your list is empty.</p>
          ) : (
            <>
              <ul>
                {shoppingList.map((item, index) => (
                  <li key={index}>
                    <span>{item}</span>
                    <button 
                      onClick={() => removeFromShoppingList(index)} 
                      className="remove-btn"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
              <div className="list-actions">
                <button className="print-btn" onClick={() => window.print()}>
                  Print List
                </button>
                <button className="clear-btn" onClick={() => setShoppingList([])}>
                  Clear All
                </button>
              </div>
            </>
          )}
        </aside>
      </main>

      {/* RECIPE DETAIL MODAL */}
      {selectedRecipe && (
        <div className="modal-overlay" onClick={() => setSelectedRecipe(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedRecipe(null)}>&times;</button>
            
            <div className="modal-header">
              <img src={selectedRecipe.strMealThumb} alt={selectedRecipe.strMeal} />
              <div>
                <h2>{selectedRecipe.strMeal}</h2>
                <p><strong>Category:</strong> {selectedRecipe.strCategory}</p>
                <p className="hint-text">Click + to add to shopping list</p>
              </div>
            </div>

            <div className="modal-body">
              <div className="ingredients-section">
                <h3>Ingredients</h3>
                <ul className="ingredient-add-list">
                  {getIngredients(selectedRecipe).map((ing, index) => (
                    <li key={index}>
                      <span>{ing}</span>
                      <button 
                        className="add-ing-btn" 
                        onClick={() => addToShoppingList(ing)}
                      >
                        +
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="instructions-section">
                <h3>Instructions</h3>
                <p>{selectedRecipe.strInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
