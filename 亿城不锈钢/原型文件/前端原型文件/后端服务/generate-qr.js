const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

// 要编码的文本
const text = '测试测试测试';

// 生成二维码并保存到根目录
const outputPath = path.join(__dirname, '..', '..', '..', 'qrcode.png');

QRCode.toFile(outputPath, text, {
  width: 300,
  height: 300,
  color: {
    dark: '#000000',
    light: '#FFFFFF'
  }
}, (err) => {
  if (err) {
    console.error('生成二维码失败:', err);
    return;
  }
  console.log('✅ 二维码生成成功！');
  console.log('📍 保存位置:', outputPath);
  console.log('📄 内容:', text);
});
