import { useState, useEffect } from 'react';
import { getTransactions, addTransaction, deleteTransaction } from '../api';

function Entry() {
    const [transactions, setTransactions] = useState([]);

    // Income Form State
    const [incomeText, setIncomeText] = useState('');
    const [incomeAmount, setIncomeAmount] = useState('');
    const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0]);

    // Expense Form State
    const [expenseText, setExpenseText] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);

    // History Filter State
    const [filterDate, setFilterDate] = useState('');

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

    const handleAddIncome = async (e) => {
        e.preventDefault();
        if (!incomeText || !incomeAmount) {
            alert('กรุณากรอกชื่อรายการและจำนวนเงินให้ครบถ้วน');
            return;
        }
        try {
            await addTransaction({
                type: 'income',
                amount: +incomeAmount.replace(/,/g, ''),
                category: 'General',
                description: incomeText,
                date: incomeDate
            });
            fetchTransactions();
            setIncomeText('');
            setIncomeAmount('');
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (!expenseText || !expenseAmount) {
            alert('กรุณากรอกชื่อรายการและจำนวนเงินให้ครบถ้วน');
            return;
        }
        try {
            await addTransaction({
                type: 'expense',
                amount: +expenseAmount.replace(/,/g, ''),
                category: 'General',
                description: expenseText,
                date: expenseDate
            });
            fetchTransactions();
            setExpenseText('');
            setExpenseAmount('');
        } catch (error) {
            console.error(error);
        }
    };

    const removeTransaction = async (id) => {
        try {
            await deleteTransaction(id);
            fetchTransactions();
        } catch (error) {
            console.error(error);
        }
    };

    const amounts = transactions.map(t => t.type === 'income' ? +t.amount : -t.amount);
    const total = amounts.reduce((acc, item) => acc + item, 0);
    const incomeTotal = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0);
    const expenseTotal = (amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0) * -1);

    const formatCurrency = (num) => {
        return num.toLocaleString('th-TH', {
            style: 'currency',
            currency: 'THB',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).replace('฿', '').trim(); // Remove symbol if we want to place it manually or keep it clean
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

    // Helper to ensure comparison uses Local Time (matching what user sees)
    const getLocalDateString = (dateString) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleAmountChange = (value, setter) => {
        // Basic validation: allow numbers and one dot
        // Remove existing commas for processing
        let cleanValue = value.replace(/,/g, '');

        // Check if it's a valid number format (though still string)
        if (isNaN(cleanValue) && cleanValue !== '.') return;

        // Formatting logic
        // Split integer and decimal
        const parts = cleanValue.split('.');
        // Add commas to integer part
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        // Rejoin
        setter(parts.slice(0, 2).join('.'));
    };

    const filteredTransactions = filterDate
        ? transactions.filter(t => getLocalDateString(t.date) === filterDate)
        : transactions;

    return (
        <div className="page-container">
            <header className="app-header">
                <h2>โปรแกรมบันทึกรายรับ-รายจ่าย</h2>
                <div className="balance-display">ยอดคงเหลือสุทธิ: ฿{formatCurrency(total)}</div>
            </header>

            <div className="grid-container">
                {/* Column 1: Income */}
                <div className="column income-column">
                    <h3>รายรับ (Income)</h3>
                    <div className="total-display plus">฿{formatCurrency(incomeTotal)}</div>

                    <form onSubmit={handleAddIncome} className="add-form">
                        <div className="form-control">
                            <label>รายการ</label>
                            <input type="text" value={incomeText} onChange={(e) => setIncomeText(e.target.value)} placeholder="ระบุรายการ..." />
                        </div>
                        <div className="form-control">
                            <label>จำนวนเงิน</label>
                            <input
                                type="text"
                                value={incomeAmount}
                                onChange={(e) => handleAmountChange(e.target.value, setIncomeAmount)}
                                placeholder="0.00"
                            />
                        </div>
                        <div className="form-control">
                            <label>วันที่ <small style={{ color: '#666', fontWeight: 'normal' }}>({formatDate(incomeDate)})</small></label>
                            <input type="date" value={incomeDate} onChange={(e) => setIncomeDate(e.target.value)} />
                        </div>
                        <button className="btn btn-income">เพิ่มรายรับ</button>
                    </form>
                </div>

                {/* Column 2: Expense */}
                <div className="column expense-column">
                    <h3>รายจ่าย (Expense)</h3>
                    <div className="total-display minus">฿{formatCurrency(expenseTotal)}</div>

                    <form onSubmit={handleAddExpense} className="add-form">
                        <div className="form-control">
                            <label>รายการ</label>
                            <input type="text" value={expenseText} onChange={(e) => setExpenseText(e.target.value)} placeholder="ระบุรายการ..." />
                        </div>
                        <div className="form-control">
                            <label>จำนวนเงิน</label>
                            <input
                                type="text"
                                value={expenseAmount}
                                onChange={(e) => handleAmountChange(e.target.value, setExpenseAmount)}
                                placeholder="0.00"
                            />
                        </div>
                        <div className="form-control">
                            <label>วันที่ <small style={{ color: '#666', fontWeight: 'normal' }}>({formatDate(expenseDate)})</small></label>
                            <input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
                        </div>
                        <button className="btn btn-expense">เพิ่มรายจ่าย</button>
                    </form>
                </div>

                {/* Column 3: History */}
                <div className="column history-column">
                    <h3>ประวัติ (History)</h3>
                    <div className="filter-control">
                        <label>เลือกดูวันที่:</label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
                                    style={{ padding: '5px 10px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', marginLeft: 'auto' }}
                                >
                                    ล้างค่า
                                </button>
                            )}
                        </div>
                    </div>
                    <ul className="list">
                        {filteredTransactions.map(t => (
                            <li key={t.id} className={t.type === 'income' ? 'plus' : 'minus'}>
                                <div className="txn-info">
                                    <strong>{t.description}</strong>
                                    <small>{formatDate(t.date)}</small>
                                </div>
                                <div className="txn-amount">
                                    <span>{t.type === 'income' ? '+' : '-'}฿{formatCurrency(Math.abs(t.amount))}</span>
                                    <button onClick={() => removeTransaction(t.id)} className="delete-btn-visible">ลบ</button>
                                </div>
                            </li>
                        ))}
                        {filteredTransactions.length === 0 && <p className="no-data">ไม่พบรายการ</p>}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default Entry;
