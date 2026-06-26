import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking'); // checking | success | failed | cancelled

  useEffect(() => {
    let isMounted = true;

    const verify = async () => {
      const paymentId = searchParams.get('paymentId');
      const returnedStatus = searchParams.get('status');

      if (!paymentId) {
        if (isMounted) setStatus('failed');
        return;
      }

      if (returnedStatus === 'cancel') {
        if (isMounted) setStatus('cancelled');
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          `http://localhost:3000/api/consultations/consultation/payment/${paymentId}/verify`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!isMounted) return;
        setStatus(res.data.success ? 'success' : 'failed');
      } catch (err) {
        if (isMounted) setStatus('failed');
        console.log(err)
      }
    };

    verify();
    return () => { isMounted = false; };
  }, [searchParams]);

  useEffect(() => {
    if (status === 'success' || status === 'cancelled' || status === 'failed') {
      const timer = setTimeout(() => {
        navigate('/user-dashboard/experts');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 max-w-sm w-full text-center space-y-4">
        {status === 'checking' && (
          <>
            <FaSpinner className="animate-spin text-green-600 mx-auto w-10 h-10" />
            <p className="font-bold text-slate-800 dark:text-white">Verifying your payment…</p>
          </>
        )}
        {status === 'success' && (
          <>
            <FaCheckCircle className="text-green-600 mx-auto w-12 h-12" />
            <p className="font-bold text-slate-800 dark:text-white text-lg">Payment Successful!</p>
            <p className="text-sm text-gray-500">Your plan has been activated. Redirecting…</p>
          </>
        )}
        {status === 'failed' && (
          <>
            <FaTimesCircle className="text-red-600 mx-auto w-12 h-12" />
            <p className="font-bold text-slate-800 dark:text-white text-lg">Payment Failed</p>
            <p className="text-sm text-gray-500">Something went wrong. Redirecting back…</p>
          </>
        )}
        {status === 'cancelled' && (
          <>
            <FaTimesCircle className="text-orange-500 mx-auto w-12 h-12" />
            <p className="font-bold text-slate-800 dark:text-white text-lg">Payment Cancelled</p>
            <p className="text-sm text-gray-500">No charge was made. Redirecting back…</p>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;