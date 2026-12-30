// 只有用户提供的菜图才挂到对应菜名下。值为内嵌图片地址。
const dishImages = {
  "beef": "@beef.webp@",
  "cheese": "@cheese.webp@",
  "king-beef": "@king-beef.webp@",
  "peeled-eggs": "@peeled-eggs.webp@",
  "peppers": "@peppers.webp@",
  "roast-chicken": "@roast-chicken.webp@",
  "shrimp-veg": "@shrimp-veg.webp@",
  "squid": "@squid.webp@"
};
function dishArt(recipe) {
  const src = dishImages[recipe.id];
  if (!src) return '';
  return `<img class="food-picture" src="${src}" alt="${recipe.name}">`;
}
