/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出（可选，如果需要纯静态站点）
  // output: 'export',
  
  // 图片配置
  images: {
    domains: ['open.feishu.cn'],
    unoptimized: true,
  },
};

module.exports = nextConfig;