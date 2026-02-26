import React, { useState, useEffect } from 'react';
import {
    FaTimes,
    FaUpload,
    FaPlus,
    FaTrash,
    FaChevronDown,
    FaChevronUp,
    FaSave,
    FaSpinner
} from 'react-icons/fa';
import { MdVideoLibrary, MdDescription, MdSettings } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import styles from '../../style/CourseManagement.module.css';

const CourseForm = ({ mode, course, categories, onClose, onSubmit, isLoading }) => {
    const [activeTab, setActiveTab] = useState('basic');
    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        description: '',
        category: '',
        level: 'beginner',
        courseLanguage: 'english',
        price: '',
        discountPrice: '',
        isFree: false,
        thumbnail: null,
        previewVideo: null,
        prerequisites: [''],
        learningObjectives: [''],
        tags: [],
        status: 'draft',
        duration: '',
        modules: []
    });

    console.log(formData)

    const [thumbnailPreview, setThumbnailPreview] = useState('');
    const [videoPreview, setVideoPreview] = useState('');
    const [expandedSections, setExpandedSections] = useState({
        prerequisites: true,
        objectives: true,
        modules: true
    });

    // Load course data if in edit mode
    useEffect(() => {
        if (mode === 'edit' && course) {
            setFormData({
                title: course.title || '',
                subtitle: course.subtitle || '',
                description: course.description || '',
                category: course.category?._id || course.category || '',
                level: course.level || 'beginner',
                courseLanguage: course.courseLanguage || 'english',
                price: course.price || '',
                discountPrice: course.discountPrice || '',
                isFree: course.isFree || false,
                thumbnail: course.thumbnail || null,
                previewVideo: course.previewVideo || null,
                prerequisites: course.prerequisites?.length ? course.prerequisites : [''],
                learningObjectives: course.learningObjectives?.length ? course.learningObjectives : [''],
                tags: course.tags || [],
                status: course.status || 'draft',
                duration: course.duration || '',
                modules: course.modules || []
            });

            if (course.thumbnail?.url) {
                setThumbnailPreview(course.thumbnail.url);
            }

            if (course.previewVideo?.url) {
                setVideoPreview(course.previewVideo.url);
            }
        }
    }, [mode, course]);

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Handle file upload
    const handleFileUpload = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (max 5MB for images, 50MB for videos)
        if (type === 'thumbnail' && file.size > 5 * 1024 * 1024) {
            toast.error('Thumbnail must be less than 5MB');
            return;
        }
        if (type === 'video' && file.size > 50 * 1024 * 1024) {
            toast.error('Preview video must be less than 50MB');
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            if (type === 'thumbnail') {
                setThumbnailPreview(reader.result);
            } else if (type === 'video') {
                setVideoPreview(reader.result);
            }
        };
        reader.readAsDataURL(file);

        setFormData(prev => ({
            ...prev,
            [type === 'thumbnail' ? 'thumbnail' : 'previewVideo']: file
        }));
    };

    // Handle array fields (prerequisites, objectives)
    const handleArrayFieldChange = (field, index, value) => {
        const updatedArray = [...formData[field]];
        updatedArray[index] = value;
        setFormData(prev => ({ ...prev, [field]: updatedArray }));
    };

    const addArrayField = (field) => {
        setFormData(prev => ({
            ...prev,
            [field]: [...prev[field], '']
        }));
    };

    const removeArrayField = (field, index) => {
        if (formData[field].length > 1) {
            const updatedArray = formData[field].filter((_, i) => i !== index);
            setFormData(prev => ({ ...prev, [field]: updatedArray }));
        }
    };

    // Handle tags
    const handleTagsChange = (e) => {
        const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
        setFormData(prev => ({ ...prev, tags }));
    };

    // Handle module management
    const addModule = () => {
        setFormData(prev => ({
            ...prev,
            modules: [
                ...prev.modules,
                {
                    title: '',
                    description: '',
                    lessons: [],
                    duration: '',
                    isFree: false
                }
            ]
        }));
    };

    const updateModule = (index, field, value) => {
        const updatedModules = [...formData.modules];
        updatedModules[index] = { ...updatedModules[index], [field]: value };
        setFormData(prev => ({ ...prev, modules: updatedModules }));
    };

    const removeModule = (index) => {
        setFormData(prev => ({
            ...prev,
            modules: prev.modules.filter((_, i) => i !== index)
        }));
    };

    // Handle lesson management within modules
    const addLesson = (moduleIndex) => {
        const updatedModules = [...formData.modules];
        updatedModules[moduleIndex].lessons.push({
            title: '',
            description: '',
            video: null,
            duration: '',
            isPreview: false,
            resources: []
        });
        setFormData(prev => ({ ...prev, modules: updatedModules }));
    };

    const updateLesson = (moduleIndex, lessonIndex, field, value) => {
        const updatedModules = [...formData.modules];
        updatedModules[moduleIndex].lessons[lessonIndex] = {
            ...updatedModules[moduleIndex].lessons[lessonIndex],
            [field]: value
        };
        setFormData(prev => ({ ...prev, modules: updatedModules }));
    };

    const removeLesson = (moduleIndex, lessonIndex) => {
        const updatedModules = [...formData.modules];
        updatedModules[moduleIndex].lessons = updatedModules[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
        setFormData(prev => ({ ...prev, modules: updatedModules }));
    };

    // Toggle section expansion
    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.title.trim()) {
            toast.error('Course title is required');
            return;
        }

        if (!formData.category) {
            toast.error('Please select a category');
            return;
        }

        if (!formData.isFree && (!formData.price || formData.price <= 0)) {
            toast.error('Please enter a valid price');
            return;
        }

        // Clean up empty prerequisites and objectives
        const cleanedData = {
            ...formData,
            prerequisites: formData.prerequisites.filter(p => p.trim()),
            learningObjectives: formData.learningObjectives.filter(o => o.trim()),
            tags: formData.tags
        };

        onSubmit(cleanedData);
    };

    // Tabs configuration
    const tabs = [
        { id: 'basic', label: 'Basic Info', icon: <MdDescription /> },
        { id: 'content', label: 'Course Content', icon: <MdVideoLibrary /> },
        { id: 'settings', label: 'Settings', icon: <MdSettings /> }
    ];

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className={styles.modalHeader}>
                    <h2>{mode === 'create' ? 'Create New Course' : 'Edit Course'}</h2>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                {/* Tabs */}
                <div className={styles.tabs}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className={styles.form}>
                    {/* Basic Info Tab */}
                    {activeTab === 'basic' && (
                        <div className={styles.tabContent}>
                            {/* Title */}
                            <div className={styles.formGroup}>
                                <label>Course Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Master Web Development"
                                    required
                                />
                                <small className={styles.helper}>
                                    Title should be catchy and descriptive (50-100 characters)
                                </small>
                            </div>

                            {/* Subtitle */}
                            <div className={styles.formGroup}>
                                <label>Subtitle</label>
                                <input
                                    type="text"
                                    name="subtitle"
                                    value={formData.subtitle}
                                    onChange={handleInputChange}
                                    placeholder="Brief description of what students will learn"
                                />
                            </div>

                            {/* Description */}
                            <div className={styles.formGroup}>
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="5"
                                    placeholder="Detailed description of your course..."
                                />
                            </div>

                            {/* Category and Level Row */}
                            <div className={styles.row}>
                                <div className={styles.formGroup}>
                                    <label>Category *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Level</label>
                                    <select
                                        name="level"
                                        value={formData.level}
                                        onChange={handleInputChange}
                                    >
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="advanced">Advanced</option>
                                        <option value="all">All Levels</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>courseLanguage</label>
                                    <select
                                        name="courseLanguage"
                                        value={formData.courseLanguage}
                                        onChange={handleInputChange}
                                    >
                                        <option value="English">English</option>
                                        <option value="Hindi">Hindi</option>
                                        {/* <option value="spanish">Spanish</option>
                                        <option value="french">French</option> */}
                                    </select>
                                </div>
                            </div>

                            {/* Pricing */}
                            <div className={styles.pricingSection}>
                                <h3>Pricing</h3>
                                <div className={styles.formGroup}>
                                    <label className={styles.checkbox}>
                                        <input
                                            type="checkbox"
                                            name="isFree"
                                            checked={formData.isFree}
                                            onChange={handleInputChange}
                                        />
                                        This is a free course
                                    </label>
                                </div>

                                {!formData.isFree && (
                                    <div className={styles.row}>
                                        <div className={styles.formGroup}>
                                            <label>Price ($) *</label>
                                            <input
                                                type="number"
                                                name="price"
                                                value={formData.price}
                                                onChange={handleInputChange}
                                                min="0"
                                                step="0.01"
                                                placeholder="99.99"
                                            />
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label>Discount Price ($)</label>
                                            <input
                                                type="number"
                                                name="discountPrice"
                                                value={formData.discountPrice}
                                                onChange={handleInputChange}
                                                min="0"
                                                step="0.01"
                                                placeholder="79.99"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Media Upload */}
                            <div className={styles.mediaSection}>
                                <h3>Media</h3>
                                <div className={styles.row}>
                                    <div className={styles.uploadBox}>
                                        <label>Course Thumbnail</label>
                                        <div className={styles.uploadArea}>
                                            {thumbnailPreview ? (
                                                <div className={styles.preview}>
                                                    <img src={thumbnailPreview} alt="Thumbnail preview" />
                                                    <button
                                                        type="button"
                                                        className={styles.removeBtn}
                                                        onClick={() => {
                                                            setThumbnailPreview('');
                                                            setFormData(prev => ({ ...prev, thumbnail: null }));
                                                        }}
                                                    >
                                                        <FaTimes />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className={styles.uploadLabel}>
                                                    <FaUpload />
                                                    <span>Click to upload thumbnail</span>
                                                    <small>JPG, PNG, GIF (Max 5MB)</small>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => handleFileUpload(e, 'thumbnail')}
                                                        style={{ display: 'none' }}
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    <div className={styles.uploadBox}>
                                        <label>Preview Video</label>
                                        <div className={styles.uploadArea}>
                                            {videoPreview ? (
                                                <div className={styles.preview}>
                                                    <video src={videoPreview} controls />
                                                    <button
                                                        type="button"
                                                        className={styles.removeBtn}
                                                        onClick={() => {
                                                            setVideoPreview('');
                                                            setFormData(prev => ({ ...prev, previewVideo: null }));
                                                        }}
                                                    >
                                                        <FaTimes />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className={styles.uploadLabel}>
                                                    <FaUpload />
                                                    <span>Click to upload preview video</span>
                                                    <small>MP4, WebM (Max 50MB)</small>
                                                    <input
                                                        type="file"
                                                        accept="video/*"
                                                        onChange={(e) => handleFileUpload(e, 'video')}
                                                        style={{ display: 'none' }}
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Prerequisites */}
                            <div className={styles.arraySection}>
                                <div 
                                    className={styles.sectionHeader}
                                    onClick={() => toggleSection('prerequisites')}
                                >
                                    <h3>Prerequisites</h3>
                                    {expandedSections.prerequisites ? <FaChevronUp /> : <FaChevronDown />}
                                </div>
                                
                                {expandedSections.prerequisites && (
                                    <div className={styles.arrayItems}>
                                        {formData.prerequisites.map((prereq, index) => (
                                            <div key={index} className={styles.arrayItem}>
                                                <input
                                                    type="text"
                                                    value={prereq}
                                                    onChange={(e) => handleArrayFieldChange('prerequisites', index, e.target.value)}
                                                    placeholder="e.g., Basic knowledge of HTML"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeArrayField('prerequisites', index)}
                                                    disabled={formData.prerequisites.length === 1}
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            className={styles.addBtn}
                                            onClick={() => addArrayField('prerequisites')}
                                        >
                                            <FaPlus /> Add Prerequisite
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Learning Objectives */}
                            <div className={styles.arraySection}>
                                <div 
                                    className={styles.sectionHeader}
                                    onClick={() => toggleSection('objectives')}
                                >
                                    <h3>Learning Objectives</h3>
                                    {expandedSections.objectives ? <FaChevronUp /> : <FaChevronDown />}
                                </div>
                                
                                {expandedSections.objectives && (
                                    <div className={styles.arrayItems}>
                                        {formData.learningObjectives.map((objective, index) => (
                                            <div key={index} className={styles.arrayItem}>
                                                <input
                                                    type="text"
                                                    value={objective}
                                                    onChange={(e) => handleArrayFieldChange('learningObjectives', index, e.target.value)}
                                                    placeholder="e.g., Build responsive websites"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeArrayField('learningObjectives', index)}
                                                    disabled={formData.learningObjectives.length === 1}
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            className={styles.addBtn}
                                            onClick={() => addArrayField('learningObjectives')}
                                        >
                                            <FaPlus /> Add Objective
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Content Tab */}
                    {activeTab === 'content' && (
                        <div className={styles.tabContent}>
                            <div className={styles.modulesSection}>
                                <div className={styles.sectionHeader}>
                                    <h3>Course Modules & Lessons</h3>
                                    <button
                                        type="button"
                                        className={styles.addModuleBtn}
                                        onClick={addModule}
                                    >
                                        <FaPlus /> Add Module
                                    </button>
                                </div>

                                {formData.modules.length === 0 ? (
                                    <div className={styles.emptyModules}>
                                        <MdVideoLibrary size={48} />
                                        <h4>No modules yet</h4>
                                        <p>Start building your course by adding modules and lessons</p>
                                    </div>
                                ) : (
                                    <div className={styles.modulesList}>
                                        {formData.modules.map((module, moduleIndex) => (
                                            <div key={moduleIndex} className={styles.moduleCard}>
                                                <div className={styles.moduleHeader}>
                                                    <input
                                                        type="text"
                                                        placeholder="Module Title"
                                                        value={module.title}
                                                        onChange={(e) => updateModule(moduleIndex, 'title', e.target.value)}
                                                    />
                                                    <button
                                                        type="button"
                                                        className={styles.removeModuleBtn}
                                                        onClick={() => removeModule(moduleIndex)}
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>

                                                <div className={styles.moduleContent}>
                                                    <textarea
                                                        placeholder="Module Description"
                                                        value={module.description}
                                                        onChange={(e) => updateModule(moduleIndex, 'description', e.target.value)}
                                                        rows="2"
                                                    />

                                                    <div className={styles.lessonsList}>
                                                        {module.lessons.map((lesson, lessonIndex) => (
                                                            <div key={lessonIndex} className={styles.lessonItem}>
                                                                <div className={styles.lessonHeader}>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Lesson Title"
                                                                        value={lesson.title}
                                                                        onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'title', e.target.value)}
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        className={styles.removeLessonBtn}
                                                                        onClick={() => removeLesson(moduleIndex, lessonIndex)}
                                                                    >
                                                                        <FaTimes />
                                                                    </button>
                                                                </div>

                                                                <div className={styles.lessonDetails}>
                                                                    <textarea
                                                                        placeholder="Lesson Description"
                                                                        value={lesson.description}
                                                                        onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'description', e.target.value)}
                                                                        rows="1"
                                                                    />

                                                                    <div className={styles.lessonMeta}>
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Duration (e.g., 10:30)"
                                                                            value={lesson.duration}
                                                                            onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'duration', e.target.value)}
                                                                        />

                                                                        <label className={styles.checkbox}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={lesson.isPreview}
                                                                                onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'isPreview', e.target.checked)}
                                                                            />
                                                                            Free Preview
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        
                                                        <button
                                                            type="button"
                                                            className={styles.addLessonBtn}
                                                            onClick={() => addLesson(moduleIndex)}
                                                        >
                                                            <FaPlus /> Add Lesson
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Settings Tab */}
                    {activeTab === 'settings' && (
                        <div className={styles.tabContent}>
                            {/* Tags */}
                            <div className={styles.formGroup}>
                                <label>Tags</label>
                                <input
                                    type="text"
                                    value={formData.tags.join(', ')}
                                    onChange={handleTagsChange}
                                    placeholder="web, development, javascript, react (comma separated)"
                                />
                                <small>Add relevant tags to help students find your course</small>
                            </div>

                            {/* Duration */}
                            <div className={styles.formGroup}>
                                <label>Total Duration</label>
                                <input
                                    type="text"
                                    name="duration"
                                    value={formData.duration}
                                    onChange={handleInputChange}
                                    placeholder="e.g., 10 hours 30 minutes"
                                />
                            </div>

                            {/* Status */}
                            <div className={styles.formGroup}>
                                <label>Course Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>

                            {/* SEO Settings */}
                            <div className={styles.seoSection}>
                                <h3>SEO Settings</h3>
                                <div className={styles.formGroup}>
                                    <label>Meta Title</label>
                                    <input
                                        type="text"
                                        placeholder="SEO title (defaults to course title)"
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Meta Description</label>
                                    <textarea
                                        rows="3"
                                        placeholder="SEO description (defaults to course subtitle)"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form Actions */}
                    <div className={styles.formActions}>
                        <button
                            type="button"
                            className={styles.cancelBtn}
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <FaSpinner className={styles.spinner} />
                                    {mode === 'create' ? 'Creating...' : 'Updating...'}
                                </>
                            ) : (
                                <>
                                    <FaSave />
                                    {mode === 'create' ? 'Create Course' : 'Update Course'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CourseForm;