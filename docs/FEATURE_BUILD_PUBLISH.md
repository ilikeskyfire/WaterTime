# 功能文档：构建与发布 (Build & Publish)

## 1. 功能概述
本应用支持构建 Android 平台的安装包，包括用于测试/国内分发的 APK 和用于 Google Play 上架的 AAB。

## 2. 技术实现

### 2.1 签名配置 (Signing)
*   **Keystore**: 使用 Java Keytool 生成了 `my-release-key.keystore`。
*   **Gradle 配置**: 在 `android/app/build.gradle` 中配置了 `signingConfigs`，将密码和别名配置在 `gradle.properties` 中（避免硬编码在代码里）。

### 2.2 打包命令
*   **APK**: `./gradlew assembleRelease` -> 生成 `app-release.apk`
*   **AAB**: `./gradlew bundleRelease` -> 生成 `app-release.aab`

## 3. 常见问题与解决方案 (Troubleshooting)

### 🔴 问题 1：Gradle 下载超时
*   **现象**: 构建时卡在 `Downloading ... gradle-x.x-bin.zip`。
*   **原因**: 官方 Gradle 服务器在海外，国内访问不稳定。
*   **解决方案**: 修改 `android/gradle/wrapper/gradle-wrapper.properties`，将 `distributionUrl` 替换为腾讯云镜像源：
    `distributionUrl=https\://mirrors.cloud.tencent.com/gradle/gradle-9.0-bin.zip`

### 🔴 问题 2：Manifest 权限合并冲突
*   **现象**: 添加 `SCHEDULE_EXACT_ALARM` 权限后构建报错。
*   **原因**: 部分权限需要显式声明使用意图。
*   **解决方案**: 在 `AndroidManifest.xml` 中正确添加权限声明，并确保 `minSdkVersion` 和 `targetSdkVersion` 符合要求（本应用 Target SDK 设为 34+ 以适配最新 Android）。

### 🔴 问题 3：应用名称修改不生效
*   **现象**: 修改了 `package.json` 的 `name`，但安装到手机上还是英文名。
*   **原因**: Android App 的显示名称由 `android/app/src/main/res/values/strings.xml` 中的 `app_name` 字段控制，与 `package.json` 无关。
*   **解决方案**: 修改 `strings.xml`：
    ```xml
    <string name="app_name">水时刻</string>
    ```

### 🔴 问题 4：ADB 连接失败
*   **现象**: 无法安装应用到模拟器，提示 `adb not found`。
*   **原因**: 环境变量未配置。
*   **解决方案**: 将 `platform-tools` 路径添加到系统 Path 中。
