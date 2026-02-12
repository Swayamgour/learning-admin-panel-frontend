import React, { useState } from 'react';
import { FaUserTie, FaUsers, FaBriefcase, FaMapMarkerAlt } from 'react-icons/fa';
import styles from '../style/AddManager.module.css';

const AddManager = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    location: '',
    permissions: {
      userManagement: false,
      contentManagement: false,
      analytics: false,
      reports: false
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Manager added:', formData);
    alert('Manager added successfully!');
  };

  const handlePermissionChange = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: !prev.permissions[permission]
      }
    }));
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <FaUserTie className={styles.headerIcon} />
        <div>
          <h1>Add New Manager</h1>
          <p>Create manager account with specific permissions</p>
        </div>
      </div>

      <div className={styles.formSection}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label><FaUsers /> Full Name</label>
              <input type="text" placeholder="Enter full name" />
            </div>
            <div className={styles.inputGroup}>
              <label><FaUsers /> Email</label>
              <input type="email" placeholder="Enter email" />
            </div>
            <div className={styles.inputGroup}>
              <label><FaUsers /> Phone</label>
              <input type="tel" placeholder="Enter phone number" />
            </div>
            <div className={styles.inputGroup}>
              <label><FaBriefcase /> Department</label>
              <select>
                <option>Sales</option>
                <option>Marketing</option>
                <option>Operations</option>
              </select>
            </div>
            <div className={styles.inputGroup}>
              <label><FaMapMarkerAlt /> Location</label>
              <input type="text" placeholder="Enter location" />
            </div>
          </div>

          <div className={styles.permissionsSection}>
            <h3>Permissions</h3>
            <div className={styles.permissionsGrid}>
              {Object.entries(formData.permissions).map(([key, value]) => (
                <label key={key} className={styles.permissionCheckbox}>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={() => handlePermissionChange(key)}
                  />
                  <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className={styles.submitBtn}>
            <FaUserTie /> Add Manager
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddManager;