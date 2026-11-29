const recipeSelect = document.querySelector("#recipe-select");
const recipePrompt = document.querySelector("#recipe-prompt");
const recipeCards = document.querySelectorAll(".recipe-card");

if (!(recipeSelect instanceof HTMLSelectElement) ||
    !(recipePrompt instanceof HTMLElement) ||
    recipeCards.length === 0) {
  throw new Error("The recipe selector or recipe cards could not be found.");
}

function showSelectedRecipe() {
  const selectedRecipe = recipeSelect.value;
  recipePrompt.hidden = selectedRecipe !== "";

  recipeCards.forEach((card) => {
    card.hidden = card.dataset.recipe !== selectedRecipe;
  });
}

recipeSelect.addEventListener("change", showSelectedRecipe);
showSelectedRecipe();
