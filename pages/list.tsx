import { useEffect, useState } from 'react';

type LeaveRequest = {
  id: number;
  full_name: string;
  department_position: string | null;
  email: string | null;
  phone_number: string;
  leave_type: string;
  leave_reason: string;
  start_date: string;
  end_date: string;
  created_at: string;
  status: string;
};

export default function List() {
  const [list, setList] = useState<LeaveRequest[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function fetchList() {
    setLoading(true);
    setMessage('');
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (sort) params.append('sort', sort);

      const res = await fetch(`/api/leave/list?${params.toString()}`);
      const data = await res.json();
      setList(data);
    } catch (error) {
      setMessage('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchList();
  }, [search, sort]);

  // ลบรายการ
  async function handleDelete(id: number) {
    if (!confirm('คุณแน่ใจว่าจะลบคำขอลานี้?')) return;

    const res = await fetch(`/api/leave/delete?id=${id}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    alert(data.message);
    fetchList();
  }

  // เปลี่ยนสถานะ
  async function handleStatusChange(id: number, newStatus: 'อนุมัติ' | 'ไม่อนุมัติ') {
    if (!confirm(`คุณแน่ใจว่าจะเปลี่ยนสถานะเป็น "${newStatus}"?`)) return;

    const res = await fetch('/api/leave/update-status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, newStatus }),
    });
    const data = await res.json();
    alert(data.message);
    fetchList();
  }

  return (
    <div className="max-w-5xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">รายการคำขอลาหยุด</h1>

      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="ค้นหา ชื่อ หรือ วันที่ (yyyy-mm-dd)"
          className="border p-2 rounded flex-grow"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={sort}
          onChange={e => setSort(e.target.value as 'asc' | 'desc')}
        >
          <option value="desc">เรียงจากล่าสุด</option>
          <option value="asc">เรียงจากเก่าสุด</option>
        </select>
      </div>

      {loading ? (
        <p>กำลังโหลด...</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 p-2">ชื่อ - นามสกุล</th>
              <th className="border border-gray-300 p-2">ประเภทลา</th>
              <th className="border border-gray-300 p-2">วันที่ลา</th>
              <th className="border border-gray-300 p-2">สถานะ</th>
              <th className="border border-gray-300 p-2">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center p-4">ไม่พบข้อมูล</td>
              </tr>
            )}
            {list.map(item => (
              <tr key={item.id} className="text-center">
                <td className="border border-gray-300 p-2">{item.full_name}</td>
                <td className="border border-gray-300 p-2">{item.leave_type}</td>
                <td className="border border-gray-300 p-2">{item.start_date} ถึง {item.end_date}</td>
                <td className="border border-gray-300 p-2">{item.status}</td>
                <td className="border border-gray-300 p-2 space-x-2">
                  {item.status === 'รอพิจารณา' && (
                    <>
                      <button
                        className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                        onClick={() => handleStatusChange(item.id, 'อนุมัติ')}
                      >
                        อนุมัติ
                      </button>
                      <button
                        className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                        onClick={() => handleStatusChange(item.id, 'ไม่อนุมัติ')}
                      >
                        ไม่อนุมัติ
                      </button>
                      <button
                        className="bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700"
                        onClick={() => handleDelete(item.id)}
                      >
                        ลบ
                      </button>
                    </>
                  )}
                  {item.status !== 'รอพิจารณา' && <em>ไม่มีตัวเลือก</em>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {message && <p className="mt-4 text-red-600">{message}</p>}
    </div>
  );
}
