# 校园闲置物品漂流平台

本项目是一个基于 Vue 3 的前端单页应用示例，用于展示校园闲置物品的发布、浏览、检索、收藏和状态管理。项目数据保存在浏览器 localStorage 中，不依赖后端服务，适合作为 Web 前端课程实践项目。

## 技术栈

- Vue 3：组件化界面与响应式数据绑定
- Vue Router：单页应用页面路由
- Pinia：共享状态管理
- Vite：开发服务器与生产构建
- localStorage：演示数据持久化

## 运行方式

```bash
npm install
npm run dev
```

## 构建方式

```bash
npm run build
npm run preview
```

## 目录说明

- `src/components`：导航栏、统计卡片、物品卡片、筛选面板等复用组件
- `src/views`：首页、列表页、详情页、发布页、个人中心等路由页面
- `src/stores`：物品数据、收藏数据和筛选条件的集中状态管理
- `src/data`：演示物品数据
- `src/styles`：全局样式与响应式布局
