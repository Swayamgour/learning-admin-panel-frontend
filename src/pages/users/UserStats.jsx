import React from 'react';
import {
    FaUsers,
    FaUserCheck,
    FaUserClock,
    FaUserTimes,
    FaUserTie,
    FaUserGraduate,
    FaChartPie,
    FaChartLine
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount } from 'react-icons/md';
import styles from '../style/UserManagement.module.css';

const UserStats = ({ stats }) => {
    const roleStats = stats.byRole || [];
    
    const getRoleIcon = (role) => {
        switch (role) {
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            case 'instructor': return <FaUserGraduate />;
            case 'user': return <FaUsers />;
            default: return <FaUserTie />;
        }
    };

    return (
        <div className={styles.statsDetailed}>
            <div className={styles.statsRow}>
                <div className={styles.statBox}>
                    <div className={styles.statBoxIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <FaUsers />
                    </div>
                    <div className={styles.statBoxInfo}>
                        <span>Total Users</span>
                        <h3>{stats.totalUsers || 0}</h3>
                    </div>
                </div>

                <div className={styles.statBox}>
                    <div className={styles.statBoxIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                        <FaUserCheck />
                    </div>
                    <div className={styles.statBoxInfo}>
                        <span>Active Users</span>
                        <h3>{stats.activeUsers || 0}</h3>
                    </div>
                </div>

                <div className={styles.statBox}>
                    <div className={styles.statBoxIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                        <FaUserClock />
                    </div>
                    <div className={styles.statBoxInfo}>
                        <span>New This Month</span>
                        <h3>{stats.newThisMonth || 0}</h3>
                    </div>
                </div>

                <div className={styles.statBox}>
                    <div className={styles.statBoxIcon} style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}>
                        <FaUserTimes />
                    </div>
                    <div className={styles.statBoxInfo}>
                        <span>Inactive Users</span>
                        <h3>{stats.inactiveUsers || 0}</h3>
                    </div>
                </div>
            </div>

            <div className={styles.roleStatsSection}>
                <h4>
                    <FaChartPie />
                    Users by Role
                </h4>
                <div className={styles.roleStatsGrid}>
                    {roleStats.map(role => (
                        <div key={role._id} className={styles.roleStatItem}>
                            <div className={styles.roleStatIcon}>
                                {getRoleIcon(role._id)}
                            </div>
                            <div className={styles.roleStatInfo}>
                                <span className={styles.roleName}>
                                    {role._id.charAt(0).toUpperCase() + role._id.slice(1)}s
                                </span>
                                <span className={styles.roleCount}>{role.count}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UserStats;