# 水时刻 (WaterTime) 应用发布指南

本文档详细介绍了如何将 **水时刻** App 发布到 Google Play 及国内各大安卓应用商店（华为、小米、OPPO、VIVO、腾讯应用宝等）。

## 📂 1. 核心发布文件

在开始之前，请确保你已经拥有以下文件（这些文件已在项目中生成）：

| 文件类型 | 路径 | 用途 |
| :--- | :--- | :--- |
| **通用安装包 (APK)** | `WaterTimeApp/android/app/build/outputs/apk/release/app-release.apk` | 用于国内所有应用商店、官网下载 |
| **App Bundle (AAB)** | `WaterTimeApp/android/app/build/outputs/bundle/release/app-release.aab` | **仅用于 Google Play** (必须) |
| **签名密钥 (Keystore)** | `WaterTimeApp/android/app/my-upload-key.keystore` | **[重要]** 身份凭证，千万不要丢失，否则无法更新 App |

---

## 🛠 2. 准备工作清单

在注册开发者账号前，请准备好以下资料：

1.  **App 图标**: 512x512 像素，PNG 格式（高保真）。
2.  **应用截图**: 3-5 张手机运行截图（首页、统计页、设置页等），建议尺寸 1080x1920。
3.  **应用简介**:
    *   **一句话简介**: 简单明了，如“您的贴身喝水管家”。
    *   **详细描述**: 介绍功能（智能提醒、离线统计、健康建议等）。
4.  **隐私政策 URL**: 必须提供一个网页链接，说明你如何处理用户数据。
    *   *提示*: 由于本项目仅使用本地存储 (AsyncStorage)，你可以声明“本应用不收集任何个人敏感信息，所有数据仅存储在用户设备本地”。
5.  **软件著作权证书 (软著)**: **[国内商店必须]** 发布到华为、小米等国内商店，必须提供《计算机软件著作权登记证书》。如果没有，需要去中国版权保护中心申请（或找代理）。

---

## 🚀 3. 发布到 Google Play (国际/海外)

**适用文件**: `.aab`

1.  **注册账号**: 访问 [Google Play Console](https://play.google.com/console)，支付 $25 (一次性) 注册开发者账号。
2.  **创建应用**:
    *   点击 **Create app**。
    *   填写 App Name (水时刻 / WaterTime)。
    *   选择 Default Language (中文或英文)。
    *   选择 App (非 Game) 和 Free (免费)。
3.  **填写详情**:
    *   **Main Store Listing**: 上传图标、截图、置顶大图 (1024x500)、填写描述。
    *   **App Content**: 完成隐私政策、广告声明 (无广告)、受众分级 (全年龄) 等问卷。
4.  **上传版本**:
    *   进入 **Production** -> **Create new release**。
    *   上传 `app-release.aab` 文件。
    *   填写版本说明 (Release Notes)，如 "Initial Release"。
5.  **发布**: 检查无误后，点击 **Start rollout to Production**。审核通常需要 1-3 天。

---

## 🇨🇳 4. 发布到国内应用商店

**适用文件**: `.apk`

国内主要商店流程基本一致，以下是通用步骤：

### 4.1 主要平台
*   **华为应用市场**: [developer.huawei.com](https://developer.huawei.com/)
*   **小米开放平台**: [dev.mi.com](https://dev.mi.com/)
*   **OPPO 开放平台**: [open.oppomobile.com](https://open.oppomobile.com/)
*   **VIVO 开放平台**: [dev.vivo.com.cn](https://dev.vivo.com.cn/)
*   **腾讯应用宝**: [open.tencent.com](https://open.tencent.com/)

### 4.2 发布流程
1.  **实名认证**: 注册账号后，需要上传身份证（个人开发者）或 营业执照（企业开发者）进行验证。
2.  **创建应用**: 点击“发布应用”或“新建应用”。
3.  **上传安装包**: 上传 `app-release.apk`。
    *   *注意*: 部分商店（如腾讯）可能会要求你使用他们的加固工具对 APK 进行加固，请按其提示操作。
4.  **填写信息**:
    *   上传图标和截图。
    *   **关键步骤**: 上传《软件著作权证书》扫描件。
    *   填写隐私政策文本或链接。
5.  **提交审核**: 国内审核较快，通常 24 小时内有结果。

### 4.3 常见问题 (隐私合规)
国内商店对隐私合规检查非常严格。App 启动时必须：
1.  **先弹窗**: 显示隐私政策弹窗。
2.  **后初始化**: 用户点击“同意”后，才能进行 SDK 初始化（如我们用到的 Notifee 通知权限）。
    *   *当前代码逻辑*: 我们已经在 `Onboarding` 流程中请求权限，基本符合规范。如果审核被拒，可能需要加一个专门的“隐私协议”启动弹窗。

---

## 🔄 5. 如何更新 App 版本

当你开发了新功能需要更新时：

1.  **修改版本号**:
    打开 `WaterTimeApp/android/app/build.gradle` 文件：
    ```gradle
    defaultConfig {
        ...
        versionCode 2  // 每次更新 +1 (整数)
        versionName "1.1" // 显示给用户的版本号
    }
    ```
2.  **重新打包**:
    运行 `cd android && gradlew assembleRelease bundleRelease`。
3.  **上传新包**:
    去各大商店后台，创建新版本并上传新的 APK/AAB 文件即可。
4.  **切记**: **绝对不能丢失** `my-upload-key.keystore` 文件，也不要修改它的密码，否则你将无法更新同一个 App。
