import type { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'leave_db'
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') return res.status(405).end();

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ message: 'ต้องระบุรหัสคำขอลา (id)' });
  }

  try {
    // ดึงสถานะก่อนลบ
    const [result] = await pool.query(`SELECT status FROM leave_requests WHERE id = ?`, [id]);
    const leave = (result as any)[0];

    if (!leave) {
      return res.status(404).json({ message: 'ไม่พบรายการคำขอลา' });
    }

    // ตรวจสอบสถานะต้องเป็น “รอพิจารณา” เท่านั้นถึงลบได้
    if (leave.status !== 'รอพิจารณา') {
      return res.status(400).json({ message: 'ไม่สามารถลบรายการที่ได้รับการพิจารณาแล้วได้' });
    }

    // ลบรายการ
    await pool.query(`DELETE FROM leave_requests WHERE id = ?`, [id]);

    res.status(200).json({ message: 'ลบคำขอลาสำเร็จ' });
  } catch (err) {
    console.error('DB Error:', err);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบข้อมูล' });
  }
}
