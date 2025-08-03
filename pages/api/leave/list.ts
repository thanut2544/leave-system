import type { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';

// ใช้ pool เดิมได้เลย (อาจย้ายไป utils/database.ts ภายหลัง)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'leave_db'
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();

  const { search = '', sort = 'desc' } = req.query;

  let sql = `SELECT * FROM leave_requests WHERE 1=1`;
  const values: any[] = [];

  // 🔍 Search by name or date (yyyy-mm-dd)
  if (search) {
    sql += ` AND (full_name LIKE ? OR start_date = ?)`;
    values.push(`%${search}%`, search);
  }

  // 🔃 Sorting by created_at
  const order = sort === 'asc' ? 'ASC' : 'DESC';
  sql += ` ORDER BY created_at ${order}`;

  try {
    const [rows] = await pool.query(sql, values);
    res.status(200).json(rows);
  } catch (error) {
    console.error('DB Error:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
}
