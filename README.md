# 水时刻 (WaterTime)

**水时刻** 是一款极简、离线优先的 Android 喝水提醒应用，旨在帮助用户养成健康的饮水习惯。

---

## 📚 项目文档 (Documentation)

### 🚀 开发概览
*   **[开发全历程 (Development Journey)](DEVELOPMENT_JOURNEY.md)**: 记录了从零开始的开发过程、技术选型思考及踩坑实录。

### 🛠️ 功能详解
*   **[本地存储 (Local Storage)](docs/FEATURE_LOCAL_STORAGE.md)**: 离线数据持久化方案 (AsyncStorage + Zustand)。
*   **[智能通知 (Notification System)](docs/FEATURE_NOTIFICATION.md)**: 基于作息时间的智能提醒调度算法与 Android 渠道配置。
*   **[UI 与交互 (UI & Interaction)](docs/FEATURE_UI_DESIGN.md)**: 界面设计理念、图表组件及常见 UI 问题修复。
*   **[构建与发布 (Build & Publish)](docs/FEATURE_BUILD_PUBLISH.md)**: 签名配置、多渠道打包及构建环境问题排查。

### 📦 发布指南
*   **[发布指南 (General Publishing Guide)](PUBLISHING_GUIDE.md)**: 适用于 Google Play 及通用应用市场的发布流程。
*   **[腾讯应用宝发布指南 (Tencent App Store Guide)](PUBLISH_TENCENT_GUIDE.md)**: 针对国内腾讯应用宝的资质要求与上传流程。

---

## ✨ 核心特性

*   **离线优先**: 无需联网，数据完全存储在本地，保护隐私。
*   **智能调度**: 自动根据你的起床和睡觉时间安排提醒。
*   **强力提醒**: 支持 Android 高优先级通知（闹钟级震动）。
*   **数据统计**: 清晰的周/月饮水趋势图表。

## 🛠️ 技术栈

*   **Framework**: React Native (0.76+)
*   **Language**: TypeScript
*   **State Management**: Zustand
*   **Persistence**: AsyncStorage
*   **Notification**: @notifee/react-native
*   **Charts**: react-native-gifted-charts

## 🚀 快速开始

1.  **安装依赖**:
    ```bash
    cd WaterTimeApp
    yarn install
    ```

2.  **启动 Metro Bundler**:
    ```bash
    yarn start
    ```

3.  **运行 Android 应用**:
    ```bash
    yarn android
    ```

## 📦 打包发布

生成发布包 (APK & AAB):
```bash
cd android
./gradlew assembleRelease  # 生成 APK
./gradlew bundleRelease    # 生成 AAB
```
详细步骤请参考 **[构建与发布文档](docs/FEATURE_BUILD_PUBLISH.md)**。
