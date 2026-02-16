import React, { useState, useEffect } from 'react';
import {
    FaUserTie,
    FaUserPlus,
    FaSearch,
    FaFilter,
    FaTimes,
    FaEdit,
    FaTrash,
    FaEye,
    FaToggleOn,
    FaToggleOff,
    FaShieldAlt,
    FaKey,
    FaBan,
    FaCheck,
    FaPlus,
    FaSync,
    FaChevronDown,
    FaChevronUp,
    FaSortAmountDown,
    FaSortAmountUp,
    FaTh,
    FaList,
    FaExclamationTriangle,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt,
    FaUserCog,
    FaDownload,
    FaUpload
} from 'react-icons/fa';
import { MdAdminPanelSettings, MdSupervisorAccount, MdVerified, MdPending } from 'react-icons/md';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { BsGridFill, BsListUl } from 'react-icons/bs';
import { TbRefresh } from 'react-icons/tb';
import { toast } from 'react-hot-toast';
import styles from '../../style/AdminManagerManagement.module.css';

import {
    useCreateAdminManagerMutation,
    useGetAllAdminsManagersQuery,
    useGetUserPermissionsQuery,
    useAssignUserPermissionsMutation,
    useCheckUserPermissionQuery,
    useToggleUserStatusMutation,
    useDeleteUserMutation
} from '../../Redux/api';
import CreateAdminManager from './CreateAdminManager';
import AdminManagerDetails from './AdminManagerDetails';
import AdminManagerPermissions from './AdminManagerPermissions';
import AdminManagerDeleteModel from './AdminManagerDeleteModal';
import AdminManagerCard from './AdminManagerCard';

