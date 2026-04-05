const axios = require("axios");

const baseURL = process.env.AI_ENGINE_URL || "http://127.0.0.1:8000";

const client = axios.create({
  baseURL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

async function predictStudent(payload) {
  const { data } = await client.post("/predict", payload);
  return data;
}

async function trainModel(csvPath) {
  const body = csvPath ? { csv_path: csvPath } : {};
  const { data } = await client.post("/train_model", body);
  return data;
}

async function getMetrics() {
  const { data } = await client.get("/metrics");
  return data;
}

module.exports = { predictStudent, trainModel, getMetrics, baseURL };
