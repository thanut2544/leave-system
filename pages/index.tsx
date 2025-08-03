import { useState } from 'react';

export default function Home() {
  const [form, setForm] = useState({
    full_name: '',
    department_position: '',
    email: '',
    phone_number: '',
    leave_type: 'อื่นๆ',
    leave_reason: '',
    start_date: '',
    end_date: ''
  });

  const [message, setMessage] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/leave/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    setMessage(data.message);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-2xl">
        <h1 className="text-4xl font-extrabold text-center text-blue-700 mb-10">
          ระบบขออนุญาตลาหยุด
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input name="full_name" placeholder="ชื่อ - นามสกุล *" required onChange={handleChange} />
          <Input name="department_position" placeholder="สังกัด / ตำแหน่ง" onChange={handleChange} />
          <Input name="email" type="email" placeholder="อีเมล" onChange={handleChange} />
          <Input name="phone_number" placeholder="เบอร์โทรศัพท์ *" required onChange={handleChange} />

          <div>
            <label className="block mb-1 font-medium text-gray-700">ประเภทการลา</label>
            <select
              name="leave_type"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="ลาป่วย">ลาป่วย</option>
              <option value="ลากิจ">ลากิจ</option>
              <option value="พักร้อน">พักร้อน</option>
              <option value="อื่นๆ">อื่นๆ</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium text-gray-700">สาเหตุการลา *</label>
            <textarea
              name="leave_reason"
              required
              rows={4}
              placeholder="เช่น เจ็บป่วย, ธุระสำคัญ ฯลฯ"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-1 font-medium text-gray-700">วันที่เริ่มลา *</label>
              <Input name="start_date" type="date" required onChange={handleChange} />
            </div>
            <div>
              <label className="block mb-1 font-medium text-gray-700">ถึงวันที่ *</label>
              <Input name="end_date" type="date" required onChange={handleChange} />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md shadow-md transition duration-300"
          >
            ส่งคำขอ
          </button>
        </form>

        {message && (
          <div className="mt-6 text-center text-green-600 font-medium">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

// 👇 helper component สำหรับ input ลดโค้ดซ้ำ
function Input({
  name,
  type = 'text',
  placeholder,
  required,
  onChange
}: {
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <input
      type={type}
      name={name}
      required={required}
      placeholder={placeholder}
      onChange={onChange}
      className="w-full border border-gray-300 rounded-md px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
    />
  );
}
