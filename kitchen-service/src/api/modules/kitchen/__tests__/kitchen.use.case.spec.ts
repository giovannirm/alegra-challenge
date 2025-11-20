const { recipes } = require("../../../../common/recipes");
const { KitchenUseCase } = require("../application/kitchen.use.case");

jest.mock("../../../../common/recipes", () => ({
  recipes: [
    { name: "Mock Recipe", ingredients: [{ name: "Tomato", qty: 2 }] }
  ]
}));

describe("KitchenUseCase", () => {
  it("should return all available recipes", () => {
    const useCase = new KitchenUseCase();
    const result = useCase.getRecipes();

    expect(result).toEqual(recipes);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
  });
});
