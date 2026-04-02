import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FaEnvelope,
  FaLock,
  FaPhoneAlt ,
  FaGoogle,
  FaFacebookF,
  FaGithub,
  FaEye,
  FaEyeSlash,
  FaUser
} from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import { FiUser } from 'react-icons/fi';
import styles from '../style/LoginPage.module.css';

import { MdCall } from "react-icons/md";
import { useGetMeQuery, useLoginMutation } from '../Redux/api';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '', // This can be email or phone
    password: '',
    rememberMe: false,
    loginType: 'email' // 'email' or 'phone'
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [login] = useLoginMutation()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const toggleLoginType = () => {
    setFormData(prev => ({
      ...prev,
      loginType: prev.loginType === 'email' ? 'phone' : 'email',
      username: '' // Clear input when switching
    }));
    setErrors(prev => ({ ...prev, username: '' }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const validateForm = () => {
    const newErrors = {};
    const { username, loginType } = formData;

    if (!username.trim()) {
      newErrors.username = loginType === 'email'
        ? 'Email is required'
        : 'Phone number is required';
    } else if (loginType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(username)) {
        newErrors.username = 'Please enter a valid email address';
      }
    } else if (loginType === 'phone') {
      const phoneRegex = /^[0-9]{10}$/; // Adjust based on your needs
      if (!phoneRegex.test(username.replace(/\D/g, ''))) {
        newErrors.username = 'Please enter a valid 10-digit phone number';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 4) {
      newErrors.password = 'Password must be at least 4 characters';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsLoading(true);

    const isEmail = formData.loginType === 'email';
    const loginPayload = {
      [isEmail ? 'email' : 'phone']: formData.username,
      password: formData.password,
      // rememberMe: formData.rememberMe
    };

    let data = await login(loginPayload)

    // console.log(data?.data?.token)

    if (data?.data) {
      toast.success("Login Successfully")
      // localStorage.setItem("token", data?.data?.token)
      navigate('/')


    } else {
      setIsLoading(false)
      toast.error("wrong Password")
    }


  };

  const handleSocialLogin = (provider) => {
    console.log(`Logging in with ${provider}`);
    // Implement social login logic
  };

  const formatPhoneNumber = (value) => {
    // Remove all non-digits
    const phoneNumber = value.replace(/\D/g, '');

    // Format as per requirement (e.g., (123) 456-7890)
    if (phoneNumber.length <= 3) {
      return phoneNumber;
    } else if (phoneNumber.length <= 6) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    } else {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
    }
  };

  const handleUsernameChange = (e) => {
    const { value } = e.target;

    if (formData.loginType === 'phone') {
      const formattedValue = formatPhoneNumber(value);
      setFormData(prev => ({
        ...prev,
        username: formattedValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        username: value
      }));
    }

    if (errors.username) {
      setErrors(prev => ({ ...prev, username: '' }));
    }
  };

  const token = localStorage.getItem("token");

  const { data , isLoading:loading } = useGetMeQuery(undefined, {
    skip: !token, // token nahi hai to API call mat karo
  });

  useEffect(() => {
    if (data) {
      navigate("/"); // ya "/home"
    }
  }, [data, navigate]);

  const getInputType = () => {
    if (formData.loginType === 'email') return 'email';
    return 'tel';
  };

  const getPlaceholder = () => {
    if (formData.loginType === 'email') return 'Enter your email';
    return 'Enter your phone number';
  };

  const getIcon = () => {
    return formData.loginType === 'email' ?
      <FaEnvelope className={styles.inputIcon} /> :
      <MdCall className={styles.inputIcon} />;
  };

  if (loading) return <div>Checking login...</div>;

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.loginHeader}>
          <div className={styles.logoContainer}>
            {/* <FiUser  /> */}
            <img src='/assets/logo.png' alt='veerLogo' className={styles.logoIcon} />
          </div>
          {/* <h1 className={styles.title}>Welcome Back</h1>
          <p className={styles.subtitle}>Sign in to your account</p> */}
        </div>

        <form onSubmit={handleSubmit} className={styles.loginForm}>
          {errors.submit && (
            <div className={styles.errorMessage}>
              {errors.submit}
            </div>
          )}

          <div className={styles.loginTypeToggle}>
            <button
              type="button"
              className={`${styles.toggleButton} ${formData.loginType === 'email' ? styles.active : ''}`}
              onClick={toggleLoginType}
              disabled={isLoading}
            >
              <FaEnvelope /> Email
            </button>
            <button
              type="button"
              className={`${styles.toggleButton} ${formData.loginType === 'phone' ? styles.active : ''}`}
              onClick={toggleLoginType}
              disabled={isLoading}
            >
              <MdCall /> Phone
            </button>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="username" className={styles.label}>
              {formData.loginType === 'email' ? 'Email Address' : 'Phone Number'}
            </label>
            <div className={styles.inputWrapper}>
              {getIcon()}
              <input
                type={getInputType()}
                id="username"
                name="username"
                value={formData.username}
                onChange={handleUsernameChange}
                className={`${styles.input} ${styles.inputWithIcon} ${errors.username ? styles.inputError : ''}`}
                placeholder={getPlaceholder()}
                disabled={isLoading}
                pattern={formData.loginType === 'phone' ? "[0-9()-]*" : undefined}
              />
            </div>
            {errors.username && (
              <span className={styles.errorText}>{errors.username}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <div className={styles.labelContainer}>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
              {/* <Link to="/forgot-password" className={styles.forgotLink}>
                Forgot password?
              </Link> */}
            </div>
            <div className={styles.inputWrapper}>
              <FaLock className={styles.inputIcon} />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputWithIcon} ${errors.password ? styles.inputError : ''}`}
                placeholder="Enter your password"
                disabled={isLoading}
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={togglePasswordVisibility}
                disabled={isLoading}
              >
                {showPassword ?
                  <FaEyeSlash className={styles.eyeIcon} /> :
                  <FaEye className={styles.eyeIcon} />
                }
              </button>
            </div>
            {errors.password && (
              <span className={styles.errorText}>{errors.password}</span>
            )}
          </div>

          {/* <div className={styles.rememberMe}>
            <input
              type="checkbox"
              id="rememberMe"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className={styles.checkbox}
              disabled={isLoading}
            />
            <label htmlFor="rememberMe" className={styles.rememberLabel}>
              Remember me
            </label>
          </div> */}

          <button
            type="submit"
            className={styles.loginButton}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className={styles.buttonLoading}>
                <span className={styles.spinner}></span>
                Signing in...
              </span>
            ) : (
              <>
                <FaUser className={styles.buttonIcon} />
                Sign In
              </>
            )}
          </button>

          {/* <div className={styles.divider}>
            <span className={styles.dividerText}>Or continue with</span>
          </div>

          <div className={styles.socialButtons}>
            <button
              type="button"
              className={`${styles.socialButton} ${styles.googleButton}`}
              onClick={() => handleSocialLogin('google')}
              disabled={isLoading}
            >
              <FcGoogle className={styles.socialIcon} />
              <span>Google</span>
            </button>
            
            <button
              type="button"
              className={`${styles.socialButton} ${styles.facebookButton}`}
              onClick={() => handleSocialLogin('facebook')}
              disabled={isLoading}
            >
              <FaFacebookF className={styles.socialIcon} />
              <span>Facebook</span>
            </button>
            
            <button
              type="button"
              className={`${styles.socialButton} ${styles.githubButton}`}
              onClick={() => handleSocialLogin('github')}
              disabled={isLoading}
            >
              <FaGithub className={styles.socialIcon} />
              <span>GitHub</span>
            </button>
          </div>

          <div className={styles.signupLink}>
            <p>
              Don't have an account?{' '}
              <Link to="/register" className={styles.signupText}>
                Sign up
              </Link>
            </p>
          </div> */}
        </form>
      </div>
    </div>
  );
};

export default LoginPage;