'use client'

import React, { useState } from 'react';

const BookAppointment = ({ onClose }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    service: '',
    doctor: '',
    appointment_date: '',
    appointment_time: '',
    notes: '',
  });

  const [statusMessage, setStatusMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMessage('');
    
    try {
      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }
      
      const data = await response.json();
      
      setIsSuccess(true);
      setStatusMessage(`Appointment booked successfully! ID: ${data.appointmentId}`);
      
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        service: '',
        doctor: '',
        appointment_date: '',
        appointment_time: '',
        notes: '',
      });
      
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (err) {
      setIsSuccess(false);
      if (err instanceof Error) {
        setStatusMessage(`Failed to book appointment: ${err.message}`);
      } else {
        setStatusMessage('Failed to book appointment. Please try again later.');
      }
      console.error('Booking error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const services = [
    'Cleaning',
    'Checkup',
    'Filling',
    'Root Canal',
    'Extraction'
  ];

  // Blue theme professional styles
  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 40, 0.7)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
    },
    modal: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
      padding: '30px',
      borderRadius: '12px',
      width: '90%',
      maxWidth: '480px',
      position: 'relative',
      boxShadow: '0 10px 30px rgba(0, 50, 150, 0.2)',
      border: '1px solid #e1e5ff',
      maxHeight: '90vh',
      overflowY: 'auto',
    },
    closeButton: {
      position: 'absolute',
      top: '15px',
      right: '20px',
      background: 'transparent',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#4a6cf7',
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease',
    },
    header: {
      marginBottom: '25px',
      textAlign: 'center',
      borderBottom: '2px solid #4a6cf7',
      paddingBottom: '15px',
    },
    title: {
      margin: '0 0 8px 0',
      fontSize: '28px',
      fontWeight: '600',
      color: '#2d3a6d',
      background: 'linear-gradient(135deg, #4a6cf7 0%, #2d3a6d 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    subtitle: {
      margin: 0,
      fontSize: '14px',
      color: '#6b7280',
      fontWeight: '400',
    },
    serverStatus: {
      padding: '8px 12px',
      fontSize: '12px',
      textAlign: 'center',
      borderRadius: '6px',
      marginBottom: '15px',
      backgroundColor: serverStatus?.includes('Connected') ? '#e7f4ff' : '#ffe7e7',
      color: serverStatus?.includes('Connected') ? '#1e6fbb' : '#bb1e1e',
      border: `1px solid ${serverStatus?.includes('Connected') ? '#b3d9ff' : '#ffb3b3'}`,
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '18px',
    },
    formGroup: {
      marginBottom: '5px',
    },
    label: {
      display: 'block',
      marginBottom: '6px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #d1d5ff',
      borderRadius: '8px',
      fontSize: '15px',
      transition: 'all 0.3s ease',
      backgroundColor: '#fafbff',
      color: '#374151',
    },
    textarea: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #d1d5ff',
      borderRadius: '8px',
      fontSize: '15px',
      minHeight: '100px',
      resize: 'vertical',
      transition: 'all 0.3s ease',
      backgroundColor: '#fafbff',
      color: '#374151',
      fontFamily: 'inherit',
    },
    select: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #d1d5ff',
      borderRadius: '8px',
      fontSize: '15px',
      transition: 'all 0.3s ease',
      backgroundColor: '#fafbff',
      color: '#374151',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '10px',
    },
    submitButton: {
      flex: 2,
      padding: '14px',
      background: 'linear-gradient(135deg, #4a6cf7 0%, #3a5bd9 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(74, 108, 247, 0.3)',
    },
    testButton: {
      flex: 1,
      padding: '14px',
      backgroundColor: 'transparent',
      color: '#4a6cf7',
      border: '2px solid #4a6cf7',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
    },
    statusMessage: {
      padding: '12px 15px',
      margin: '15px 0',
      textAlign: 'center',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      backgroundColor: '#e7f4ff',
      color: '#1e6fbb',
      border: '1px solid #b3d9ff',
    },
  };
  
  // Add hover effects
  const hoverStyles = {
    closeButton: {
      backgroundColor: '#f0f4ff',
      transform: 'scale(1.1)',
    },
    input: {
      borderColor: '#4a6cf7',
      backgroundColor: '#ffffff',
      boxShadow: '0 0 0 3px rgba(74, 108, 247, 0.1)',
    },
    submitButton: {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(74, 108, 247, 0.4)',
    },
    testButton: {
      backgroundColor: '#f0f4ff',
      transform: 'translateY(-2px)',
    },
  };

  const getStatusStyle = (isSuccess) => ({
    ...styles.statusMessage,
    backgroundColor: isSuccess ? '#f0f9ff' : '#fff5f5',
    color: isSuccess ? '#065f46' : '#dc2626',
    border: `1px solid ${isSuccess ? '#b3e0ff' : '#fed7d7'}`,
  });

  const testServerConnection = async () => {
    try {
      const response = await fetch('http://localhost:5000/');
      const data = await response.text();
      setServerStatus(`Connected: ${data}`);
    } catch (err) {
      setServerStatus('Connection failed');
      console.error('Server connection test failed:', err);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <button 
          onClick={onClose} 
          style={styles.closeButton}
          onMouseEnter={(e) => Object.assign(e.currentTarget.style, hoverStyles.closeButton)}
          onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.closeButton)}
        >
          ✖
        </button>

        <div style={styles.header}>
          <h2 style={styles.title}>Book Appointment</h2>
          <p style={styles.subtitle}>Schedule your visit with our healthcare professionals</p>
        </div>
        
        {serverStatus && (
          <div style={styles.serverStatus}>
            Server status: {serverStatus}
          </div>
        )}
        
        {statusMessage && (
          <div style={getStatusStyle(isSuccess)}>
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>First Name *</label>
            <input 
              type="text" 
              name="first_name" 
              placeholder="Enter your first name" 
              value={formData.first_name} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Last Name *</label>
            <input 
              type="text" 
              name="last_name" 
              placeholder="Enter your last name" 
              value={formData.last_name} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Email *</label>
            <input 
              type="email" 
              name="email" 
              placeholder="your.email@example.com" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Phone *</label>
            <input 
              type="tel" 
              name="phone" 
              placeholder="+1 (555) 123-4567" 
              value={formData.phone} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Service Type *</label>
            <select 
              name="service" 
              value={formData.service} 
              onChange={handleChange} 
              required
              style={styles.select}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.select)}
            >
              <option value="">Select a service</option>
              {services.map(service => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Preferred Doctor</label>
            <input 
              type="text" 
              name="doctor" 
              placeholder="Optional - specify preferred doctor" 
              value={formData.doctor} 
              onChange={handleChange} 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Appointment Date *</label>
            <input 
              type="date" 
              name="appointment_date" 
              value={formData.appointment_date} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Appointment Time *</label>
            <input 
              type="time" 
              name="appointment_time" 
              value={formData.appointment_time} 
              onChange={handleChange} 
              required 
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.input)}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Additional Notes</label>
            <textarea 
              name="notes" 
              placeholder="Any special requirements or notes..." 
              value={formData.notes} 
              onChange={handleChange}
              style={styles.textarea}
              onFocus={(e) => Object.assign(e.target.style, hoverStyles.input)}
              onBlur={(e) => Object.assign(e.target.style, styles.textarea)}
            ></textarea>
          </div>
          
          <div style={styles.buttonGroup}>
            <button 
              type="submit" 
              style={styles.submitButton}
              disabled={isLoading}
              onMouseEnter={(e) => !isLoading && Object.assign(e.currentTarget.style, hoverStyles.submitButton)}
              onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.submitButton)}
            >
              {isLoading ? 'Booking...' : 'Book Appointment'}
            </button>
            
            <button 
              type="button" 
              style={styles.testButton}
              onClick={testServerConnection}
              onMouseEnter={(e) => Object.assign(e.currentTarget.style, hoverStyles.testButton)}
              onMouseLeave={(e) => Object.assign(e.currentTarget.style, styles.testButton)}
            >
              Test Connection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;