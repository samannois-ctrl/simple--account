import { Link, useLocation } from 'react-router-dom';
import '../index.css';

function Navbar() {
    const location = useLocation();

    return (
        <nav className="navbar">
            <div className="nav-brand">Income Expense Tracker</div>
            <div className="nav-links">
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                    ป้อนข้อมูล (Entry)
                </Link>
                <Link to="/report" className={location.pathname === '/report' ? 'active' : ''}>
                    รายงาน (Report)
                </Link>
            </div>
        </nav>
    );
}

export default Navbar;
