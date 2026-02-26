import React, { useState, useEffect } from 'react';
import {
    FaBook,
    FaPlus,
    FaSearch,
    FaFilter,
    FaTimes,
    FaEdit,
    FaTrash,
    FaEye,
    FaToggleOn,
    FaToggleOff,
    FaCopy,
    FaDownload,
    FaUpload,
    FaSync,
    FaChevronDown,
    FaChevronUp,
    FaSortAmountDown,
    FaSortAmountUp,
    FaTh,
    FaList,
    FaExclamationTriangle,
    FaCheckCircle,
    FaTimesCircle,
    FaClock,
    FaUserGraduate,
    FaDollarSign,
    FaTag,
    FaFolder,
    FaLayerGroup
} from 'react-icons/fa';
import { MdCategory, MdLibraryBooks, MdQuiz } from 'react-icons/md';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { BsGridFill, BsListUl } from 'react-icons/bs';
import { TbRefresh } from 'react-icons/tb';
import { toast } from 'react-hot-toast';
import styles from '../../style/CourseManagement.module.css';

import {
    useCreateCourseMutation,
    useGetAllCoursesQuery,
    useUpdateCourseMutation,
    useDeleteCourseMutation,
    usePublishCourseMutation,
    useGetMyCoursesQuery,
    useGetCourseStatsQuery,
    useGetAllCategoriesQuery
} from '../../Redux/api';

// import CourseCard from './CourseCard';
import CourseForm from './CourseForm';
import CourseDetails from './CourseDetails';
import CourseFilters from './CourseFilters';
import CategoryManager from './CategoryManager';
import CourseCard from './CourseCard';

