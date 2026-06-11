/**
 * 脱敏示例：RAG 增强的学生饮食建议生成流程。
 *
 * 这个片段展示核心流程，不包含真实数据库集合、密钥、云函数入口或完整业务实现。
 */

async function generateStudentMealAdvice(studentData, services) {
  const profile = normalizeInput(studentData);

  let candidateDishes = profile.candidateDishes;
  if (profile.useAllDishes || candidateDishes.length === 0) {
    candidateDishes = await services.dishRepository.loadAllActiveDishes();
  }

  const requestedCanteens = extractCanteenPreference(profile.preferenceText);
  const canteenFilteredDishes = requestedCanteens.length
    ? filterByCanteen(candidateDishes, requestedCanteens)
    : candidateDishes;

  const finalCandidates = canteenFilteredDishes.length > 0
    ? canteenFilteredDishes
    : candidateDishes;

  const selectedDishes = rankAndSelectDishes(finalCandidates, profile);

  // 学生建议只检索营养指导知识，避免混入管理规范类内容。
  const nutritionDocs = await services.knowledgeBase.search({
    query: `${profile.mealType} ${profile.goal} ${profile.flavor} 营养搭配`,
    categories: ["nutritionGuidance"],
    limit: 3
  });

  const prompt = buildPrompt({
    profile,
    selectedDishes,
    nutritionDocs
  });

  const aiResult = await services.ai.generate(prompt);
  if (aiResult.ok) {
    return {
      advice: aiResult.text,
      primaryDishes: findPrimaryDishes(aiResult.text, selectedDishes, 3),
      selectedDishes,
      knowledgeBaseUsed: nutritionDocs.length > 0
    };
  }

  return buildFallbackAdvice(profile, selectedDishes, nutritionDocs);
}

function normalizeInput(data) {
  return {
    userName: data.userName || "同学",
    mealType: data.mealType || "午餐",
    goal: data.goal || "均衡吃饱",
    flavor: data.flavor || "口味不限定",
    budget: Number(data.budget || 0),
    avoidFoods: splitKeywords(data.avoidFoods),
    preferenceText: data.preferenceText || "",
    candidateDishes: Array.isArray(data.candidateDishes) ? data.candidateDishes : [],
    useAllDishes: data.useAllDishes !== false
  };
}

function splitKeywords(text) {
  return String(text || "")
    .split(/[、,，\s]+/)
    .map(item => item.trim())
    .filter(Boolean);
}

module.exports = {
  generateStudentMealAdvice
};

