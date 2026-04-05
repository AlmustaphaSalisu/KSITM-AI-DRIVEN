const fs = require("fs");
const csv = require("csv-parser");
const { pool } = require("../config/db");

function parseRow(row) {
  const keys = Object.keys(row).reduce((acc, k) => {
    acc[k.toLowerCase().trim()] = row[k];
    return acc;
  }, {});
  const type = (keys.type || keys.record_type || "").toLowerCase();
  return { keys, type };
}

async function parseAndInsertCsv(filePath) {
  const rows = await new Promise((resolve, reject) => {
    const out = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => out.push(row))
      .on("end", () => resolve(out))
      .on("error", reject);
  });

  let inserted = { students: 0, attendance: 0, ca: 0, exams: 0 };
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const row of rows) {
      const { keys, type } = parseRow(row);
      if (type === "student" || (keys.matric_no && keys.fullname && keys.program)) {
        await client.query(
          `INSERT INTO students (fullname, matric_no, gender, program, department)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (matric_no) DO UPDATE SET
             fullname = EXCLUDED.fullname,
             program = EXCLUDED.program,
             department = EXCLUDED.department`,
          [
            keys.fullname,
            keys.matric_no,
            keys.gender || null,
            keys.program,
            keys.department || null,
          ]
        );
        inserted.students += 1;
      } else if (type === "attendance") {
        const sid = parseInt(keys.student_id, 10);
        if (sid && keys.date) {
          await client.query(
            `INSERT INTO attendance (student_id, date, status)
             VALUES ($1, $2, $3)
             ON CONFLICT (student_id, date) DO UPDATE SET status = EXCLUDED.status`,
            [sid, keys.date, keys.status || "present"]
          );
          inserted.attendance += 1;
        }
      } else if (type === "ca") {
        const sid = parseInt(keys.student_id, 10);
        if (sid && keys.course && keys.score != null) {
          await client.query(
            `INSERT INTO ca_scores (student_id, course, score) VALUES ($1, $2, $3)`,
            [sid, keys.course, parseFloat(keys.score)]
          );
          inserted.ca += 1;
        }
      } else if (type === "exam") {
        const sid = parseInt(keys.student_id, 10);
        if (sid && keys.course && keys.score != null) {
          await client.query(
            `INSERT INTO exam_results (student_id, course, score, grade)
             VALUES ($1, $2, $3, $4)`,
            [sid, keys.course, parseFloat(keys.score), keys.grade || null]
          );
          inserted.exams += 1;
        }
      }
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  return { rowCount: rows.length, inserted };
}

module.exports = { parseAndInsertCsv };
