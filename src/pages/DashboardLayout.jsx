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
import { useGetAllUsersQuery } from '../Redux/api';

const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    // const navItems = [
    //     { path: '/home', icon: <FaHome />, label: 'Home', sublabel: 'Dashboard Overview' },
    //     { path: '/add-admin', icon: <FaUserPlus />, label: 'Add Admin', sublabel: 'Create new admin' },
    //     { path: '/add-manager', icon: <FaUserTie />, label: 'Add Manager', sublabel: 'Add new manager' },
    //     { path: '/add-listing', icon: <FaClipboardList />, label: 'Add Listing', sublabel: 'Create new listing' },
    // ];

    const navItems = [
        { path: '/Dashboard', icon: <FaHome />, label: 'Home', sublabel: 'Dashboard Overview' },
        { path: '/dashboard/add-admin', icon: <FaUserPlus />, label: 'Add Admin', sublabel: 'Create new admin' },
        // { path: '/dashboard/add-manager', icon: <FaUserTie />, label: 'Add Manager', sublabel: 'Add new manager' },
        { path: '/dashboard/add-listing', icon: <FaClipboardList />, label: 'Add Listing', sublabel: 'Create new listing' },
    ];


    const { data } = useGetAllUsersQuery()


    console.log(data)

    console.log(data)


    const handleLogout = () => {
        // Clear token/session
        localStorage.removeItem('token');
        navigate('/');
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
                            <span className={styles.userName}>John Doe</span>
                            <span className={styles.userRole}>Super Admin</span>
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
                    {/* <div className={styles.contentHeader}>
                        <h1 className={styles.pageTitle}>
                            {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
                        </h1>
                        <button
                            className={styles.desktopMenuButton}
                            onClick={toggleSidebar}
                        >
                            {isSidebarOpen ? <FaTimes /> : <FaBars />}
                        </button>
                    </div> */}
                    <div className={styles.contentInner}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;