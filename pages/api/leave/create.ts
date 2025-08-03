import type { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';

// เชื่อมต่อ MySQL
const pool = mysql.createPool({
  host: 'leave_requests', // ✅ ใส่เฉพาะ hostname
  user: 'root',
  password: 'GqjyjqcknvFhGqiapyDSydUhMvGxEcfG',
  database: 'railway',
  port: 3306
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end(); // Method Not Allowed
  }

  const {
    full_name, department_position, email, phone_number,
    leave_type = 'อื่นๆ', leave_reason,
    start_date, end_date
  } = req.body;

  // ตรวจสอบค่าที่จำเป็น
  if (!full_name || !phone_number || !leave_reason || !start_date || !end_date) {
    return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
  }

  const now = new Date();
  const sDate = new Date(start_date);
  const eDate = new Date(end_date);

  const diffDays = Math.floor((sDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const totalLeaveDays = Math.floor((eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // ตรวจสอบเงื่อนไขพิเศษ
  if (leave_type === 'พักร้อน') {
    if (diffDays < 3) {
      return res.status(400).json({ message: 'พักร้อนต้องลาล่วงหน้าอย่างน้อย 3 วัน' });
    }
    if (totalLeaveDays > 2) {
      return res.status(400).json({ message: 'พักร้อนลาติดต่อกันได้ไม่เกิน 2 วัน' });
    }
  }

  if (sDate <= now) {
    return res.status(400).json({ message: 'ไม่อนุญาตให้ลาย้อนหลัง' });
  }

  // บันทึกลงฐานข้อมูล
  try {
    await pool.query(`
      INSERT INTO leave_requests 
      (full_name, department_position, email, phone_number, leave_type, leave_reason, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      full_name,
      department_position,
      email,
      phone_number,
      leave_type,
      leave_reason,
      start_date,
      end_date
    ]);

    res.status(201).json({ message: 'บันทึกคำขอลาสำเร็จ' });
  } catch (err) {
    console.error('DB Error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' });
  }
}
