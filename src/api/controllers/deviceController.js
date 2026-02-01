import asyncHandler from 'express-async-handler';
import axios from 'axios';

// @desc    Send home WiFi credentials to the pendant hotspot
// @route   POST /api/device/configure
// @access  Private
const sendWifiCredentials = asyncHandler(async (req, res) => {
  const { ssid, pass } = req.body;
  const userId = req.user.userId; // Get userId from authenticated user
  console.log('Received WiFi credentials:', { ssid, pass, userId });
  console.log('User ID:', userId);
  if (!ssid || !pass) {
    res.status(400);
    throw new Error('SSID and password are required');
  }

  try {
    // The pendant's hotspot IP is typically static
    const pendantUrl = 'http://192.168.4.1/save';
    
    const formData = new URLSearchParams();
    formData.append('ssid', ssid);
    formData.append('pass', pass);
    formData.append('userId', userId);

    const response = await axios.post(pendantUrl, formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 30000, // 10-second timeout
    });
    console.log(response);
    if (response.status === 200) {
      res.status(200).json({ message: 'Credentials sent to pendant successfully. The device will restart.' });
    } else {
      res.status(500);
      throw new Error('Pendant did not accept the credentials.');
    }
  } catch (error) {
    res.status(500);
    console.error('Error communicating with pendant:', error.message);
    throw new Error('Could not connect to the pendant hotspot. Please ensure you are connected to the pendant\'s WiFi.');
  }
});

export { sendWifiCredentials };