const AdminManagerManagement = () => {
    // ============ STATE MANAGEMENT ============
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'admin', 'manager'
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
    const [selectedUser, setSelectedUser] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showPermissionsModal, setShowPermissionsModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [showFilters, setShowFilters] = useState(false);

    // ============ FILTERS ============
    const [filters, setFilters] = useState({
        role: '',
        status: '',
        sort: '-createdAt'
    });

    // ============ API HOOKS ============
    const {
        data: usersData,
        isLoading,
        isError,
        error,
        refetch
    } = useGetAllAdminsManagersQuery();

    const [createAdminManager, { isLoading: isCreating }] = useCreateAdminManagerMutation();
    const [assignPermissions, { isLoading: isAssigning }] = useAssignUserPermissionsMutation();

    // ============ CHECK PERMISSIONS ============
    const { data: canCreateData } = useCheckUserPermissionQuery('create_admin_manager');
    const canCreate = canCreateData?.data?.hasPermission || false;

    // ============ DATA PROCESSING ============
    const users = usersData?.data?.users || [];

    console.log(users)

    // Filter users based on active tab and search
    const getFilteredUsers = () => {
        // let filtered = users;
        let filtered = [...users];


        // Filter by role tab
        if (activeTab === 'admin') {
            filtered = filtered?.filter(user => user.role?.key === 'admin');
        } else if (activeTab === 'manager') {
            filtered = filtered?.filter(user => user.role?.key === 'manager');
        }

        // Filter by role filter
        if (filters.role) {
            filtered = filtered?.filter(user => user.role?.key === filters.role);
        }

        // Filter by status
        if (filters.status === 'active') {
            filtered = filtered?.filter(user => user.isActive === true);
        } else if (filters.status === 'inactive') {
            filtered = filtered?.filter(user => user.isActive === false);
        }

        // Search
        if (searchTerm) {
            filtered = filtered?.filter(user =>
                user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.role?.name?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Sort
        if (filters.sort === 'name') {
            filtered?.sort((a, b) => a.name?.localeCompare(b.name));
        } else if (filters.sort === '-name') {
            filtered?.sort((a, b) => b.name?.localeCompare(a.name));
        } else if (filters.sort === 'createdAt') {
            filtered?.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (filters.sort === '-createdAt') {
            filtered?.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return filtered;
    };

    const filteredUsers = getFilteredUsers();

    // ============ STATISTICS ============
    const stats = {
        total: users.length,
        admins: users.filter(u => u.role?.key === 'admin').length,
        managers: users.filter(u => u.role?.key === 'manager').length,
        active: users.filter(u => u.isActive !== false).length,
        inactive: users.filter(u => u.isActive === false).length,
        newThisMonth: users.filter(u => {
            const date = new Date(u.createdAt);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        }).length
    };

    // ============ HANDLE CREATE ADMIN/MANAGER ============
    const handleCreateAdminManager = async (userData) => {
        try {
            const response = await createAdminManager(userData).unwrap();
            toast.success(`${userData.roleKey.toUpperCase()} created successfully!`);
            setShowCreateModal(false);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to create user');
        }
    };

    // ============ HANDLE ASSIGN PERMISSIONS ============
    const handleAssignPermissions = async (userId, customPermissions, deniedPermissions) => {
        try {
            await assignPermissions({
                id: userId,
                customPermissions,
                deniedPermissions
            }).unwrap();
            toast.success('Permissions updated successfully!');
            setShowPermissionsModal(false);
            setSelectedUser(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update permissions');
        }
    };

    // ============ HANDLE DELETE ============
    const handleDeleteClick = (user) => {
        setSelectedUser(user);
        setShowDeleteModal(true);
        setActiveDropdown(null);
    };

    const [deleteUser] = useDeleteUserMutation()

    const handleDeleteUser = async () => {
        try {
            // Delete user API call here
            toast.success(`${selectedUser.name} has been deleted successfully!`);
            setShowDeleteModal(false);
            setSelectedUser(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete user');
        }
    };


    // const 

    const [updateStatus] = useToggleUserStatusMutation()

    // ============ HANDLE TOGGLE STATUS ============
    const handleToggleStatus = async (user) => {
        try {
            await updateStatus(user?._id).unwrap(); // ✅ await + unwrap

            toast.success(
                `${user.name} ${user.isActive ? 'deactivated' : 'activated'} successfully!`
            );

            refetch();
        } catch (error) {
            console.error(error);
            toast.error('Failed to toggle status');
        }
    };


    const handleDelete = () => {

    }

    // ============ GET ROLE ICON ============
    const getRoleIcon = (role) => {
        switch (role?.key) {
            case 'admin': return <MdAdminPanelSettings />;
            case 'manager': return <MdSupervisorAccount />;
            default: return <FaUserTie />;
        }
    };

    // ============ GET ROLE COLOR ============
    const getRoleColor = (role) => {
        switch (role?.key) {
            case 'admin': return '#10b981';
            case 'manager': return '#f59e0b';
            default: return '#64748b';
        }
    };

    const getRoleGradient = (role) => {
        switch (role?.key) {
            case 'admin': return 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
            case 'manager': return 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)';
            default: return 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)';
        }
    };

    const getRoleBadgeClass = (role) => {
        switch (role?.key) {
            case 'admin': return styles.adminBadge;
            case 'manager': return styles.managerBadge;
            default: return styles.defaultBadge;
        }
    };

    // ============ GET INITIALS ============
    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AM';
    };

    // ============ FORMAT DATE ============
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // ============ FORMAT PHONE ============
    const formatPhone = (phone) => {
        if (!phone) return 'N/A';
        return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    };

    // ============ CLEAR FILTERS ============
    const clearFilters = () => {
        setSearchTerm('');
        setFilters({
            role: '',
            status: '',
            sort: '-createdAt'
        });
        setActiveTab('all');
    };

    // ============ RENDER STATS CARDS ============
    const renderStatsCards = () => (
        <div className={styles.statsGrid}>
            <div
                className={`${styles.statCard} ${activeTab === 'all' ? styles.activeStatCard : ''}`}
                onClick={() => setActiveTab('all')}
            >
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <FaUserTie />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Total Admins & Managers</span>
                    <span className={styles.statValue}>{stats.total}</span>
                </div>
            </div>

            <div
                className={`${styles.statCard} ${activeTab === 'admin' ? styles.activeStatCard : ''}`}
                onClick={() => setActiveTab('admin')}
            >
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                    <MdAdminPanelSettings />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Administrators</span>
                    <span className={styles.statValue}>{stats.admins}</span>
                </div>
            </div>

            <div
                className={`${styles.statCard} ${activeTab === 'manager' ? styles.activeStatCard : ''}`}
                onClick={() => setActiveTab('manager')}
            >
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                    <MdSupervisorAccount />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Managers</span>
                    <span className={styles.statValue}>{stats.managers}</span>
                </div>
            </div>

            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)' }}>
                    <FaShieldAlt />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Active Accounts</span>
                    <span className={styles.statValue}>{stats.active}</span>
                </div>
            </div>
        </div>
    );

    // ============ RENDER FILTER BAR ============
    const renderFilterBar = () => (
        <div className={styles.filterBar}>
            <div className={styles.searchSection}>
                <div className={styles.searchBox}>
                    <FaSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search admins & managers by name, email, phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.searchInput}
                    />
                    {searchTerm && (
                        <button
                            className={styles.clearSearch}
                            onClick={() => setSearchTerm('')}
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>
            </div>

            <div className={styles.actionsSection}>
                <button
                    className={`${styles.filterBtn} ${showFilters ? styles.active : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <FaFilter /> Filters
                    {(filters.role || filters.status) && (
                        <span className={styles.filterBadge}>•</span>
                    )}
                </button>

                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.viewBtn} ${viewMode === 'table' ? styles.active : ''}`}
                        onClick={() => setViewMode('table')}
                    >
                        <BsListUl />
                    </button>
                    <button
                        className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.active : ''}`}
                        onClick={() => setViewMode('grid')}
                    >
                        <BsGridFill />
                    </button>
                </div>

                {/* <button className={styles.refreshBtn} onClick={refetch}>
                    <TbRefresh />
                </button> */}

                {canCreate && (
                    <button
                        className={styles.createBtn}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <FaUserPlus /> Create Admin/Manager
                    </button>
                )}
            </div>

            {showFilters && (
                <div className={styles.advancedFilters}>
                    <div className={styles.filterRow}>
                        <div className={styles.filterGroup}>
                            <label>Role</label>
                            <select
                                name="role"
                                value={filters.role}
                                onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
                            >
                                <option value="">All Roles</option>
                                <option value="admin">Admin</option>
                                <option value="manager">Manager</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Status</label>
                            <select
                                name="status"
                                value={filters.status}
                                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Sort By</label>
                            <select
                                name="sort"
                                value={filters.sort}
                                onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value }))}
                            >
                                <option value="-createdAt">Newest First</option>
                                <option value="createdAt">Oldest First</option>
                                <option value="name">Name A-Z</option>
                                <option value="-name">Name Z-A</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.filterActions}>
                        <button className={styles.clearFiltersBtn} onClick={clearFilters}>
                            Clear All Filters
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    // ============ RENDER TABLE VIEW ============
    const renderTableView = () => (
        <div className={styles.tableContainer}>
            <table className={styles.usersTable}>
                <thead>
                    <tr>
                        <th onClick={() => setFilters(prev => ({ ...prev, sort: prev.sort === 'name' ? '-name' : 'name' }))}>
                            Name
                            {filters.sort === 'name' && <FaSortAmountDown />}
                            {filters.sort === '-name' && <FaSortAmountUp />}
                        </th>
                        <th>Role</th>
                        {/* <th>Email</th> */}
                        <th>Phone</th>
                        <th>Permissions</th>
                        {/* <th>Created By</th> */}
                        <th onClick={() => setFilters(prev => ({ ...prev, sort: prev.sort === '-createdAt' ? 'createdAt' : '-createdAt' }))}>
                            Joined
                            {filters.sort === 'createdAt' && <FaSortAmountDown />}
                            {filters.sort === '-createdAt' && <FaSortAmountUp />}
                        </th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredUsers.map(user => (
                        <tr key={user._id} className={!user.isActive ? styles.inactiveRow : ''}>
                            <td>
                                <div className={styles.userInfo}>

                                    <strong>{user.name}</strong>
                                </div>
                            </td>
                            <td>
                                <span className={styles.roleBadge}>
                                    {/* {console.log(user.role?.key)} */}
                                    {user?.role?.key}

                                </span>
                            </td>
                            {/* <td>
                                <div className={styles.userEmail}>
                                    <FaEnvelope />
                                    <span>{user.email}</span>
                                </div>
                            </td> */}
                            <td>
                                <div className={styles.userPhone}>
                                    <FaPhone />
                                    <span>{formatPhone(user.phone)}</span>
                                </div>
                            </td>
                            <td>
                                <div className={styles.permissionsInfo}>
                                    <FaKey />
                                    <span>{user.customPermissions?.length || 0} Custom</span>
                                    {user.deniedPermissions?.length > 0 && (
                                        <span className={styles.deniedCount}>
                                            <FaBan />
                                            {user.deniedPermissions.length} Denied
                                        </span>
                                    )}
                                </div>
                            </td>
                            {/* <td>
                                <div className={styles.createdBy}>
                                    <FaUserCog />
                                    <span>{user.createdBy?.name || 'Super Admin'}</span>
                                </div>
                            </td> */}
                            <td>
                                <div className={styles.userDate}>
                                    <FaCalendarAlt />
                                    <span>{formatDate(user.createdAt)}</span>
                                </div>
                            </td>
                            <td>
                                <span
                                    className={styles.statusBadge}
                                    style={{
                                        backgroundColor: user.isActive ? '#e0f2e1' : '#fee2e2',
                                        color: user.isActive ? '#10b981' : '#ef4444'
                                    }}
                                >
                                    {user.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </td>
                            <td>
                                <div className={styles.actionButtons}>
                                    <button
                                        className={styles.viewBtn}
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowDetailsModal(true);
                                        }}
                                        title="View Details"
                                    >
                                        <FaEye />
                                    </button>
                                    <button
                                        className={styles.permissionBtn}
                                        onClick={() => {
                                            setSelectedUser(user);
                                            setShowPermissionsModal(true);
                                        }}
                                        title="Manage Permissions"
                                    >
                                        <FaKey />
                                    </button>
                                    <button
                                        className={styles.statusBtn}
                                        onClick={() => handleToggleStatus(user)}
                                        title={user.isActive ? 'Deactivate' : 'Activate'}
                                    >
                                        {user.isActive ? <FaBan /> : <FaCheck />}
                                    </button>
                                    <button
                                        className={styles.deleteBtn}
                                        onClick={() => handleDeleteClick(user)}
                                        title="Delete User"
                                    >
                                        <FaTrash />
                                    </button>

                                    <div className={styles.tableMenu}>
                                        <button
                                            className={styles.menuBtn}
                                            onClick={() => setActiveDropdown(activeDropdown === user._id ? null : user._id)}
                                        >
                                            <HiOutlineDotsVertical />
                                        </button>
                                        {activeDropdown === user._id && (
                                            <div className={styles.dropdownMenu}>
                                                <button onClick={() => {
                                                    setSelectedUser(user);
                                                    setShowDetailsModal(true);
                                                    setActiveDropdown(null);
                                                }}>
                                                    <FaEye /> View Details
                                                </button>
                                                <button onClick={() => {
                                                    setSelectedUser(user);
                                                    setShowPermissionsModal(true);
                                                    setActiveDropdown(null);
                                                }}>
                                                    <FaKey /> Edit Permissions
                                                </button>
                                                <button onClick={() => handleToggleStatus(user)}>
                                                    {user.isActive ? <FaBan /> : <FaCheck />}
                                                    {user.isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    className={styles.deleteOption}
                                                    onClick={() => {
                                                        setSelectedUser(user);
                                                        setShowDeleteModal(true);
                                                        setActiveDropdown(null);
                                                    }}
                                                >
                                                    <FaTrash /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    // ============ RENDER GRID VIEW ============
    const renderGridView = () => (
        <div className={styles.userGrid}>
            {filteredUsers.map(user => (
                <AdminManagerCard
                    key={user._id}
                    user={user}
                    onView={(user) => {
                        setSelectedUser(user);
                        setShowDetailsModal(true);
                    }}
                    onPermissions={(user) => {
                        setSelectedUser(user);
                        setShowPermissionsModal(true);
                    }}
                    onToggleStatus={(user) => handleToggleStatus(user)}
                    onDelete={(user) => handleDelete(user)}
                />
            ))}
        </div>
    );


    // ============ RENDER EMPTY STATE ============
    const renderEmptyState = () => (
        <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
                <FaUserTie />
            </div>
            <h3>No admins or managers found</h3>
            <p>Get started by creating your first administrator or manager.</p>
            {canCreate && (
                <button
                    className={styles.createFirstBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    <FaUserPlus /> Create Admin/Manager
                </button>
            )}
        </div>
    );

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaShieldAlt />
                    </div>
                    <div>
                        <h1>Admin & Manager Management</h1>
                        <p>View and manage all administrator and manager accounts</p>
                    </div>
                </div>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <h3>Loading Admins & Managers...</h3>
                    <p>Please wait while we fetch the data</p>
                </div>
            </div>
        );
    }

    // ============ ERROR STATE ============
    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaShieldAlt />
                    </div>
                    <div>
                        <h1>Admin & Manager Management</h1>
                        <p>View and manage all administrator and manager accounts</p>
                    </div>
                </div>
                <div className={styles.errorContainer}>
                    <FaExclamationTriangle size={64} color="#ef4444" />
                    <h3>Failed to Load Data</h3>
                    <p>{error?.data?.message || 'Something went wrong'}</p>
                    {/* <button onClick={refetch} className={styles.retryBtn}>
                        <TbRefresh /> Try Again
                    </button> */}
                </div>
            </div>
        );
    }

    // ============ MAIN RENDER ============
    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerIcon}>
                        <FaShieldAlt />
                    </div>
                    <div>
                        <h1>Admin & Manager Management</h1>
                        <p>View and manage all administrator and manager accounts</p>
                    </div>
                </div>
                {/* <div className={styles.statsMini}> */}
                <button
                    className={styles.createFirstBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    <FaUserPlus /> Create Admin/Manager
                </button>
                {/* </div>2 */}
            </div>

            {/* Stats Cards */}
            {renderStatsCards()}

            {/* Filter Bar */}
            {renderFilterBar()}

            {/* Users List */}
            {filteredUsers.length === 0 ? (
                renderEmptyState()
            ) : (
                <>
                    {viewMode === 'table' ? renderTableView() : renderGridView()}

                    {/* Summary Card */}
                    <div className={styles.summaryCard}>
                        <h3>
                            <FaShieldAlt />
                            Account Summary
                        </h3>
                        <div className={styles.summaryStats}>
                            <div className={styles.summaryItem}>
                                <span>Total Accounts:</span>
                                <strong>{stats.total}</strong>
                            </div>
                            <div className={styles.summaryItem}>
                                <span>Administrators:</span>
                                <strong style={{ color: '#10b981' }}>{stats.admins}</strong>
                            </div>
                            <div className={styles.summaryItem}>
                                <span>Managers:</span>
                                <strong style={{ color: '#f59e0b' }}>{stats.managers}</strong>
                            </div>
                            <div className={styles.summaryItem}>
                                <span>Active Accounts:</span>
                                <strong style={{ color: '#8b5cf6' }}>{stats.active}</strong>
                            </div>
                            <div className={styles.summaryItem}>
                                <span>New This Month:</span>
                                <strong style={{ color: '#3b82f6' }}>{stats.newThisMonth}</strong>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Create Admin/Manager Modal */}
            {showCreateModal && (
                <CreateAdminManager
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={handleCreateAdminManager}
                    isLoading={isCreating}
                />
            )}

            {/* User Details Modal */}
            {showDetailsModal && selectedUser && (
                <AdminManagerDetails
                    user={selectedUser}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedUser(null);
                    }}
                    onEditPermissions={() => {
                        setShowDetailsModal(false);
                        setShowPermissionsModal(true);
                    }}
                    onToggleStatus={() => {
                        handleToggleStatus(selectedUser);
                        setShowDetailsModal(false);
                    }}
                    onDelete={() => {
                        setShowDetailsModal(false);
                        setShowDeleteModal(true);
                    }}
                />
            )}

            {/* Permissions Modal */}
            {showPermissionsModal && selectedUser && (
                <AdminManagerPermissions
                    user={selectedUser}
                    onClose={() => {
                        setShowPermissionsModal(false);
                        setSelectedUser(null);
                    }}
                    onAssign={handleAssignPermissions}
                    isLoading={isAssigning}
                />
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedUser && (


                <AdminManagerDeleteModel
                    user={selectedUser}
                    onClose={() => {
                        setShowDeleteModal(false);
                        setSelectedUser(null);
                    }}
                />
            )}
        </div>
    );
};

export default AdminManagerManagement;