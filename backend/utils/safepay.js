const Safepay = require('@sfpy/node-core');

const safepay = Safepay(process.env.SAFEPAY_SECRET_KEY, {
  authType: 'secret',
  host: process.env.SAFEPAY_BASE_URL // https://sandbox.api.getsafepay.com
});

const createCharge = async ({ amount, currency = 'PKR', orderId, customerEmail }) => {
  try {
    const response = await safepay.payments.session.setup({
      merchant_api_key: process.env.SAFEPAY_API_KEY,
      intent: 'CYBERSOURCE',
      mode: 'payment',
      currency,
      amount,
      metadata: {
        order_id: orderId,
        customer_email: customerEmail
      }
    });
    return response;
  } catch (err) {
    console.error('Safepay createCharge error:', JSON.stringify(err.response?.data || err.message || err));
    throw err;
  }
};

const verifyCharge = async (trackerToken) => {
  try {
    const response = await safepay.reporter.payments.fetch(trackerToken, {
      merchant_api_key: process.env.SAFEPAY_API_KEY
    });
    return response;
  } catch (err) {
    console.error('Safepay verifyCharge error:', JSON.stringify(err.response?.data || err.message || err));
    throw err;
  }
};

module.exports = { createCharge, verifyCharge };