/**
 * Data access lives primarily in controllers using `config/db` pool.
 * Extend this module with dedicated model classes as the app grows.
 */
const { pool } = require("../config/db");

module.exports = { pool };
