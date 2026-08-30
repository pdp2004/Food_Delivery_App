import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const Verify = () => {
  const [searchParams] = useSearchParams();
  const success = searchParams.get('success');
  const orderId = searchParams.get('orderId');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const res = await axios.post('/api/orders/verify', {
          success,
          orderId,
        });
        if (res.data?.success) {
          navigate('/orders');
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error('Error verifying payment:', err);
        navigate('/');
      }
    };
    if (orderId && success !== null) {
      verifyPayment();
    } else {
      navigate('/');
    }
  }, [success, orderId, navigate]);

  return (
    <div className="container text-center" style={{ padding: '120px 0', minHeight: '60vh' }}>
      <i className="fas fa-spinner fa-spin fa-3x text-danger"></i>
      <p style={{ marginTop: '20px', color: '#495057', fontSize: '1.2rem', fontWeight: 500 }}>
        Verifying your payment, please do not close or refresh this page...
      </p>
    </div>
  );
};

export default Verify;
