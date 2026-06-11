/**
 * 脱敏示例：菜品候选评分思路。
 *
 * 真实项目中还会结合数据库字段、评价聚合、食堂位置和异常数据处理。
 */

function scoreDish(dish, profile) {
  let score = 0;

  score += normalizeRating(dish.rating) * 4;
  score += matchGoal(dish, profile.goal) * 3;
  score += matchFlavor(dish, profile.flavor) * 2;
  score += matchBudget(dish.price, profile.budget) * 2;
  score -= matchAvoidFoods(dish, profile.avoidFoods) * 100;

  if (profile.requestedCanteens && profile.requestedCanteens.includes(dish.canteenName)) {
    score += 3;
  }

  return score;
}

function selectRecommendedDishes(dishes, profile, limit = 10) {
  return dishes
    .map(dish => ({
      ...dish,
      recommendationScore: scoreDish(dish, profile)
    }))
    .filter(dish => dish.recommendationScore > -50)
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit);
}

function normalizeRating(rating) {
  const value = Number(rating || 0);
  if (!Number.isFinite(value) || value <= 0) return 0.6;
  return Math.min(value, 5) / 5;
}

function matchBudget(price, budget) {
  if (!budget || budget <= 0) return 1;
  return Number(price || 0) <= budget ? 1 : 0;
}

function matchAvoidFoods(dish, avoidFoods) {
  const text = `${dish.name || ""} ${dish.description || ""} ${dish.ingredients || ""}`;
  return (avoidFoods || []).some(keyword => text.includes(keyword)) ? 1 : 0;
}

function matchGoal(dish, goal) {
  const text = `${dish.category || ""} ${dish.tags || ""} ${dish.description || ""}`;
  if (goal.includes("高蛋白")) return /鸡|鱼|蛋|豆|牛奶|瘦肉/.test(text) ? 1 : 0.4;
  if (goal.includes("清淡")) return /蒸|煮|汤|清淡|蔬菜/.test(text) ? 1 : 0.5;
  if (goal.includes("省钱")) return Number(dish.price || 0) <= 10 ? 1 : 0.5;
  return 0.8;
}

function matchFlavor(dish, flavor) {
  const text = `${dish.name || ""} ${dish.tags || ""} ${dish.description || ""}`;
  if (!flavor || flavor === "口味不限定") return 1;
  if (flavor.includes("辣")) return /辣|香辣|麻辣/.test(text) ? 1 : 0.5;
  if (flavor.includes("清淡")) return /清淡|蒸|煮|汤/.test(text) ? 1 : 0.6;
  return 0.8;
}

module.exports = {
  scoreDish,
  selectRecommendedDishes
};

