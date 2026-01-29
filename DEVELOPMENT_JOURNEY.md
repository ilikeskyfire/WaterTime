# 水时刻 (WaterTime) - 开发全历程记录

本文档详细记录了 **水时刻 (WaterTime)** App 从创意构思、需求分析、开发实现到最终打包发布的完整过程，重点复盘了开发过程中遇到的技术难题及其解决方案。

---

## 1. 项目愿景与需求 (Vision & Requirements)

### 1.1 核心想法
打造一款**极简、离线可用**的安卓喝水提醒应用。用户无需注册登录，数据完全存储在本地，通过高优先级的闹钟提醒用户按时喝水，保持健康。

### 1.2 关键功能点
*   **零门槛上手**：无需联网，安装即用。
*   **个性化引导**：根据体重、作息时间自动计算每日喝水目标。
*   **可视化进度**：首页环形进度条，直观展示今日达成率。
*   **强力提醒**：支持系统级闹钟提醒（震动+声音），确保不错过。
*   **数据统计**：简单的周/月饮水趋势图表。
*   **自定义设置**：自由调整作息时间、提醒间隔。

---

## 2. 技术选型 (Tech Stack)

*   **框架**: React Native (0.76+) + TypeScript
*   **状态管理**: Zustand (轻量级，易用)
*   **本地存储**: AsyncStorage (替换了原本计划的 MMKV)
*   **通知服务**: @notifee/react-native (支持 Android 高级通知特性)
*   **图表库**: react-native-gifted-charts
*   **UI 组件**: react-native-svg (矢量绘图), react-native-reanimated (动画)

---

## 3. 开发历程与挑战 (Development Log & Troubleshooting)

### 3.1 初始化与环境配置
*   **操作**: 使用 React Native CLI 初始化项目。
*   **遇到问题**: Gradle 下载超时 (`Connection timed out`).
*   **解决方案**: 修改 `gradle-wrapper.properties`，将下载源替换为腾讯云镜像，大幅提升了构建速度。

### 3.2 核心功能开发
*   **UI 实现**: 完成了引导页 (Onboarding)、首页 (Home)、统计页 (Stats) 和设置页 (Settings) 的界面开发。
*   **状态管理**: 使用 Zustand 实现了用户配置 (UserStore) 和 喝水记录 (WaterStore) 的管理。

### 3.3 遇到的主要错误与解决方案 (Errors & Fixes)

#### 🛑 错误 1：MMKV 初始化崩溃
*   **现象**: App 启动即红屏，报错 `Cannot read property 'prototype' of undefined`。
*   **原因**: MMKV 的 JSI 绑定在当前 RN 版本或环境配置下存在兼容性问题。
*   **解决方案**: **果断弃用 MMKV，改用 AsyncStorage**。虽然速度稍慢，但对于轻量级配置存储完全够用，且兼容性极佳，确保了“离线可用”的核心需求。

#### 🛑 错误 2：SVG 组件报错
*   **现象**: 报错 `Property 'Defs' doesn't exist`。
*   **原因**: `react-native-svg` 库的大小写敏感问题，或者是导入方式不正确。
*   **解决方案**: 检查并修正了所有 SVG 组件的引用，确保使用 `<Defs>`, `<LinearGradient>`, `<Stop>` 等正确的大小写格式。

#### 🛑 错误 3：ADB 环境变量缺失
*   **现象**: 终端提示 `'adb' 不是内部或外部命令`，无法连接模拟器。
*   **原因**: Android SDK 的 `platform-tools` 目录未添加到 Windows 的系统环境变量 `Path` 中。
*   **解决方案**:
    1.  定位 SDK 路径：`C:\Users\...\AppData\Local\Android\Sdk\platform-tools`。
    2.  通过 PowerShell 命令临时添加环境变量。
    3.  建议用户在系统设置中永久添加该路径。

#### 🛑 错误 4：设置页白屏 (White Screen)
*   **现象**: 点击“设置” Tab 后，页面一片空白，无任何内容。
*   **原因**: 引入了 `DateTimePicker` 和 `Picker` 等原生组件，但没有重新编译 Android 原生工程 (`yarn android`)，导致 JS 层找不到对应的原生模块。
*   **解决方案**: 重新执行 `yarn android` 进行完整构建，链接原生依赖。

#### 🛑 错误 5：Metro 连接失败 (Unable to load script)
*   **现象**: 模拟器红屏提示无法加载脚本。
*   **原因**: 模拟器无法访问电脑本地的 8081 端口。
*   **解决方案**: 执行 `adb reverse tcp:8081 tcp:8081` 建立端口转发，并手动启动 Metro Bundler (`yarn start`)。

#### 🛑 错误 6：代码丢失导致报错
*   **现象**: 修复白屏后出现 `useEffect is not defined`。
*   **原因**: 在并行修改文件时，部分 import 语句和 hook 声明意外丢失。
*   **解决方案**: 重新审查 `SettingsScreen.tsx` 代码，补全了缺失的 React Hooks (`useEffect`, `useState`) 和组件引用。

---

## 4. 最终成果 (Final Outcome)

### 4.1 功能完备
App 目前已具备完整的 MVP (最小可行性产品) 功能：
*   ✅ **喝水打卡**：支持水、咖啡、饮料三种类型。
*   ✅ **智能提醒**：基于起床/睡觉时间的定时闹钟提醒。
*   ✅ **自定义设置**：用户可手动调节作息时间和提醒频率。
*   ✅ **数据持久化**：重启 App 后数据不丢失。
*   ✅ **多渠道打包**：生成了适配 Google Play 的 AAB 和适配国内市场的 APK。

### 4.2 发布准备
已生成两份详细的发布指南，帮助用户将 App 推向市场：
1.  **[PUBLISHING_GUIDE.md](file:///D:/project/Works/WaterTime/PUBLISHING_GUIDE.md)**: 通用发布指南（含 Google Play）。
2.  **[PUBLISH_TENCENT_GUIDE.md](file:///D:/project/Works/WaterTime/PUBLISH_TENCENT_GUIDE.md)**: 腾讯应用宝专属指南。

---

## 5. 后续迭代建议 (Future Roadmap)

*   **多语言支持**：目前仅支持中文，可考虑添加英文支持。
*   **桌面小组件**: 开发 Android Widget，让用户在桌面直接打卡。
*   **更丰富的图表**: 添加年度统计和饮水习惯分析。
