# 功能文档：UI 与 交互设计 (UI & Interaction)

## 1. 功能概述
本应用采用极简设计风格，主色调为清新的天蓝色 (#0072FF)，配合大量的留白和圆角卡片，旨在减轻用户的认知负担。

## 2. 页面结构

### 2.1 引导页 (Onboarding)
*   **功能**: 首次启动时收集用户基础信息（体重、作息）。
*   **实现**: 使用 `react-native-svg` 绘制插画，分步表单设计。
*   **逻辑**: 完成后设置 `isOnboarded: true`，以后不再显示。

### 2.2 首页 (Home)
*   **功能**: 展示今日进度，提供快捷打卡入口。
*   **核心组件**:
    *   **环形进度条**: 使用 `react-native-svg` 的 `<Circle>` 组件，配合 `strokeDasharray` 和 `strokeDashoffset` 实现。
    *   **动画**: 使用 `Animated.timing` 实现进度条的平滑增长；点击打卡按钮时有缩放反馈 (`Scale` 动画)。

### 2.3 统计页 (Stats)
*   **功能**: 展示本周饮水趋势。
*   **实现**: 集成 `react-native-gifted-charts`，绘制柱状图。
*   **数据源**: 实时从 `WaterStore` 计算最近 7 天的数据。

### 2.4 设置页 (Settings)
*   **功能**: 修改所有个人偏好。
*   **实现**:
    *   使用 `Switch` 开关提醒。
    *   使用 `DateTimePicker` (原生弹窗) 选择时间。
    *   使用 `Picker` (下拉菜单) 选择提醒间隔。

## 3. 常见问题与解决方案 (Troubleshooting)

### 🔴 问题 1：SVG 图标报错
*   **现象**: 引用 SVG 文件或组件时报错。
*   **原因**: React Native 不支持直接渲染 `.svg` 文件，也不能像 Web 那样直接写 `<svg>` 标签。
*   **解决方案**:
    1.  使用 `react-native-svg` 库提供的 `<Svg>`, `<Path>`, `<Circle>` 等组件进行绘制。
    2.  对于复杂的 SVG 图标，手动将其转换为 RN 组件格式（将 HTML 标签转为大写组件名，如 `<linearGradient>` -> `<LinearGradient>`）。

### 🔴 问题 2：底部导航图标显示异常
*   **现象**: Tab Bar 图标不显示或显示为方块。
*   **原因**: 这里的图标组件（如 `HomeIcon`）需要接收 `color` 和 `size` 属性，以便 React Navigation 动态控制选中/未选中状态。
*   **解决方案**: 封装统一的 `Icon` 组件接口，确保所有 SVG 图标都能正确接收并应用 `props` 中的颜色和尺寸。

### 🔴 问题 3：设置页白屏
*   **现象**: 引入 `DateTimePicker` 后页面无法渲染。
*   **原因**: 这些是 Native Module，仅安装 npm 包是不够的，必须重新编译 Android 工程。
*   **解决方案**: 运行 `yarn android` 重新构建 App。
