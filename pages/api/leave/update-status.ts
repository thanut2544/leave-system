import type { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'leave_db'
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') return res.status(405).end();

  const { id, newStatus } = req.body;

  if (!id || !newStatus) {
    return res.status(400).json({ message: 'กรุณาระบุ id และสถานะใหม่ (newStatus)' });
  }

  // ตรวจสอบว่าค่าสถานะที่ส่งมาถูกต้องหรือไม่
  const validStatuses = ['อนุมัติ', 'ไม่อนุมัติ'];
  if (!validStatuses.includes(newStatus)) {
    return res.status(400).json({ message: 'สถานะที่ระบุไม่ถูกต้อง' });
  }

  try {
    // ตรวจสอบก่อนว่าอยู่ในสถานะ "รอพิจารณา" หรือไม่
    const [result] = await pool.query(`SELECT status FROM leave_requests WHERE id = ?`, [id]);
    const leave = (result as any)[0];

    if (!leave) {
      return res.status(404).json({ message: 'ไม่พบรายการคำขอลา' });
    }

    if (leave.status !== 'รอพิจารณา') {
      return res.status(400).json({ message: 'สามารถเปลี่ยนสถานะได้เฉพาะรายการที่ยังรอพิจารณา' });
    }

    // อัปเดตสถานะ
    await pool.query(`UPDATE leave_requests SET status = ? WHERE id = ?`, [newStatus, id]);

    res.status(200).json({ message: `อัปเดตสถานะเป็น "${newStatus}" สำเร็จ` });
  } catch (err) {
    console.error('DB Error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตสถานะ' });
  }
}
