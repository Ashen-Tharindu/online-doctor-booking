import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { doctorAPI, appointmentAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Calendar, Clock, User, CheckCircle, XCircle, Edit, Settings } from 'lucide-react';
import { format } from 'date-fns';

const DoctorDashboard = () => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const queryClient = useQueryClient();

  // Fetch doctor's appointments
  const { data: appointmentsData, isLoading } = useQuery(
    ['doctorAppointments', selectedDate],
    () => doctorAPI.getMyAppointments({ date: selectedDate })
  );

  // Update appointment status mutation
  const updateStatusMutation = useMutation(
    ({ id, status, notes, prescription }) =>
      appointmentAPI.updateAppointmentStatus(id, { status, notes, prescription }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['doctorAppointments']);
        toast.success('Appointment updated successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update appointment');
      }
    }
  );

  const handleStatusUpdate = (appointmentId, newStatus) => {
    let notes = '';
    let prescription = '';

    if (newStatus === 'completed') {
      notes = prompt('Enter consultation notes (optional):') || '';
      prescription = prompt('Enter prescription (optional):') || '';
    }

    updateStatusMutation.mutate({
      id: appointmentId,
      status: newStatus,
      notes,
      prescription
    });
  };

  const appointments = appointmentsData?.data.appointments || [];
  const todayAppointments = appointments.filter(apt => apt.status !== 'cancelled');

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Doctor Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <Calendar className="text-blue-600 mr-3" size={24} />
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {todayAppointments.length}
                </h3>
                <p className="text-gray-600">Today's Appointments</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <CheckCircle className="text-green-600 mr-3" size={24} />
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {appointments.filter(apt => apt.status === 'completed').length}
                </h3>
                <p className="text-gray-600">Completed</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center">
              <Clock className="text-yellow-600 mr-3" size={24} />
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {appointments.filter(apt => apt.status === 'pending').length}
                </h3>
                <p className="text-gray-600">Pending</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <button
              onClick={() => setShowAvailabilityModal(true)}
              className="flex items-center text-left w-full"
            >
              <Settings className="text-purple-600 mr-3" size={24} />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
                <p className="text-gray-600 text-sm">Manage availability</p>
              </div>
            </button>
          </div>
        </div>

        {/* Date Filter */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Appointments for {format(new Date(selectedDate), 'EEEE, MMMM dd, yyyy')}
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments scheduled</h3>
            <p className="text-gray-600">No appointments for the selected date</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {appointments
              .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time))
              .map((appointment) => (
                <div key={appointment.appointment_id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {appointment.Patient.User.name}
                        </h3>
                        <span className={`px-3 py-1 text-sm rounded-full font-medium ${getStatusColor(appointment.status)}`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center text-gray-600">
                          <Clock className="mr-2" size={16} />
                          {appointment.appointment_time.slice(0, 5)}
                        </div>
                        <div className="flex items-center text-gray-600">
                          <User className="mr-2" size={16} />
                          {appointment.consultation_type}
                        </div>
                        <div className="text-gray-600">
                          📞 {appointment.Patient.User.phone}
                        </div>
                      </div>

                      {appointment.symptoms && (
                        <div className="bg-blue-50 p-3 rounded-lg mb-3">
                          <p className="text-sm">
                            <strong className="text-gray-700">Symptoms:</strong>
                            <span className="text-gray-600 ml-2">{appointment.symptoms}</span>
                          </p>
                        </div>
                      )}

                      {appointment.notes && (
                        <div className="bg-gray-50 p-3 rounded-lg mb-3">
                          <p className="text-sm">
                            <strong className="text-gray-700">Notes:</strong>
                            <span className="text-gray-600 ml-2">{appointment.notes}</span>
                          </p>
                        </div>
                      )}

                      {appointment.prescription && (
                        <div className="bg-green-50 p-3 rounded-lg mb-3">
                          <p className="text-sm">
                            <strong className="text-gray-700">Prescription:</strong>
                            <span className="text-gray-600 ml-2">{appointment.prescription}</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2 ml-4">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(appointment.appointment_id, 'confirmed')}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                          >
                            <CheckCircle className="mr-1" size={16} />
                            Confirm
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(appointment.appointment_id, 'cancelled')}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
                          >
                            <XCircle className="mr-1" size={16} />
                            Cancel
                          </button>
                        </>
                      )}
                      
                      {appointment.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatusUpdate(appointment.appointment_id, 'completed')}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                        >
                          <CheckCircle className="mr-1" size={16} />
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;