const CourseManagement = () => {
    const [viewMode, setViewMode] = useState('grid');
    const [activeTab, setActiveTab] = useState('all');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showCategoryManager, setShowCategoryManager] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Filters
    const [filters, setFilters] = useState({
        page: 1,
        limit: 12,
        search: '',
        category: '',
        level: '',
        language: '',
        priceMin: '',
        priceMax: '',
        isFree: '',
        status: 'published',
        sort: '-createdAt'
    });

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        published: 0,
        draft: 0,
        students: 0,
        revenue: 0
    });

    // API Hooks
    const {
        data: coursesData,
        isLoading,
        isError,
        error,
        refetch
    } = useGetAllCoursesQuery(filters);

    // console.log(coursesData)

    const { data: myCoursesData } = useGetMyCoursesQuery(
        { status: activeTab === 'my' ? undefined : activeTab },
        { skip: activeTab !== 'my' }
    );

    const { data: categoriesData } = useGetAllCategoriesQuery({ limit: 100 });
    const { data: statsData } = useGetCourseStatsQuery("699e931f4bf74f9fcb9b424a");

    const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
    const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
    const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();
    const [publishCourse, { isLoading: isPublishing }] = usePublishCourseMutation();

    // Data Processing
    const courses = activeTab === 'my'
        ? myCoursesData?.data?.courses || []
        : coursesData?.data?.courses || [];


    // console.log(courses)

    const categories = categoriesData?.data?.categories || [];
    const pagination = {
        total: coursesData?.total || 0,
        page: coursesData?.page || 1,
        pages: coursesData?.pages || 0
    };

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Update stats from API
    useEffect(() => {
        if (statsData?.data) {
            setStats(statsData.data);
        }
    }, [statsData]);

    // Handlers
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    const handleSortChange = (field) => {
        setFilters(prev => ({
            ...prev,
            sort: prev.sort === field ? `-${field}` : field,
            page: 1
        }));
    };

    const clearFilters = () => {
        setFilters({
            page: 1,
            limit: 12,
            search: '',
            category: '',
            level: '',
            language: '',
            priceMin: '',
            priceMax: '',
            isFree: '',
            status: 'published',
            sort: '-createdAt'
        });
        setSearchTerm('');
    };

    const handleCreateCourse = async (courseData) => {
        try {
            await createCourse(courseData).unwrap();
            toast.success('Course created successfully!');
            setShowCreateModal(false);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to create course');
        }
    };

    const handleUpdateCourse = async (id, courseData) => {
        try {
            await updateCourse({ id, ...courseData }).unwrap();
            toast.success('Course updated successfully!');
            setShowEditModal(false);
            setSelectedCourse(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to update course');
        }
    };

    const handleDeleteCourse = async (id) => {
        try {
            await deleteCourse({ id }).unwrap();
            toast.success('Course deleted successfully!');
            setShowDeleteModal(false);
            setSelectedCourse(null);
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to delete course');
        }
    };

    const handlePublishCourse = async (id) => {
        try {
            await publishCourse(id).unwrap();
            toast.success('Course published successfully!');
            refetch();
        } catch (error) {
            toast.error(error.data?.message || 'Failed to publish course');
        }
    };

    const handleToggleStatus = async (course) => {
        try {
            await updateCourse({
                id: course._id,
                status: course.status === 'published' ? 'draft' : 'published'
            }).unwrap();
            toast.success(`Course ${course.status === 'published' ? 'unpublished' : 'published'} successfully!`);
            refetch();
        } catch (error) {
            toast.error('Failed to toggle course status');
        }
    };

    const handleDuplicateCourse = async (course) => {
        try {
            const { _id, createdAt, updatedAt, ...courseData } = course;
            await createCourse({
                ...courseData,
                title: `${course.title} (Copy)`,
                status: 'draft'
            }).unwrap();
            toast.success('Course duplicated successfully!');
            refetch();
        } catch (error) {
            toast.error('Failed to duplicate course');
        }
    };

    // Stats Cards
    const renderStatsCards = () => (
        <div className={styles.statsGrid}>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <FaBook />
                </div>
                {/* {console.log(coursesData)} */}
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Total Courses</span>
                    <span className={styles.statValue}>{coursesData?.results || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}>
                    <FaCheckCircle />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Published</span>
                    <span className={styles.statValue}>{stats.published || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
                    <FaClock />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Draft</span>
                    <span className={styles.statValue}>{stats.draft || 0}</span>
                </div>
            </div>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)' }}>
                    <FaUserGraduate />
                </div>
                <div className={styles.statInfo}>
                    <span className={styles.statLabel}>Students</span>
                    <span className={styles.statValue}>{stats.students || 0}</span>
                </div>
            </div>
        </div>
    );

    // Tabs
    const renderTabs = () => (
        <div className={styles.tabs}>
            <button
                className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
                onClick={() => setActiveTab('all')}
            >
                All Courses
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'published' ? styles.active : ''}`}
                onClick={() => setActiveTab('published')}
            >
                Published
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'draft' ? styles.active : ''}`}
                onClick={() => setActiveTab('draft')}
            >
                Draft
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'archived' ? styles.active : ''}`}
                onClick={() => setActiveTab('archived')}
            >
                Archived
            </button>
            <button
                className={`${styles.tab} ${activeTab === 'my' ? styles.active : ''}`}
                onClick={() => setActiveTab('my')}
            >
                My Courses
            </button>
        </div>
    );

    // Filter Bar
    const renderFilterBar = () => (
        <div className={styles.filterBar}>
            <div className={styles.searchSection}>
                <div className={styles.searchBox}>
                    <FaSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search courses by title, description..."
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
                    {(filters.category || filters.level || filters.priceMin) && (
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

                {/* <button
                    className={styles.categoryBtn}
                    onClick={() => setShowCategoryManager(true)}
                >
                    <MdCategory /> Categories
                </button> */}

                {/* <button className={styles.refreshBtn} onClick={refetch}>
                    <TbRefresh />
                </button> */}

                <button
                    className={styles.createBtn}
                    onClick={() => setShowCreateModal(true)}
                >
                    <FaPlus /> New Course
                </button>
            </div>

            {showFilters && (
                <CourseFilters
                    filters={filters}
                    categories={categories}
                    onFilterChange={handleFilterChange}
                    onClearFilters={clearFilters}
                />
            )}
        </div>
    );

    // Table View
    const renderTableView = () => (
        <div className={styles.tableContainer}>
            <table className={styles.coursesTable}>
                <thead>
                    <tr>
                        <th onClick={() => handleSortChange('title')}>
                            Course
                            {filters.sort === 'title' && <FaSortAmountDown />}
                            {filters.sort === '-title' && <FaSortAmountUp />}
                        </th>
                        <th>Category</th>
                        <th>Level</th>
                        <th onClick={() => handleSortChange('price')}>
                            Price
                            {filters.sort === 'price' && <FaSortAmountDown />}
                            {filters.sort === '-price' && <FaSortAmountUp />}
                        </th>
                        <th>Students</th>
                        <th>Rating</th>
                        <th onClick={() => handleSortChange('status')}>
                            Status
                            {filters.sort === 'status' && <FaSortAmountDown />}
                            {filters.sort === '-status' && <FaSortAmountUp />}
                        </th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {courses?.map(course => (
                        <tr key={course._id} className={course.status === 'archived' ? styles.archivedRow : ''}>
                            <td>
                                <div className={styles.courseInfo}>
                                    <div className={styles.courseThumbnail}>
                                        {course.thumbnail?.url ? (
                                            <img src={course.thumbnail.url} alt={course.title} />
                                        ) : (
                                            <FaBook />
                                        )}
                                    </div>
                                    <div>
                                        <strong>{course.title}</strong>
                                        <small>{course.subtitle?.slice(0, 50)}...</small>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <span className={styles.categoryBadge}>
                                    {course.category?.name || 'Uncategorized'}
                                </span>
                            </td>
                            <td>
                                <span className={`${styles.levelBadge} ${styles[course.level]}`}>
                                    {course.level}
                                </span>
                            </td>
                            <td>
                                {course.isFree ? (
                                    <span className={styles.freeBadge}>Free</span>
                                ) : (
                                    <span className={styles.price}>
                                        ₹{course.price}
                                        {course.discountPrice && (
                                            <span className={styles.discount}>₹ {course.discountPrice}</span>
                                        )}
                                    </span>
                                )}
                            </td>
                            <td>{course.totalStudents || 0}</td>
                            <td>
                                <div className={styles.rating}>
                                    <span>★</span>
                                    {course.averageRating?.toFixed(1) || '0.0'}
                                </div>
                            </td>
                            <td>
                                <span
                                    className={styles.statusBadge}
                                    style={{
                                        backgroundColor:
                                            course.status === 'published' ? '#e0f2e1' :
                                                course.status === 'draft' ? '#fff4e5' :
                                                    '#fee2e2',
                                        color:
                                            course.status === 'published' ? '#10b981' :
                                                course.status === 'draft' ? '#f59e0b' :
                                                    '#ef4444'
                                    }}
                                >
                                    {course.status}
                                </span>
                            </td>
                            <td>
                                <div className={styles.actionButtons}>
                                    <button
                                        className={styles.viewBtn}
                                        onClick={() => {
                                            setSelectedCourse(course);
                                            setShowDetailsModal(true);
                                        }}
                                    >
                                        <FaEye />
                                    </button>
                                    <button
                                        className={styles.editBtn}
                                        onClick={() => {
                                            setSelectedCourse(course);
                                            setShowEditModal(true);
                                        }}
                                    >
                                        <FaEdit />
                                    </button>
                                    <button
                                        className={styles.statusBtn}
                                        onClick={() => handleToggleStatus(course)}
                                    >
                                        {course.status === 'published' ? <FaToggleOff /> : <FaToggleOn />}
                                    </button>
                                    <div className={styles.tableMenu}>
                                        {/* <button
                                            className={styles.menuBtn}
                                            onClick={() => setActiveDropdown(activeDropdown === course._id ? null : course._id)}
                                        >
                                            <HiOutlineDotsVertical />
                                        </button> */}
                                        {/* {activeDropdown === course._id && (
                                            <div className={styles.dropdownMenu}>
                                                <button onClick={() => handleDuplicateCourse(course)}>
                                                    <FaCopy /> Duplicate
                                                </button>
                                                <button onClick={() => handlePublishCourse(course._id)}>
                                                    <FaCheckCircle /> Publish
                                                </button>
                                                <button
                                                    className={styles.deleteOption}
                                                    onClick={() => {
                                                        setSelectedCourse(course);
                                                        setShowDeleteModal(true);
                                                        setActiveDropdown(null);
                                                    }}
                                                >
                                                    <FaTrash /> Delete
                                                </button>
                                            </div>
                                        )} */}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    // Grid View
    const renderGridView = () => (
        <div className={styles.courseGrid}>
            {courses?.map(course => (
                <CourseCard
                    key={course._id}
                    course={course}
                    onView={() => {
                        setSelectedCourse(course);
                        setShowDetailsModal(true);
                    }}
                    onEdit={() => {
                        setSelectedCourse(course);
                        setShowEditModal(true);
                    }}
                    onToggleStatus={() => handleToggleStatus(course)}
                    onDelete={() => {
                        setSelectedCourse(course);
                        setShowDeleteModal(true);
                    }}
                    onDuplicate={() => handleDuplicateCourse(course)}
                    onPublish={() => handlePublishCourse(course._id)}
                />
            ))}
        </div>
    );

    // Pagination
    const renderPagination = () => (
        <div className={styles.pagination}>
            <div className={styles.paginationInfo}>
                Showing {((pagination.page - 1) * filters.limit) + 1} to{' '}
                {Math.min(pagination.page * filters.limit, pagination.total)} of {pagination.total} courses
            </div>
            <div className={styles.paginationControls}>
                <button
                    className={styles.pageBtn}
                    disabled={pagination.page === 1}
                    onClick={() => handlePageChange(pagination.page - 1)}
                >
                    Previous
                </button>
                {[...Array(Math.min(5, pagination.pages))].map((_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                        pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                        pageNum = pagination.pages - 4 + i;
                    } else {
                        pageNum = pagination.page - 2 + i;
                    }

                    return (
                        <button
                            key={pageNum}
                            className={`${styles.pageBtn} ${pagination.page === pageNum ? styles.activePage : ''}`}
                            onClick={() => handlePageChange(pageNum)}
                        >
                            {pageNum}
                        </button>
                    );
                })}
                <button
                    className={styles.pageBtn}
                    disabled={pagination.page === pagination.pages}
                    onClick={() => handlePageChange(pagination.page + 1)}
                >
                    Next
                </button>
            </div>
            <div className={styles.perPage}>
                <select
                    value={filters.limit}
                    onChange={(e) => setFilters(prev => ({ ...prev, limit: e.target.value, page: 1 }))}
                >
                    <option value="12">12 per page</option>
                    <option value="24">24 per page</option>
                    <option value="48">48 per page</option>
                    <option value="96">96 per page</option>
                </select>
            </div>
        </div>
    );

    // Empty State
    const renderEmptyState = () => (
        <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
                <FaBook />
            </div>
            <h3>No courses found</h3>
            <p>Get started by creating your first course.</p>
            <button
                className={styles.createFirstBtn}
                onClick={() => setShowCreateModal(true)}
            >
                <FaPlus /> Create Your First Course
            </button>
        </div>
    );

    // Loading State
    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaBook />
                    </div>
                    <div>
                        <h1>Course Management</h1>
                        <p>Create and manage your courses</p>
                    </div>
                </div>
                <div className={styles.loadingContainer}>
                    <div className={styles.spinner}></div>
                    <h3>Loading Courses...</h3>
                    <p>Please wait while we fetch your courses</p>
                </div>
            </div>
        );
    }

    // Error State
    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaBook />
                    </div>
                    <div>
                        <h1>Course Management</h1>
                        <p>Create and manage your courses</p>
                    </div>
                </div>
                <div className={styles.errorContainer}>
                    <FaExclamationTriangle size={64} color="#ef4444" />
                    <h3>Failed to Load Courses</h3>
                    <p>{error?.data?.message || 'Something went wrong'}</p>
                    <button onClick={refetch} className={styles.retryBtn}>
                        <TbRefresh /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.headerIcon}>
                        <FaBook />
                    </div>
                    <div>
                        <h1>Course Management</h1>
                        <p>Create and manage your courses</p>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            {renderStatsCards()}

            {/* Tabs */}
            {/* {renderTabs()} */}

            {/* Filter Bar */}
            {renderFilterBar()}

            {console.log(courses)}

            {/* Courses Display */}
            {courses.length === 0 ? (
                renderEmptyState()
            ) : (
                <>
                    {viewMode === 'table' ? renderTableView() : renderGridView()}
                    {renderPagination()}
                </>
            )}

            {/* Modals */}
            {showCreateModal && (
                <CourseForm
                    mode="create"
                    categories={categories}
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={handleCreateCourse}
                    isLoading={isCreating}
                />
            )}

            {showEditModal && selectedCourse && (
                <CourseForm
                    mode="edit"
                    course={selectedCourse}
                    categories={categories}
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedCourse(null);
                    }}
                    onSubmit={(data) => handleUpdateCourse(selectedCourse._id, data)}
                    isLoading={isUpdating}
                />
            )}

            {showDetailsModal && selectedCourse && (
                <CourseDetails
                    course={selectedCourse}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedCourse(null);
                    }}
                    onEdit={() => {
                        setShowDetailsModal(false);
                        setShowEditModal(true);
                    }}
                />
            )}

            {showDeleteModal && selectedCourse && (
                <div className={styles.modalOverlay}>
                    <div className={`${styles.modal} ${styles.deleteModal}`}>
                        <div className={styles.modalHeader}>
                            <h3 style={{ color: '#ef4444' }}>
                                <FaExclamationTriangle />
                                Delete Course
                            </h3>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                <FaTimes />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <div className={styles.deleteWarning}>
                                <FaExclamationTriangle size={48} color="#ef4444" />
                                <h4>Are you sure?</h4>
                                <p>
                                    You are about to Republic <strong>{selectedCourse.title}</strong>
                                </p>
                                {/* <p className={styles.deleteConsequences}>
                                    This action cannot be undone. This will permanently delete the course
                                    and all its modules and lessons.
                                </p> */}
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowDeleteModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className={styles.deleteConfirmBtn}
                                onClick={() => handleDeleteCourse(selectedCourse._id)}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Republicing...' : 'Republic Course'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showCategoryManager && (
                <CategoryManager
                    onClose={() => setShowCategoryManager(false)}
                />
            )}
        </div>
    );
};

export default CourseManagement;