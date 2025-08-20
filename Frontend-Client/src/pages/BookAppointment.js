import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { doctorAPI, appointmentAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Clock, CreditCard, User, FileText } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isPatient } = useAuth();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState('');

  const { register, handleSubmit, formState: { errors }, setValue } = useForm();

  // Redirect if not authenticated or not a patient
  React.useEffect(() => {
    if (!isAuthenticated || !isPatient) {
      navigate('/login');
    }
  }, [isAuthenticated, isPatient, navigate]);

  // Fetch doctor details
  const { data: doctorData, isLoading: doctorLoading } = useQuery(
    ['doctor', doctorId],
    () => doctorAPI.getDoctorById(doctorId)
  );

  // Fetch available slots
  const { data: slotsData, isLoading: slotsLoading } = useQuery(
    ['availableSlots', doctorId, selectedDate],
    () => appointmentAPI.getAvailableSlots({ doctorId, date: selectedDate }),
    {
      enabled: !!selectedDate
    }
  );

  // Book appointment mutation
  const bookAppointmentMutation = useMutation(
    appointmentAPI.createAppointment,
    {
      onSuccess: () => {
        toast.success('Appointment booked successfully!');
        navigate('/patient/dashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to book appointment');
      }
    }
  );

  const onSubmit = (data) => {
    if (!selectedTime) {
      toast.error('Please select an appointment time');
      return;
    }

    bookAppointmentMutation.mutate({
      doctor_id: parseInt(doctorId),
      appointment_date: selectedDate,
      appointment_time: selectedTime,
      consultation_type: data.consultation_type,
      symptoms: data.symptoms
    });
  };

  // Generate next 7 days for date selection
  const getNext7Days = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(new Date(), i);
      days.push({
        date: format(date, 'yyyy-MM-dd'),
        display: format(date, 'EEE, MMM dd'),
        isToday: i === 0
      });
    }
    return days;
  };

  if (doctorLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const doctor = doctorData?.data.doctor;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Doctor Info Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-start space-x-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <User size={40} />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{doctor?.User.name}</h1>
              <p className="text-blue-100 text-lg mb-1">{doctor?.specialization}</p>
              <p className="text-blue-100">{doctor?.hospital}</p>
              <div className="flex items-center mt-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                  {doctor?.experience_years} years experience
                </span>
                <span className="ml-4 text-2xl font-bold">
                  Rs. {doctor?.consultation_fee}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Date Selection */}
            <div>
              <label className="block text-lg font-medium text-gray-900 mb-4">
                <Calendar className="inline mr-2" size={20} />
                Select Date
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {getNext7Days().map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(day.date);
                      setSelectedTime(''); // Reset time when date changes
                    }}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      selectedDate === day.date
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-sm font-medium">{day.display}</div>
                    {day.isToday && (
                      <div className="text-xs text-blue-600 mt-1">Today</div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-lg font-medium text-gray-900 mb-4">
                <Clock className="inline mr-2" size={20} />
                Available Time Slots
              </label>
              
              {slotsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : slotsData?.data.availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {slotsData.data.availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`p-3 rounded-lg border-2 text-center transition-all ${
                        selectedTime === slot
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {slot.slice(0, 5)}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No available slots for selected date
                </div>
              )}
            </div>

            {/* Consultation Type */}
            <div>
              <label className="block text-lg font-medium text-gray-900 mb-4">
                Consultation Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-gray-400">
                  <input
                    type="radio"
                    value="in-person"
                    {...register('consultation_type', { required: 'Please select consultation type' })}
                    className="sr-only"
                  />
                  <div className="flex-1 text-center">
                    <div className="text-lg font-medium">In-Person</div>
                    <div className="text-sm text-gray-600">Visit the clinic</div>
                  </div>
                </label>
                <label className="flex items-center p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-gray-400">
                  <input
                    type="radio"
                    value="online"
                    {...register('consultation_type', { required: 'Please select consultation type' })}
                    className="sr-only"
                  />
                  <div className="flex-1 text-center">
                    <div className="text-lg font-medium">Online</div>
                    <div className="text-sm text-gray-600">Video consultation</div>
                  </div>
                </label>
              </div>
              {errors.consultation_type && (
                <p className="text-red-500 text-sm mt-1">{errors.consultation_type.message}</p>
              )}
            </div>

            {/* Symptoms */}
            <div>
              <label className="block text-lg font-medium text-gray-900 mb-2">
                <FileText className="inline mr-2" size={20} />
                Symptoms / Reason for Visit
              </label>
              <textarea
                {...register('symptoms', { required: 'Please describe your symptoms' })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Please describe your symptoms or reason for the visit..."
              />
              {errors.symptoms && (
                <p className="text-red-500 text-sm mt-1">{errors.symptoms.message}</p>
              )}
            </div>

            {/* Booking Summary */}
            {selectedDate && selectedTime && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3">Booking Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Doctor:</span>
                    <span className="font-medium">{doctor?.User.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium">{format(new Date(selectedDate), 'EEEE, MMMM dd, yyyy')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time:</span>
                    <span className="font-medium">{selectedTime.slice(0, 5)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Consultation Fee:</span>
                    <span className="font-medium text-lg">Rs. {doctor?.consultation_fee}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate('/doctors')}
                className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Back to Search
              </button>
              <button
                type="submit"
                disabled={!selectedTime || bookAppointmentMutation.isLoading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {bookAppointmentMutation.isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Booking...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2" size={20} />
                    Book Appointment
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;