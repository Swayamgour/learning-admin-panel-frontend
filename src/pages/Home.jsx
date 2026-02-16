import React from 'react';
import { FaUsers, FaChartLine, FaShoppingCart, FaDollarSign } from 'react-icons/fa';
import styles from '../style/Home.module.css';
import { useGetAdminDashboardQuery, useGetInstructorDashboardQuery, useGetMeQuery, useGetStudentDashboardQuery } from '../Redux/api';


const Home = () => {
    const stats = [
        { icon: <FaUsers />, label: 'Total Users', value: '2,847', change: '+12%', color: '#667eea' },
        { icon: <FaChartLine />, label: 'Total Revenue', value: '$24,580', change: '+8%', color: '#10b981' },
        { icon: <FaShoppingCart />, label: 'Total Orders', value: '1,254', change: '+23%', color: '#f59e0b' },
        { icon: <FaDollarSign />, label: 'Avg. Order Value', value: '$89.50', change: '+5%', color: '#ef4444' },
    ];

    const recentActivities = [
        { user: 'John Doe', action: 'added new admin', time: '2 min ago' },
        { user: 'Jane Smith', action: 'updated listing', time: '15 min ago' },
        { user: 'Mike Johnson', action: 'added new manager', time: '1 hour ago' },
        { user: 'Sarah Wilson', action: 'changed settings', time: '2 hours ago' },
    ];

    const { data } = useGetMeQuery()

    const { data: admin } = useGetAdminDashboardQuery()
    const { data: inst } = useGetInstructorDashboardQuery()
    const { data: stud } = useGetStudentDashboardQuery()

    console.log(admin, inst, stud)



    return (
        <div className={styles.homeContainer}>
            <div className={styles.welcomeSection}>
                <h2 className={styles.welcomeTitle}>Welcome back, {data?.data?.user?.name}! 👋</h2>
                <p className={styles.welcomeSubtitle}>Here's what's happening with your platform today.</p>
            </div>

            <div className={styles.statsGrid}>
                {stats.map((stat, index) => (
                    <div key={index} className={styles.statCard}>
                        <div
                            className={styles.statIcon}
                            style={{ backgroundColor: `${stat.color}15` }}
                        >
                            <div style={{ color: stat.color }}>
                                {stat.icon}
                            </div>
                        </div>
                        <div className={styles.statContent}>
                            <h3 className={styles.statValue}>{stat.value}</h3>
                            <p className={styles.statLabel}>{stat.label}</p>
                        </div>
                        <div className={styles.statChange}>
                            <span style={{ color: stat.color }}>{stat.change}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.contentGrid}>
                <div className={styles.card}>
                    <h3 className={styles.cardTitle}>Recent Activities</h3>
                    <div className={styles.activitiesList}>
                        {recentActivities.map((activity, index) => (
                            <div key={index} className={styles.activityItem}>
                                <div className={styles.activityAvatar}>
                                    {activity.user.charAt(0)}
                                </div>
                                <div className={styles.activityContent}>
                                    <p className={styles.activityText}>
                                        <strong>{activity.user}</strong> {activity.action}
                                    </p>
                                    <span className={styles.activityTime}>{activity.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.card}>
                    <h3 className={styles.cardTitle}>Quick Actions</h3>
                    <div className={styles.quickActions}>
                        <button className={styles.actionButton}>
                            <span className={styles.actionIcon}>➕</span>
                            <span>Add New User</span>
                        </button>
                        <button className={styles.actionButton}>
                            <span className={styles.actionIcon}>📊</span>
                            <span>View Reports</span>
                        </button>
                        <button className={styles.actionButton}>
                            <span className={styles.actionIcon}>⚙️</span>
                            <span>Settings</span>
                        </button>
                        <button className={styles.actionButton}>
                            <span className={styles.actionIcon}>📈</span>
                            <span>Analytics</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className={styles.card}>
                <h3 className={styles.cardTitle}>Recent Users</h3>
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>John Doe</td>
                                <td>john@example.com</td>
                                <td>Admin</td>
                                <td><span className={styles.statusActive}>Active</span></td>
                                <td>
                                    <button className={styles.tableButton}>Edit</button>
                                    <button className={styles.tableButtonDelete}>Delete</button>
                                </td>
                            </tr>
                            <tr>
                                <td>Jane Smith</td>
                                <td>jane@example.com</td>
                                <td>Manager</td>
                                <td><span className={styles.statusPending}>Pending</span></td>
                                <td>
                                    <button className={styles.tableButton}>Edit</button>
                                    <button className={styles.tableButtonDelete}>Delete</button>
                                </td>
                            </tr>
                            <tr>
                                <td>Mike Johnson</td>
                                <td>mike@example.com</td>
                                <td>User</td>
                                <td><span className={styles.statusActive}>Active</span></td>
                                <td>
                                    <button className={styles.tableButton}>Edit</button>
                                    <button className={styles.tableButtonDelete}>Delete</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Home;