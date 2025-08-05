const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs-extra');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 启用CORS
app.use(cors());

// 增加请求体大小限制
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));

// 确保必要的目录存在
fs.ensureDirSync('./uploads');
fs.ensureDirSync('./output');

// 存储转换进度
const conversionProgress = new Map();

// 配置FFmpeg路径
try {
  const { execSync } = require('child_process');
  const ffmpegPath = execSync('which ffmpeg', { encoding: 'utf8' }).trim();
  ffmpeg.setFfmpegPath(ffmpegPath);
  console.log('FFmpeg路径:', ffmpegPath);
} catch (error) {
  console.warn('警告: 未找到ffmpeg，请确保已安装ffmpeg');
}

// 配置multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
  fileFilter: function (req, file, cb) {
    console.log('收到文件:', file.originalname, '类型:', file.mimetype);
    
    const allowedMimes = [
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 
      'video/flv', 'video/webm', 'video/mkv', 'video/m4v', 
      'video/3gp', 'video/quicktime', 'application/octet-stream'
    ];
    
    const allowedExts = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv', '.m4v', '.3gp'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedMimes.includes(file.mimetype) || allowedExts.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件格式'));
    }
  }
});

// 提供静态文件服务
app.use(express.static('public'));

// 文件上传接口
app.post('/upload', upload.single('video'), (req, res) => {
  console.log('收到上传请求');
  
  if (!req.file) {
    return res.status(400).json({ error: '没有上传文件' });
  }

  console.log('文件上传成功:', {
    originalname: req.file.originalname,
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype
  });
  
  res.json({ 
    message: '文件上传成功', 
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size
  });
});

// 转换进度查询接口
app.get('/convert-progress/:filename', (req, res) => {
  const filename = req.params.filename;
  const progress = conversionProgress.get(filename) || { percent: 0, status: 'waiting' };
  res.json(progress);
});

// 视频转音频接口
app.post('/convert', (req, res) => {
  const { filename } = req.body;
  
  if (!filename) {
    return res.status(400).json({ error: '缺少文件名参数' });
  }

  const inputPath = path.join('./uploads', filename);
  const outputFilename = path.parse(filename).name + '.mp3';
  const outputPath = path.join('./output', outputFilename);

  if (!fs.existsSync(inputPath)) {
    return res.status(404).json({ error: '找不到要转换的文件' });
  }

  console.log('开始转换:', filename);
  console.log('输入:', inputPath);
  console.log('输出:', outputPath);

  // 初始化进度
  conversionProgress.set(filename, { 
    percent: 0, 
    status: 'converting',
    message: '开始转换...'
  });

  let responseSent = false;
  
  const timeout = setTimeout(() => {
    if (!responseSent) {
      responseSent = true;
      conversionProgress.set(filename, { 
        percent: 0, 
        status: 'error',
        message: '转换超时'
      });
      if (!res.headersSent) {
        res.status(408).json({ error: '转换超时' });
      }
    }
  }, 10 * 60 * 1000);

  // 立即返回响应，让前端开始轮询进度
  res.json({ 
    message: '转换已开始', 
    filename: filename,
    outputFile: outputFilename,
    progressUrl: `/convert-progress/${filename}`
  });
  responseSent = true;

  ffmpeg(inputPath)
    .audioCodec('libmp3lame')
    .audioBitrate('192k')
    .format('mp3')
    .on('start', (commandLine) => {
      console.log('FFmpeg命令:', commandLine);
      conversionProgress.set(filename, { 
        percent: 0, 
        status: 'converting',
        message: '正在转换...'
      });
    })
    .on('progress', (progress) => {
      const percent = Math.round(progress.percent || 0);
      console.log('转换进度:', percent + '%');
      conversionProgress.set(filename, { 
        percent: percent, 
        status: 'converting',
        message: `转换中 ${percent}%`
      });
    })
    .on('end', () => {
      clearTimeout(timeout);
      console.log('转换完成');
      
      conversionProgress.set(filename, { 
        percent: 100, 
        status: 'completed',
        message: '转换完成',
        downloadUrl: `/download/${outputFilename}`
      });
      
      // 30秒后清理进度记录
      setTimeout(() => {
        conversionProgress.delete(filename);
      }, 30000);
      
      // 清理输入文件
      fs.remove(inputPath).catch(console.error);
    })
    .on('error', (err) => {
      clearTimeout(timeout);
      console.error('转换错误:', err);
      
      let errorMessage = '转换失败';
      if (err.message.includes('No such file')) {
        errorMessage = '找不到输入文件';
      } else if (err.message.includes('not found')) {
        errorMessage = 'FFmpeg未正确安装';
      } else {
        errorMessage = '转换失败: ' + err.message;
      }
      
      conversionProgress.set(filename, { 
        percent: 0, 
        status: 'error',
        message: errorMessage
      });
      
      // 清理文件
      fs.remove(inputPath).catch(console.error);
      fs.remove(outputPath).catch(console.error);
      
      // 30秒后清理进度记录
      setTimeout(() => {
        conversionProgress.delete(filename);
      }, 30000);
    })
    .save(outputPath);
});

// 文件下载接口
app.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join('./output', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: '文件不存在' });
  }

  console.log('开始下载:', filename);

  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
  res.setHeader('Content-Type', 'audio/mpeg');
  
  const stat = fs.statSync(filePath);
  res.setHeader('Content-Length', stat.size);

  const fileStream = fs.createReadStream(filePath);
  
  fileStream.on('error', (err) => {
    console.error('文件流错误:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: '文件读取失败' });
    }
  });

  req.on('close', () => {
    fileStream.destroy();
  });

  fileStream.on('end', () => {
    console.log('下载完成:', filename);
    setTimeout(() => {
      fs.remove(filePath).catch(console.error);
    }, 5000);
  });

  fileStream.pipe(res);
});

// 错误处理
app.use((error, req, res, next) => {
  console.error('服务器错误:', error);
  
  if (!res.headersSent) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: '文件太大，最大支持500MB' });
      }
      return res.status(400).json({ error: '文件上传错误: ' + error.message });
    }
    
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
