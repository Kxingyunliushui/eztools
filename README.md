# EZTools - Web应用工具库

🚀 一个专为Web开发者打造的实用工具库，让网站开发更加轻松高效！

## 📖 项目简介

EZTools 是一个功能丰富的Web应用工具库，旨在为开发者提供常用的工具类和实用函数。无论你是在构建个人网站还是企业级应用，EZTools 都能帮助你快速实现各种功能，让你专注于核心业务逻辑，实现真正的"工具自由"。

## ✨ 主要功能

- 🛠️ **常用工具类**: 包含字符串处理、数组操作、对象操作等基础工具
- 🌐 **网络请求**: 封装的HTTP请求工具，支持Promise和async/await
- 📅 **时间处理**: 日期格式化、时间计算等实用函数
- 🔐 **数据验证**: 表单验证、数据类型检查等验证工具
- 🎨 **UI工具**: DOM操作、样式处理等前端实用工具
- 📱 **响应式工具**: 设备检测、屏幕尺寸适配等

## 🚀 快速开始

### 安装

```bash
npm install eztools
```

### 使用示例

```javascript
import { formatDate, validateEmail, httpGet } from 'eztools';

// 日期格式化
const formattedDate = formatDate(new Date(), 'YYYY-MM-DD');

// 邮箱验证
const isValid = validateEmail('user@example.com');

// HTTP请求
httpGet('/api/data').then(response => {
    console.log(response);
});
```

## 📚 文档

详细的API文档正在完善中，敬请期待...

## 🛣️ 发展规划

- [ ] 完善基础工具类
- [ ] 添加更多Web开发常用功能
- [ ] 完善单元测试覆盖率
- [ ] 提供完整的TypeScript类型定义
- [ ] 建立完善的文档站点
- [ ] 社区贡献指南

## 🤝 贡献

欢迎各种形式的贡献！请随时提交Issue或Pull Request。

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

⭐ 如果这个项目对你有帮助，请给我们一个star！
