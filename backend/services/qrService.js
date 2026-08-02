const QRCode = require('qrcode');

class QRService {
  /**
   * Generates a Data URL (base64 image) from a text/string payload
   * @param {string} text
   * @returns {Promise<string>}
   */
  static async generateDataURL(text) {
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
      return dataUrl;
    } catch (error) {
      console.error('Error generating QR code DataURL:', error);
      throw error;
    }
  }

  /**
   * Generates a standard booking reference QR string
   * @param {number} bookingId
   * @param {string} slotNumber
   */
  static generateBookingCode(bookingId, slotNumber) {
    const timestamp = Date.now().toString().slice(-4);
    return `QR-BOOKING-${bookingId + 1000}-${slotNumber.replace(/[^A-Z0-9]/gi, '')}-${timestamp}`;
  }
}

module.exports = QRService;
