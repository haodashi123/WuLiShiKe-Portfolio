/**
 * 脱敏示例：学生端将 UI 输入整理为结构化推荐需求。
 *
 * 说明：
 * - 这是作品集展示片段，不是完整小程序源码。
 * - 真实项目中的页面状态、登录校验、云函数调用等细节已省略。
 */

const BUDGET_VALUES = [0, 10, 15, 20, 25];

function buildStudentMealRequest(formState) {
  const mealType = formState.mealType || "午餐";
  const goal = formState.goal || "均衡吃饱";
  const flavor = formState.flavor || "口味不限定";
  const budget = BUDGET_VALUES[formState.budgetIndex || 0] || 0;

  return {
    userName: formState.userName || "同学",
    mealType,
    goal,
    flavor,
    budget,

    // “不能吃”和“想吃什么”分开传递，避免推荐误判。
    avoidFoods: formState.avoidFoods || "",
    preferenceText: formState.preferenceText || "",

    // 推荐范围尽量覆盖全量可用菜品，而不是固定小批量。
    useAllDishes: true
  };
}

function buildReadableSummary(request) {
  const budgetText = request.budget > 0 ? `${request.budget}元以内` : "不限预算";
  return [
    `用餐时段：${request.mealType}`,
    `饮食目标：${request.goal}`,
    `口味偏好：${request.flavor}`,
    `预算：${budgetText}`,
    `忌口/过敏：${request.avoidFoods || "无"}`,
    `补充偏好：${request.preferenceText || "无"}`
  ].join("；");
}

module.exports = {
  buildStudentMealRequest,
  buildReadableSummary
};

