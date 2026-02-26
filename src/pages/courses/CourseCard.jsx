// CourseCard.jsx
import React from 'react';
import PropTypes from 'prop-types';
// import styles from './CourseCard.module.css';
import styles from '../../style/CourseManagement.module.css';


const CourseCard = ({
  course,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  onDuplicate,
  onPublish
}) => {
  const {
    title,
    subtitle,
    description,
    thumbnail,
    category,
    level,
    language,
    instructor,
    price,
    isFree,
    totalStudents,
    totalLessons,
    totalDuration,
    averageRating,
    totalReviews,
    status,
    isApproved,
    lastUpdated
  } = course;

  // Format duration from minutes to hours and minutes
  const formatDuration = (minutes) => {
    if (!minutes) return '0 min';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  // Get status badge color
  const getStatusColor = () => {
    switch (status) {
      case 'published': return '#10b981';
      case 'draft': return '#f59e0b';
      case 'archived': return '#6b7280';
      default: return '#6b7280';
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Render stars for rating
  const renderRatingStars = () => {
    const stars = [];
    const rating = averageRating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} className={styles.starFilled}>★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} className={styles.starHalf}>½</span>);
      } else {
        stars.push(<span key={i} className={styles.starEmpty}>☆</span>);
      }
    }
    return stars;
  };

  return (
    <div className={styles.card}>
      {/* Course Image */}
      <div className={styles.imageContainer}>
        <img
          src={ '/assets/defaultCourse.jpg'}
          alt={title}
          className={styles.image}
          onError={(e) => {
            e.target.src = '/default-course.jpg';
          }}
        />

        {/* Status Badge */}
        <div className={styles.statusBadge} style={{ backgroundColor: getStatusColor() }}>
          {status?.charAt(0).toUpperCase() + status?.slice(1)}
        </div>

        {/* Approval Badge */}
        {!isApproved && status === 'published' && (
          <div className={styles.pendingBadge}>
            Pending Approval
          </div>
        )}
      </div>

      {/* Course Content */}
      <div className={styles.content}>
        {/* Category & Level */}
        <div className={styles.meta}>
          <span className={styles.category}>
            {category?.name || 'Uncategorized'}
          </span>
          <span className={styles.level} data-level={level}>
            {level?.charAt(0).toUpperCase() + level?.slice(1)}
          </span>
        </div>

        {/* Title & Subtitle */}
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        {/* Description */}
        <p className={styles.description}>
          {description?.length > 100
            ? `${description.substring(0, 100)}...`
            : description}
        </p>

        {/* Instructor */}
        <div className={styles.instructor}>
          <span className={styles.instructorLabel}>Instructor:</span>
          <span className={styles.instructorName}>{instructor?.name}</span>
        </div>

        {/* Course Stats */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statIcon}>📚</span>
            <span>{totalLessons || 0} lessons</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>⏱️</span>
            <span>{formatDuration(totalDuration)}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>👥</span>
            <span>{totalStudents || 0} students</span>
          </div>
        </div>

        {/* Rating */}
        <div className={styles.rating}>
          <div className={styles.stars}>
            {renderRatingStars()}
          </div>
          <span className={styles.ratingValue}>
            {averageRating?.toFixed(1) || '0.0'}
          </span>
          <span className={styles.reviewCount}>
            ({totalReviews || 0} reviews)
          </span>
        </div>

        {/* Price & Language */}
        <div className={styles.footer}>
          <div className={styles.price}>
            {isFree ? (
              <span className={styles.free}>Free</span>
            ) : (
              <>
                <span className={styles.currentPrice}>
                  ₹ {price || 0}
                </span>
                {course.discountPrice && (
                  <span className={styles.originalPrice}>
                    ₹ {course.discountPrice}
                  </span>
                )}
              </>
            )}
          </div>
          <div className={styles.language}>
            <span className={styles.languageIcon}>🌐</span>
            {language?.charAt(0).toUpperCase() + language?.slice(1)}
          </div>
        </div>

        {/* Last Updated */}
        <div className={styles.lastUpdated}>
          Updated: {formatDate(lastUpdated)}
        </div>

        {/* Action Buttons */}
        <div className={styles.actions}>
          <button
            className={`${styles.actionBtn} ${styles.viewBtn}`}
            onClick={() => onView(course)}
            title="View Course"
          >
            👁️ View
          </button>

          <button
            className={`${styles.actionBtn} ${styles.editBtn}`}
            onClick={() => onEdit(course)}
            title="Edit Course"
          >
            ✏️ Edit
          </button>

          {/* <button
            className={`${styles.actionBtn} ${styles.duplicateBtn}`}
            onClick={() => onDuplicate(course)}
            title="Duplicate Course"
          >
            📋 Duplicate
          </button> */}

          {status !== 'published' && (
            <button
              className={`${styles.actionBtn} ${styles.publishBtn}`}
              onClick={() => onPublish(course._id)}
              title="Publish Course"
            >
              🚀 Publish
            </button>
          )}

          <button
            className={`${styles.actionBtn} ${styles.statusBtn}`}
            onClick={() => onToggleStatus(course)}
            title="Toggle Status"
            style={{ backgroundColor: getStatusColor() }}
          >
            {status === 'published' ? '📌' : status === 'draft' ? '📝' : '📦'}
          </button>

          {/* <button
            className={`${styles.actionBtn} ${styles.deleteBtn}`}
            onClick={() => onDelete(course)}
            title="Delete Course"
          >
            🗑️
          </button> */}
        </div>
      </div>
    </div>
  );
};

CourseCard.propTypes = {
  course: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string,
    description: PropTypes.string,
    thumbnail: PropTypes.shape({
      url: PropTypes.string
    }),
    category: PropTypes.shape({
      name: PropTypes.string
    }),
    level: PropTypes.string,
    language: PropTypes.string,
    instructor: PropTypes.shape({
      name: PropTypes.string
    }),
    price: PropTypes.number,
    discountPrice: PropTypes.number,
    isFree: PropTypes.bool,
    totalStudents: PropTypes.number,
    totalLessons: PropTypes.number,
    totalDuration: PropTypes.number,
    averageRating: PropTypes.number,
    totalReviews: PropTypes.number,
    status: PropTypes.string,
    isApproved: PropTypes.bool,
    lastUpdated: PropTypes.string
  }).isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired,
  onPublish: PropTypes.func.isRequired
};

export default CourseCard;