import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    FaHome,
    FaUserPlus,
    FaUserTie,
    FaClipboardList,
    FaBars,
    FaTimes,
    FaSignOutAlt,
    FaUser,
    FaBell,
    FaCog,
    FaChartLine,
    FaThLarge
} from 'react-icons/fa';
import styles from '../style/DashboardLayout.module.css';
import { useGetMeQuery } from '../Redux/api';
// import { useGetAllUsersQuery } from '../Redux/api';


const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();


    const { data } = useGetMeQuery()


    const navItems = [
        { path: '/', icon: <FaHome />, label: 'Home', sublabel: 'Dashboard Overview' },
        { path: '/add-admin', icon: <FaUserPlus />, label: 'Role Management', sublabel: 'Create new admin' },
        // { path: '/add-manager', icon: <FaUserTie />, label: 'Add Manager', sublabel: 'Add new manager' },
        // { path: '/add-listing', icon: <FaClipboardList />, label: 'Add Listing', sublabel: 'Create new listing' },
        { path: '/Permission-Management', icon: <FaClipboardList />, label: 'Permission Management', sublabel: 'Create new listing' },
        { path: '/Plan-Management', icon: <FaClipboardList />, label: 'Plan Management', sublabel: 'Create new listing' },
        { path: '/User-Management', icon: <FaClipboardList />, label: 'User Management', sublabel: 'Create new listing' },
        { path: '/Courses-Management', icon: <FaClipboardList />, label: 'Courses Management', sublabel: 'Create new Courses' },
        { path: '/Query', icon: <FaClipboardList />, label: 'Query Management', sublabel: 'View all queries' },
        // { path: '/Add-Admin-create', icon: <FaClipboardList />, label: 'User Management', sublabel: 'Create new listing' },
    ];




    const handleLogout = () => {
        // Clear token/session
        localStorage.removeItem('token');
        navigate('/login');
        window.location.reload();

    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <div className={styles.dashboard}>
            {/* Top Navbar */}
            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <button
                        className={styles.menuButton}
                        onClick={toggleMobileMenu}
                    >
                        {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                    <div className={styles.logo}>
                        <FaThLarge className={styles.logoIcon} />
                        <span className={styles.logoText}>AdminPro</span>
                    </div>
                </div>

                <div className={styles.headerRight}>
                    <button className={styles.iconButton}>
                        <FaBell />
                        <span className={styles.notificationBadge}>3</span>
                    </button>
                    <button className={styles.iconButton}>
                        <FaCog />
                    </button>
                    <div className={styles.userMenu}>
                        <div className={styles.userAvatar}>
                            <FaUser />
                        </div>
                        <div className={styles.userInfo}>
                            <span className={styles.userName}>{data?.data?.user?.name}</span>
                            <span className={styles.userRole}>{data?.data?.user?.name}</span>
                        </div>
                    </div>
                    <button
                        className={styles.logoutButton}
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                    </button>
                </div>
            </header>

            <div className={styles.mainContent}>
                {/* Sidebar for Desktop */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>


                    <nav className={styles.sidebarNav}>
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`${styles.navLink} ${location.pathname === item.path ? styles.active : ''}`}
                                onClick={closeMobileMenu}
                            >
                                <div className={styles.navIcon}>
                                    {item.icon}
                                </div>
                                <div className={styles.navContent}>
                                    <span className={styles.navLabel}>{item.label}</span>
                                    <span className={styles.navSublabel}>{item.sublabel}</span>
                                </div>
                            </Link>
                        ))}
                    </nav>

                    <div className={styles.sidebarFooter}>
                        <div className={styles.statsCard}>
                            <FaChartLine className={styles.statsIcon} />
                            <div>
                                <span className={styles.statsValue}>24.5K</span>
                                <span className={styles.statsLabel}>Visitors Today</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Mobile Sidebar Overlay */}
                {isMobileMenuOpen && (
                    <div className={styles.mobileOverlay} onClick={closeMobileMenu} />
                )}

                {/* Mobile Sidebar */}
                <aside className={`${styles.mobileSidebar} ${isMobileMenuOpen ? styles.mobileSidebarOpen : ''}`}>
                    <div className={styles.mobileSidebarHeader}>
                        <div className={styles.mobileLogo}>
                            <FaThLarge className={styles.mobileLogoIcon} />
                            <span>AdminPro</span>
                        </div>
                        <button
                            className={styles.mobileCloseButton}
                            onClick={closeMobileMenu}
                        >
                            <FaTimes />
                        </button>
                    </div>
                    <nav className={styles.mobileNav}>
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`${styles.mobileNavLink} ${location.pathname === item.path ? styles.mobileActive : ''}`}
                                onClick={closeMobileMenu}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>
                </aside>

                {/* Main Content Area */}
                <main className={`${styles.content} ${!isSidebarOpen ? styles.contentExpanded : ''}`}>

                    <div className={styles.contentInner}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;