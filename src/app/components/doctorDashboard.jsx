'use client'

import React, { useState, useEffect } from 'react';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/appointments');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setAppointments(data);
      setError(null);
    } catch (err) {
      if (err instanceof Error) {
        setError(`Failed to fetch appointments: ${err.message}`);
      } else {
        setError('An unknown error occurred');
      }
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (id, status) => {
    try {
      const response = await fetch(`http://localhost:5000/api/appointments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      // Update local state
      setAppointments(prev => 
        prev.map(apt => apt.id === id ? { ...apt, status } : apt)
      );
      
      // If the updated appointment is the selected one, update that too
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment({ ...selectedAppointment, status });
      }
      
    } catch (err) {
      console.error('Error updating appointment status:', err);
      alert('Failed to update appointment status');
    }
  };

  // Filter appointments
  const filteredAppointments = appointments
    .filter(apt => filter === 'all' || apt.status.toLowerCase() === filter)
    .filter(apt => !dateFilter || apt.appointment_date === dateFilter);

  // Format date for display
  const formatDate = (dateString) => {
    const options = { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Format time for display
  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const styles = {
    dashboard: {
      padding: '20px',
      backgroundColor: '#f8f9ff',
      borderRadius: '10px',
      maxWidth: '1200px',
      margin: '0 auto',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      borderBottom: '2px solid #4a6cf7',
      paddingBottom: '15px',
    },
    title: {
      fontSize: '28px',
      color: '#2d3a6d',
      margin: '0',
      fontWeight: 600,
    },
    controls: {
      display: 'flex',
      gap: '15px',
      alignItems: 'center',
    },
    filter: {
      padding: '10px 15px',
      borderRadius: '8px',
      border: '1px solid #d1d5ff',
      backgroundColor: 'white',
      fontSize: '14px',
      color: '#374151',
    },
    refreshButton: {
      padding: '10px 20px',
      backgroundColor: '#4a6cf7',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 500,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    contentArea: {
      display: 'flex',
      gap: '30px',
    },
    appointmentList: {
      flex: '1',
      maxHeight: '700px',
      overflowY: 'auto',
      backgroundColor: 'white',
      borderRadius: '10px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    },
    appointmentDetails: {
      flex: '1',
      backgroundColor: 'white',
      borderRadius: '10px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    },
    appointmentCard: {
      padding: '15px',
      marginBottom: '15px',
      borderRadius: '8px',
      border: '1px solid #e1e5ff',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    selectedCard: {
      borderColor: '#4a6cf7',
      backgroundColor: '#f0f4ff',
      boxShadow: '0 0 0 2px rgba(74, 108, 247, 0.2)',
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '10px',
    },
    patientName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#2d3a6d',
      margin: 0,
    },
    appointmentTime: {
      display: 'flex',
      gap: '8px',
      fontSize: '14px',
      color: '#6b7280',
    },
    serviceType: {
      fontSize: '14px',
      color: '#4b5563',
    },
    statusBadge: {
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      textAlign: 'center',
      display: 'inline-block',
    },
    pending: {
      backgroundColor: '#fff7ed',
      color: '#c2410c',
      border: '1px solid #ffedd5',
    },
    confirmed: {
      backgroundColor: '#ecfdf5',
      color: '#065f46',
      border: '1px solid #d1fae5',
    },
    cancelled: {
      backgroundColor: '#fef2f2',
      color: '#b91c1c',
      border: '1px solid #fee2e2',
    },
    detailHeader: {
      borderBottom: '1px solid #e5e7eb',
      paddingBottom: '15px',
      marginBottom: '20px',
    },
    detailTitle: {
      fontSize: '20px',
      color: '#2d3a6d',
      margin: '0 0 5px 0',
    },
    detailSubtitle: {
      fontSize: '14px',
      color: '#6b7280',
      margin: 0,
    },
    detailRow: {
      display: 'flex',
      marginBottom: '15px',
    },
    detailLabel: {
      width: '140px',
      fontSize: '14px',
      color: '#6b7280',
      fontWeight: 500,
    },
    detailValue: {
      fontSize: '14px',
      color: '#111827',
      flex: '1',
    },
    notes: {
      backgroundColor: '#f9fafb',
      padding: '15px',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#4b5563',
      marginTop: '15px',
      border: '1px solid #e5e7eb',
    },
    actionButtons: {
      display: 'flex',
      gap: '10px',
      marginTop: '25px',
    },
    actionButton: {
      padding: '10px 15px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      flex: '1',
      border: 'none',
    },
    confirmButton: {
      backgroundColor: '#4a6cf7',
      color: 'white',
    },
    cancelButton: {
      backgroundColor: '#ef4444',
      color: 'white',
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#6b7280',
    },
    loading: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#6b7280',
    },
    error: {
      textAlign: 'center',
      padding: '20px',
      color: '#dc2626',
      backgroundColor: '#fee2e2',
      borderRadius: '8px',
      margin: '20px 0',
    },
  };

  return (
    <div style={styles.dashboard}>
      <div style={styles.header}>
        <h1 style={styles.title}>Doctor Dashboard</h1>
        <div style={styles.controls}>
          <select 
            style={styles.filter} 
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">All Appointments</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          
          <input 
            type="date"
            style={styles.filter}
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
          />
          
          <button 
            style={styles.refreshButton}
            onClick={fetchAppointments}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 8.00001C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8.00001C2 4.6863 4.68629 2 8 2C9.88075 2 11.5719 2.86656 12.6274 4.24329" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M10.5 4.5L12.5 2.5M10.5 4.5L13.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}
      
      <div style={styles.contentArea}>
        <div style={styles.appointmentList}>
          {loading ? (
            <div style={styles.loading}>Loading appointments...</div>
          ) : filteredAppointments.length === 0 ? (
            <div style={styles.emptyState}>No appointments found</div>
          ) : (
            filteredAppointments.map(appointment => (
              <div 
                key={appointment.id} 
                style={{
                  ...styles.appointmentCard,
                  ...(selectedAppointment?.id === appointment.id ? styles.selectedCard : {})
                }}
                onClick={() => setSelectedAppointment(appointment)}
              >
                <div style={styles.cardHeader}>
                  <h3 style={styles.patientName}>{appointment.first_name} {appointment.last_name}</h3>
                  <div style={{
                    ...styles.statusBadge,
                    ...(appointment.status.toLowerCase() === 'pending' ? styles.pending : 
                        appointment.status.toLowerCase() === 'confirmed' ? styles.confirmed : 
                        styles.cancelled)
                  }}>
                    {appointment.status}
                  </div>
                </div>
                
                <div style={styles.appointmentTime}>
                  <span>📅 {formatDate(appointment.appointment_date)}</span>
                  <span>⏰ {formatTime(appointment.appointment_time)}</span>
                </div>
                
                <div style={styles.serviceType}>
                  {appointment.service}
                </div>
              </div>
            ))
          )}
        </div>

        <div style={styles.appointmentDetails}>
          {selectedAppointment ? (
            <>
              <div style={styles.detailHeader}>
                <h2 style={styles.detailTitle}>
                  Appointment Details
                </h2>
                <p style={styles.detailSubtitle}>
                  ID: {selectedAppointment.id}
                </p>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Patient</div>
                <div style={styles.detailValue}>
                  {selectedAppointment.first_name} {selectedAppointment.last_name}
                </div>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Contact</div>
                <div style={styles.detailValue}>
                  {selectedAppointment.phone} <br />
                  {selectedAppointment.email}
                </div>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Service</div>
                <div style={styles.detailValue}>
                  {selectedAppointment.service}
                </div>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Date & Time</div>
                <div style={styles.detailValue}>
                  {formatDate(selectedAppointment.appointment_date)} at {formatTime(selectedAppointment.appointment_time)}
                </div>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Requested Doctor</div>
                <div style={styles.detailValue}>
                  {selectedAppointment.doctor || 'Any available doctor'}
                </div>
              </div>
              
              <div style={styles.detailRow}>
                <div style={styles.detailLabel}>Status</div>
                <div style={styles.detailValue}>
                  <div style={{
                    ...styles.statusBadge,
                    ...(selectedAppointment.status.toLowerCase() === 'pending' ? styles.pending : 
                        selectedAppointment.status.toLowerCase() === 'confirmed' ? styles.confirmed : 
                        styles.cancelled)
                  }}>
                    {selectedAppointment.status}
                  </div>
                </div>
              </div>
              
              {selectedAppointment.notes && (
                <div style={styles.notes}>
                  <strong>Notes:</strong> <br />
                  {selectedAppointment.notes}
                </div>
              )}
              
              <div style={styles.actionButtons}>
                <button 
                  style={{...styles.actionButton, ...styles.confirmButton}}
                  onClick={() => updateAppointmentStatus(selectedAppointment.id, 'Confirmed')}
                  disabled={selectedAppointment.status === 'Confirmed'}
                >
                  Confirm
                </button>
                <button 
                  style={{...styles.actionButton, ...styles.cancelButton}}
                  onClick={() => updateAppointmentStatus(selectedAppointment.id, 'Cancelled')}
                  disabled={selectedAppointment.status === 'Cancelled'}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <div style={styles.emptyState}>
              Select an appointment to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
