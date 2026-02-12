import React, { useState, useEffect } from 'react';
import {
    FaPlusCircle,
    FaImage,
    FaTag,
    FaDollarSign,
    FaAlignLeft,
    FaUsers,
    FaUserTie,
    FaEye,
    FaEdit,
    FaTrash,
    FaFilter,
    FaSearch,
    FaSortAmountDown
} from 'react-icons/fa';
import styles from '../style/AddListing.module.css';
import { useGetAllUsersQuery } from '../Redux/api';

const AddListing = () => {
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        price: '',
        description: '',
        images: []
    });

    const [activeTab, setActiveTab] = useState('all'); // 'all', 'admin', 'manager'
    const [listings, setListings] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredListings, setFilteredListings] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        admin: 0,
        manager: 0
    });

    const { data, isLoading, isError } = useGetAllUsersQuery();

    // Transform API data to match your listings format
    useEffect(() => {
        if (data) {
            // Combine admins and managers
            const allAdminsAndManagers = [
                ...(data.admins || []).map(admin => ({
                    id: admin._id,
                    title: `${admin.name} (Admin)`,
                    category: admin.role,
                    price: 0, // You can customize this based on your needs
                    addedBy: 'admin',
                    addedByName: admin.name,
                    date: new Date().toISOString().split('T')[0], // Or use createdAt if available
                    status: 'active',
                    views: Math.floor(Math.random() * 1000),
                    description: admin.email,
                    email: admin.email,
                    phone: admin.phone,
                    role: admin.role,
                    permissions: admin.permissions
                })),
                ...(data.managers || []).map(manager => ({
                    id: manager._id,
                    title: `${manager.name} (Manager)`,
                    category: manager.role,
                    price: 0, // You can customize this based on your needs
                    addedBy: 'manager',
                    addedByName: manager.name,
                    date: new Date().toISOString().split('T')[0], // Or use createdAt if available
                    status: 'active',
                    views: Math.floor(Math.random() * 1000),
                    description: manager.email,
                    email: manager.email,
                    phone: manager.phone,
                    role: manager.role,
                    permissions: manager.permissions
                }))
            ];

            setListings(allAdminsAndManagers);
            setFilteredListings(allAdminsAndManagers);

            // Calculate stats
            const adminCount = data.admins?.length || 0;
            const managerCount = data.managers?.length || 0;

            setStats({
                total: adminCount + managerCount,
                admin: adminCount,
                manager: managerCount
            });
        }
    }, [data]);

    // Filter listings based on active tab and search term
    useEffect(() => {
        let filtered = listings;

        if (activeTab !== 'all') {
            filtered = filtered.filter(listing => listing.addedBy === activeTab);
        }

        if (searchTerm) {
            filtered = filtered.filter(listing =>
                listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                listing.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                listing.addedByName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                listing.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (listing.phone && listing.phone.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        setFilteredListings(filtered);
    }, [activeTab, searchTerm, listings]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const newListing = {
            id: listings.length + 1,
            title: formData.title,
            category: formData.category,
            price: formData.price,
            addedBy: 'admin',
            addedByName: 'Current User',
            date: new Date().toISOString().split('T')[0],
            status: 'pending',
            views: 0,
            description: formData.description
        };

        setListings(prev => [newListing, ...prev]);

        // Update stats
        setStats(prev => ({
            total: prev.total + 1,
            admin: prev.admin + 1,
            manager: prev.manager
        }));

        console.log('Listing added:', newListing);
        alert('Listing created successfully!');

        // Reset form
        setFormData({
            title: '',
            category: '',
            price: '',
            description: '',
            images: []
        });
    };

    const handleDeleteListing = (id) => {
        if (window.confirm('Are you sure you want to delete this listing?')) {
            const deletedListing = listings.find(l => l.id === id);

            setListings(prev => prev.filter(listing => listing.id !== id));

            // Update stats
            setStats(prev => ({
                total: prev.total - 1,
                admin: deletedListing.addedBy === 'admin' ? prev.admin - 1 : prev.admin,
                manager: deletedListing.addedBy === 'manager' ? prev.manager - 1 : prev.manager
            }));

            alert('Listing deleted successfully!');
        }
    };

    const handleStatusChange = (id, newStatus) => {
        setListings(prev =>
            prev.map(listing =>
                listing.id === id ? { ...listing, status: newStatus } : listing
            )
        );
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return '#10b981';
            case 'pending': return '#f59e0b';
            case 'rejected': return '#ef4444';
            default: return '#6b7280';
        }
    };

    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <FaPlusCircle className={styles.headerIcon} />
                    <div>
                        <h1>Manage Listings</h1>
                        <p>Create and manage product/service listings</p>
                    </div>
                </div>
                <div className={styles.loading}>
                    Loading data...
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <FaPlusCircle className={styles.headerIcon} />
                    <div>
                        <h1>Manage Listings</h1>
                        <p>Create and manage product/service listings</p>
                    </div>
                </div>
                <div className={styles.error}>
                    Error loading data. Please try again.
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <FaPlusCircle className={styles.headerIcon} />
                <div>
                    <h1>Manage Listings</h1>
                    <p>Create and manage product/service listings</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsSection}>
                <div
                    className={`${styles.statCard} ${activeTab === 'all' ? styles.activeStatCard : ''}`}
                    onClick={() => setActiveTab('all')}
                    style={{ cursor: 'pointer' }}
                >
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <FaPlusCircle />
                    </div>
                    <div className={styles.statContent}>
                        <h3>{data?.admins?.length + data?.managers?.length || 0}</h3>
                        <p>Total Listings</p>
                    </div>
                </div>

                <div
                    className={`${styles.statCard} ${activeTab === 'admin' ? styles.activeStatCard : ''}`}
                    onClick={() => setActiveTab('admin')}
                    style={{ cursor: 'pointer' }}
                >
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                        <FaUsers />
                    </div>
                    <div className={styles.statContent}>
                        <h3>{data?.admins?.length || 0}</h3>
                        <p>Admin Listings</p>
                    </div>
                </div>

                <div
                    className={`${styles.statCard} ${activeTab === 'manager' ? styles.activeStatCard : ''}`}
                    onClick={() => setActiveTab('manager')}
                    style={{ cursor: 'pointer' }}
                >
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                        <FaUserTie />
                    </div>
                    <div className={styles.statContent}>
                        <h3>{data?.managers?.length || 0}</h3>
                        <p>Manager Listings</p>
                    </div>
                </div>
            </div>

            <div className={styles.mainContent}>
                {/* Right Column - Listings Table */}
                <div className={styles.rightColumn}>
                    <div className={styles.listingsSection}>
                        <div className={styles.listingsHeader}>
                            <h2 className={styles.sectionTitle}>
                                {activeTab === 'all' ? 'All' : activeTab === 'admin' ? 'Admin' : 'Manager'} Listings
                                <span className={styles.badge}>{filteredListings.length}</span>
                            </h2>

                            <div className={styles.controls}>
                                <div className={styles.searchBox}>
                                    <FaSearch className={styles.searchIcon} />
                                    <input
                                        type="text"
                                        placeholder="Search listings..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className={styles.searchInput}
                                    />
                                </div>

                                <div className={styles.filterGroup}>
                                    <FaFilter className={styles.filterIcon} />
                                    <select
                                        className={styles.filterSelect}
                                        onChange={(e) => setActiveTab(e.target.value)}
                                        value={activeTab}
                                    >
                                        <option value="all">All Listings</option>
                                        <option value="admin">Admin Listings</option>
                                        <option value="manager">Manager Listings</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className={styles.tableContainer}>
                            <table className={styles.listingsTable}>
                                <thead>
                                    <tr>
                                        {/* <th>ID</th> */}
                                        <th>Name</th>
                                        <th>Role</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        {/* <th>Added By</th> */}
                                        <th>Status</th>
                                        {/* <th>Views</th> */}
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredListings.length === 0 ? (
                                        <tr>
                                            <td colSpan="9" className={styles.noData}>
                                                No listings found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredListings.map(listing => (
                                            <tr key={listing.id}>
                                                {/* <td className={styles.idCell}>#{listing.id.substring(0, 6)}...</td> */}
                                                <td className={styles.titleCell}>
                                                    <strong>{listing.addedByName}</strong>
                                                </td>
                                                <td>
                                                    <span className={styles.categoryBadge}>
                                                        {listing.role}
                                                    </span>
                                                </td>
                                                <td>{listing.email}</td>
                                                <td>{listing.phone || 'N/A'}</td>
                                                {/* <td>
                                                    <div className={styles.addedByCell}>
                                                        <div className={`${styles.userIcon} ${listing.addedBy === 'admin' ? styles.adminIcon : styles.managerIcon}`}>
                                                            {listing.addedBy === 'admin' ? <FaUsers /> : <FaUserTie />}
                                                        </div>
                                                        <span>{listing.addedByName}</span>
                                                    </div>
                                                </td> */}
                                                <td>
                                                    <select
                                                        value={listing.status}
                                                        onChange={(e) => handleStatusChange(listing.id, e.target.value)}
                                                        className={styles.statusSelect}
                                                        style={{ borderColor: getStatusColor(listing.status) }}
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="active">Active</option>
                                                        <option value="rejected">Rejected</option>
                                                    </select>
                                                </td>
                                                {/* <td>
                                                    <div className={styles.viewsCell}>
                                                        <FaEye /> {listing.views}
                                                    </div>
                                                </td> */}
                                                <td>
                                                    <div className={styles.actionButtons}>
                                                        <button
                                                            className={styles.viewBtn}
                                                            onClick={() => alert(`Viewing: ${listing.addedByName}`)}
                                                        >
                                                            <FaEye />
                                                        </button>
                                                        <button
                                                            className={styles.editBtn}
                                                            onClick={() => alert(`Editing: ${listing.addedByName}`)}
                                                        >
                                                            <FaEdit />
                                                        </button>
                                                        <button
                                                            className={styles.deleteBtn}
                                                            onClick={() => handleDeleteListing(listing.id)}
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Summary */}
                        <div className={styles.summaryCard}>
                            <h3>Summary</h3>
                            <div className={styles.summaryStats}>
                                <div className={styles.summaryItem}>
                                    <span>Total Listings:</span>
                                    <strong>{stats.total}</strong>
                                </div>
                                <div className={styles.summaryItem}>
                                    <span>Admin Listings:</span>
                                    <strong style={{ color: '#10b981' }}>{stats.admin}</strong>
                                </div>
                                <div className={styles.summaryItem}>
                                    <span>Manager Listings:</span>
                                    <strong style={{ color: '#f59e0b' }}>{stats.manager}</strong>
                                </div>
                                <div className={styles.summaryItem}>
                                    <span>Active Listings:</span>
                                    <strong>{listings.filter(l => l.status === 'active').length}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddListing;