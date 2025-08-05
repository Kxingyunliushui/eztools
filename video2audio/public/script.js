class VideoToAudioConverter {
    constructor() {
        this.initElements();
        this.initEventListeners();
        this.checkServerHealth();
    }

    initElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.selectBtn = document.getElementById('selectBtn');
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.resultSection = document.getElementById('resultSection');
        this.errorSection = document.getElementById('errorSection');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.retryBtn = document.getElementById('retryBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.resultFileName = document.getElementById('resultFileName');
        this.errorMessage = document.getElementById('errorMessage');
    }

    initEventListeners() {
        // 文件输入变化
        this.fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        // 选择按钮点击
        this.selectBtn.addEventListener('click', () => {
            this.fileInput.click();
        });

        // 拖放功能
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        // 上传区域点击
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });

        // 重试按钮
        this.retryBtn.addEventListener('click', () => {
            this.resetInterface();
        });

        // 重置按钮
        this.resetBtn.addEventListener('click', () => {
            this.resetInterface();
        });
    }

    async checkServerHealth() {
        try {
            const response = await fetch('/health');
            if (!response.ok) {
                throw new Error('服务器连接失败');
            }
            console.log('服务器连接正常');
        } catch (error) {
            console.error('服务器健康检查失败:', error);
            this.showError('无法连接到服务器，请确保服务器正在运行');
        }
    }

    handleFileSelect(file) {
        if (!file) {
            console.log('没有选择文件');
            return;
        }

        console.log('选择的文件:', file.name, '大小:', this.formatFileSize(file.size));

        // 验证文件类型
        if (!file.type.startsWith('video/')) {
            this.showError('请选择视频文件！支持的格式：MP4, AVI, MOV, WMV, FLV, WebM, MKV');
            return;
        }

        // 检查文件大小（100MB限制）
        const maxSize = 100 * 1024 * 1024; // 100MB
        if (file.size > maxSize) {
            this.showError(`文件太大！最大支持${this.formatFileSize(maxSize)}，您的文件为${this.formatFileSize(file.size)}`);
            return;
        }

        this.uploadFile(file);
    }

    async uploadFile(file) {
        console.log('开始上传文件:', file.name);
        this.showProgress();

        const formData = new FormData();
        formData.append('video', file);

        try {
            // 模拟进度动画
            this.animateProgress();

            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.success) {
                console.log('转换成功:', result);
                this.showSuccess(result.filename, result.downloadUrl);
            } else {
                console.error('转换失败:', result);
                this.showError(result.error || '转换失败，请重试');
            }
        } catch (error) {
            console.error('上传错误:', error);
            this.showError('网络错误，请检查网络连接后重试');
        }
    }

    animateProgress() {
        let progress = 0;
        this.progressText.textContent = '正在上传文件...';
        
        const interval = setInterval(() => {
            if (progress < 30) {
                progress += Math.random() * 10;
                this.progressText.textContent = '正在上传文件...';
            } else if (progress < 80) {
                progress += Math.random() * 5;
                this.progressText.textContent = '正在提取音频...';
            } else if (progress < 95) {
                progress += Math.random() * 2;
                this.progressText.textContent = '正在生成MP3文件...';
            }
            
            if (progress > 95) {
                progress = 95;
            }
            
            this.progressFill.style.width = `${Math.round(progress)}%`;
        }, 300);

        this.progressInterval = interval;
    }

    showProgress() {
        this.hideAllSections();
        this.progressSection.style.display = 'block';
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '准备处理...';
    }

    showSuccess(filename, downloadUrl) {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
        
        // 完成进度条
        this.progressFill.style.width = '100%';
        this.progressText.textContent = '转换完成！';
        
        setTimeout(() => {
            this.hideAllSections();
            this.resultSection.style.display = 'block';
            this.resultFileName.textContent = `文件名: ${filename}`;
            
            this.downloadBtn.onclick = () => {
                console.log('开始下载:', filename);
                window.location.href = downloadUrl;
                
                // 下载后显示重置选项
                setTimeout(() => {
                    this.resetBtn.style.display = 'inline-block';
                }, 1000);
            };
        }, 1000);
    }

    showError(message) {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
        
        console.error('显示错误:', message);
        this.hideAllSections();
        this.errorSection.style.display = 'block';
        this.errorMessage.textContent = message;
    }

    hideAllSections() {
        this.progressSection.style.display = 'none';
        this.resultSection.style.display = 'none';
        this.errorSection.style.display = 'none';
    }

    resetInterface() {
        console.log('重置界面');
        this.hideAllSections();
        this.fileInput.value = '';
        this.uploadArea.classList.remove('dragover');
        
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    console.log('页面加载完成，初始化应用...');
    new VideoToAudioConverter();
});

// 错误处理
window.addEventListener('error', (e) => {
    console.error('JavaScript错误:', e.error);
});
