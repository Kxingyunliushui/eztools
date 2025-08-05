# 视频转音频工具

一个基于Web的应用程序，可以从视频文件中提取音频并提供MP3格式的下载。

## 功能特性

- 📹 支持多种视频格式 (MP4, AVI, MOV, WMV, FLV, WebM, MKV)
- 🎵 高质量音频提取 (192kbps MP3)
- 📱 响应式设计，支持桌面和移动设备
- ⚡ 快速处理和转换
- 💾 自动文件清理
- 🎨 现代化用户界面

## 安装要求

- Node.js (版本 14 或更高)
- FFmpeg (系统中需要安装)

### 安装 FFmpeg

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
下载并安装 FFmpeg from https://ffmpeg.org/download.html

## 安装步骤

1. 克隆或下载项目文件
2. 安装依赖：
```bash
npm install
```

3. 启动服务器：
```bash
npm start
```

4. 在浏览器中访问 `http://localhost:3000`

## 开发模式

```bash
npm run dev
```

## 使用说明

1. 访问web应用程序
2. 拖拽视频文件到上传区域或点击选择文件
3. 等待处理完成
4. 下载生成的MP3文件

## 技术栈

- **后端**: Node.js, Express, Multer, FFmpeg
- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **文件处理**: fluent-ffmpeg

## 注意事项

- 文件大小限制：100MB
- 处理后的文件会在5秒后自动删除
- 确保系统中已正确安装FFmpeg
