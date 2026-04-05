/**
 * PM2 process file — run from repo root: pm2 start ecosystem.config.js
 */
const path = require("path");

module.exports = {
  apps: [
    {
      name: "ksitm-api",
      cwd: path.join(__dirname, "backend"),
      script: "server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
