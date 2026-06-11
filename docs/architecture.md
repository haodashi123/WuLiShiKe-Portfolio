# 系统架构说明

## 总体架构

```mermaid
flowchart TD
  Student["学生端小程序"] --> CloudFunctions["云函数层"]
  Manager["食堂经理端"] --> CloudFunctions
  Admin["管理员端"] --> CloudFunctions
  CloudFunctions --> CloudDB["云数据库"]
  CloudFunctions --> RAG["RAG 知识库服务"]
  RAG --> NutritionKB["营养指导知识库"]
  RAG --> LLM["大模型服务"]
  Server["管理服务 Node.js/Express"] --> MySQL["MySQL 数据库"]
  Server --> Admin
```

## 端侧模块

学生端负责高频用餐体验，包括菜品浏览、筛选、详情、评价、个性化推荐和 AI 饮食助手。为了降低使用门槛，AI 助手使用对话式界面，把用户输入拆分为结构化需求，再交给云函数生成建议。

食堂经理端聚焦经营反馈，包括菜品维护、评价查看、低分菜品分析和优化建议。管理员端聚焦系统级维护，包括用户、公告、知识库和基础配置管理。

## AI 推荐链路

```mermaid
sequenceDiagram
  participant U as 学生
  participant Mini as 小程序端
  participant CF as RAG 云函数
  participant DB as 菜品数据库
  participant KB as 营养指导知识库
  participant AI as 大模型

  U->>Mini: 选择用餐需求并填写忌口/偏好
  Mini->>CF: 提交结构化 studentData
  CF->>DB: 读取全量可用菜品
  CF->>CF: 预算、忌口、口味、食堂约束筛选
  CF->>KB: 检索 nutritionGuidance
  CF->>AI: 发送候选菜品和营养上下文
  AI-->>CF: 返回推荐搭配和饮食提醒
  CF-->>Mini: 返回主推菜品、候选列表、建议文本
  Mini-->>U: 流式展示建议并支持跳转菜品详情
```

## 设计取舍

- 推荐范围尽量覆盖全量菜品，避免固定小批量候选导致推荐单一。
- 用户指定食堂时先做硬约束，若无匹配结果再放宽，保证有可用建议。
- 忌口和补充偏好分开处理，避免“想吃”和“不能吃”混淆。
- AI 知识库限定到营养指导，减少运营管理知识对学生建议的干扰。
- 主推菜品与文字建议分离展示，用户可以直接跳转详情。

