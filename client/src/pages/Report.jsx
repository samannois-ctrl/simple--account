import { useState, useEffect } from 'react';
import { getTransactions } from '../api';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function Report() {
    const [transactions, setTransactions] = useState([]);
    // Initialize with today's local date
    const [filterDate, setFilterDate] = useState(() => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const data = await getTransactions();
            setTransactions(data);
        } catch (error) {
            console.error(error);
        }
    };

    // Helper to ensure comparison uses Local Time
    const getLocalDateString = (dateString) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            calendar: 'buddhist'
        });
    };

    const filteredTransactions = filterDate
        ? transactions.filter(t => getLocalDateString(t.date) === filterDate)
        : transactions;

    const amounts = filteredTransactions.map(t => t.type === 'income' ? +t.amount : -t.amount);
    const incomeTotal = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0);
    const expenseTotal = (amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0) * -1);
    const balance = incomeTotal - expenseTotal;

    const data = [
        { name: 'รายรับ (Income)', value: incomeTotal, color: '#2ecc71' },
        { name: 'รายจ่าย (Expense)', value: expenseTotal, color: '#e74c3c' },
    ];

    const formatCurrency = (num) => {
        return num.toLocaleString('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).replace('฿', '').trim();
    };

    return (
        <div className="page-container">
            <header className="app-header">
                <h2>รายงานสรุป (Report)</h2>
            </header>

            <div className="filter-control" style={{ textAlign: 'center', marginBottom: '20px' }}>
                <label>เลือกดูวันที่: </label>
                <div style={{ display: 'inline-flex', gap: '10px', alignItems: 'center' }}>
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                    {filterDate && (
                        <span style={{ fontSize: '0.9rem', color: '#666' }}>({formatDate(filterDate)})</span>
                    )}
                    {filterDate && (
                        <button
                            onClick={() => setFilterDate('')}
                            style={{ padding: '5px 10px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                        >
                            ล้างค่า
                        </button>
                    )}
                </div>
            </div>

            <div className="report-summary-cards">
                <div className="card income-card">
                    <h3>{filterDate ? 'รายรับ (วันที่เลือก)' : 'รวมรายรับ'}</h3>
                    <p>฿{formatCurrency(incomeTotal)}</p>
                </div>
                <div className="card expense-card">
                    <h3>{filterDate ? 'รายจ่าย (วันที่เลือก)' : 'รวมรายจ่าย'}</h3>
                    <p>฿{formatCurrency(expenseTotal)}</p>
                </div>
                <div className="card balance-card">
                    <h3>คงเหลือสุทธิ</h3>
                    <p>฿{formatCurrency(balance)}</p>
                </div>
            </div>

            <div className="chart-container">
                <div className="chart-box">
                    <h3>สัดส่วน รายรับ-รายจ่าย</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `฿${formatCurrency(value)}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Report;
