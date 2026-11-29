module.exports = {
  apps: [
    {
      name: "portfolio-api",
      script: "./apps/api/dist/server.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 5000
      }
    },
    {
      name: "portfolio-web",
      script: "npm",
      args: "start --prefix apps/web",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
