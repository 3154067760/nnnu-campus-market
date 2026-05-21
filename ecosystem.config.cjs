/** PM2 进程配置：云服务器上执行 pm2 start ecosystem.config.cjs */
module.exports = {
  apps: [
    {
      name: 'nnnu-shop',
      script: 'server/index.mjs',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
