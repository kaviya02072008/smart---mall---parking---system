const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Starting Smart Mall Parking API Test Suite...\n');

  try {
    // 1. Health Check
    console.log('1️⃣ Testing GET /api/health...');
    const health = await axios.get(`${API_BASE}/health`);
    console.log('   ✅ Health Check:', health.data.status);

    // 2. Auth - Customer Login
    console.log('\n2️⃣ Testing Customer Login (POST /api/login)...');
    const custLogin = await axios.post(`${API_BASE}/login`, {
      email: 'customer@gmail.com',
      password: 'customer123'
    });
    const customerToken = custLogin.data.token;
    console.log('   ✅ Customer Logged In. User:', custLogin.data.user.name);

    // 3. Auth - Security Login
    console.log('\n3️⃣ Testing Security Login (POST /api/security/login)...');
    const secLogin = await axios.post(`${API_BASE}/security/login`, {
      email: 'security@mallparking.com',
      password: 'security123'
    });
    const securityToken = secLogin.data.token;
    console.log('   ✅ Security Logged In. User:', secLogin.data.user.name);

    // 4. Auth - Admin Login
    console.log('\n4️⃣ Testing Admin Login (POST /api/login)...');
    const adminLogin = await axios.post(`${API_BASE}/login`, {
      email: 'admin@mallparking.com',
      password: 'admin123'
    });
    const adminToken = adminLogin.data.token;
    console.log('   ✅ Admin Logged In. User:', adminLogin.data.user.name);

    // 5. Customer - Fetch Slots
    console.log('\n5️⃣ Testing GET /api/slots...');
    const slotsRes = await axios.get(`${API_BASE}/slots`);
    console.log('   ✅ Total Slots Retrieved:', slotsRes.data.slots.length);
    const availableSlot = slotsRes.data.slots.find(s => s.status === 'AVAILABLE');
    console.log('   ℹ️ Found Available Slot:', availableSlot.slot_number, '(ID:', availableSlot.id, ')');

    // 6. Customer - Create Booking
    console.log('\n6️⃣ Testing POST /api/book (Booking slot)...');
    const bookingRes = await axios.post(
      `${API_BASE}/book`,
      {
        slot_id: availableSlot.id,
        vehicle_number: 'KA-99-TEST-1234',
        vehicle_type: 'CAR',
        duration: 3
      },
      { headers: { Authorization: `Bearer ${customerToken}` } }
    );
    const newBooking = bookingRes.data.booking;
    console.log('   ✅ Booking Created! ID:', newBooking.id, '| Ref QR:', newBooking.qr_code);

    // 7. Customer - Fetch History
    console.log('\n7️⃣ Testing GET /api/history...');
    const historyRes = await axios.get(`${API_BASE}/history`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    console.log('   ✅ Booking History Count:', historyRes.data.history.length);

    // 8. Security - Scan QR Code
    console.log('\n8️⃣ Testing POST /api/security/scan (Verifying QR Code)...');
    const scanRes = await axios.post(
      `${API_BASE}/security/scan`,
      { qr_code: newBooking.qr_code },
      { headers: { Authorization: `Bearer ${securityToken}` } }
    );
    console.log('   ✅ QR Scan Verified for Customer:', scanRes.data.booking.customer_name);

    // 9. Security - Approve Gate Entry
    console.log('\n9️⃣ Testing POST /api/security/approve (Approving Vehicle Entry)...');
    const approveRes = await axios.post(
      `${API_BASE}/security/approve`,
      { booking_id: newBooking.id },
      { headers: { Authorization: `Bearer ${securityToken}` } }
    );
    console.log('   ✅ Entry Approved! Message:', approveRes.data.message);

    // 10. Security - Process Exit
    console.log('\n🔟 Testing POST /api/security/exit (Processing Vehicle Exit)...');
    const exitRes = await axios.post(
      `${API_BASE}/security/exit`,
      { booking_id: newBooking.id },
      { headers: { Authorization: `Bearer ${securityToken}` } }
    );
    console.log('   ✅ Exit Processed! Message:', exitRes.data.message);

    // 11. Admin - Dashboard & Analytics
    console.log('\n1️⃣1️⃣ Testing GET /api/admin/dashboard & GET /api/admin/analytics...');
    const dashRes = await axios.get(`${API_BASE}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('   ✅ Admin Stats - Total Revenue: $' + dashRes.data.stats.total_revenue);

    const analRes = await axios.get(`${API_BASE}/admin/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('   ✅ Admin Analytics - Floor Ratio Count:', analRes.data.floor_usage.length);

    console.log('\n🎉 ALL API ENDPOINT TESTS PASSED SUCCESSFULLY! 🚀\n');
  } catch (error) {
    console.error('❌ API Test Failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

runTests();
