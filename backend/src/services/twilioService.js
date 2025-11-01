/**
 * Twilio Service - Call Proxy Management
 * Created by: Soumya Suman Kar
 */

import twilio from 'twilio';
import { config } from '../config/index.js';
import { encrypt, decrypt } from '../utils/encryption.js';

// Only initialize Twilio if credentials are provided
const client = config.twilio.accountSid && config.twilio.accountSid !== 'your-twilio-account-sid'
  ? twilio(config.twilio.accountSid, config.twilio.authToken)
  : null;

/**
 * Create Twilio proxy session for anonymous calling
 */
export const createProxySession = async (ownerPhone, qrCodeId) => {
  if (!client) {
    console.warn('Twilio not configured - skipping proxy session creation');
    return {
      sessionSid: 'demo-session-' + qrCodeId,
      proxyNumber: '+1234567890',
      encryptedPhone: encrypt(ownerPhone)
    };
  }
  
  try {
    // Encrypt owner phone number
    const encryptedPhone = encrypt(ownerPhone);
    
    // Create proxy session
    const session = await client.proxy.v1
      .services(config.twilio.proxyServiceSid)
      .sessions.create({
        uniqueName: qrCodeId,
        mode: 'voice-and-message',
        ttl: 86400 // 24 hours
      });

    // Add owner as participant
    const participant = await client.proxy.v1
      .services(config.twilio.proxyServiceSid)
      .sessions(session.sid)
      .participants.create({
        identifier: ownerPhone,
        friendlyName: 'Vehicle Owner'
      });

    return {
      sessionSid: session.sid,
      proxyNumber: participant.proxyIdentifier,
      encryptedPhone
    };
  } catch (error) {
    console.error('Twilio Proxy Session Error:', error);
    throw new Error('Failed to create proxy session');
  }
};

/**
 * Initiate anonymous call to vehicle owner
 */
export const initiateCall = async (sessionSid, callerPhone, ownerPhone) => {
  if (!client) {
    console.warn('Twilio not configured - simulating call initiation');
    return {
      callSid: 'demo-call-' + Date.now(),
      status: 'initiated'
    };
  }
  
  try {
    const call = await client.calls.create({
      from: config.twilio.phoneNumber,
      to: callerPhone,
      url: `${config.frontend.url}/api/twilio/voice`,
      statusCallback: `${config.frontend.url}/api/twilio/status`,
      statusCallbackMethod: 'POST',
      statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed']
    });

    return {
      callSid: call.sid,
      status: call.status
    };
  } catch (error) {
    console.error('Twilio Call Initiation Error:', error);
    throw new Error('Failed to initiate call');
  }
};

/**
 * Handle incoming call routing
 */
export const handleCallRouting = (ownerPhone) => {
  if (!client) {
    // Return simple TwiML for demo
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Twilio not configured. Demo mode.</Say>
</Response>`;
  }
  
  const twiml = new twilio.twiml.VoiceResponse();
  
  twiml.say({
    voice: 'alice',
    language: 'en-US'
  }, 'Connecting you to the vehicle owner. Please wait.');

  twiml.dial({
    callerId: config.twilio.phoneNumber,
    timeout: 30,
    answerOnBridge: true
  }, ownerPhone);

  twiml.say({
    voice: 'alice',
    language: 'en-US'
  }, 'The owner is not available. Goodbye.');

  return twiml.toString();
};

/**
 * Send SMS notification to vehicle owner
 */
export const sendSMS = async (toPhone, message) => {
  if (!client) {
    console.warn('Twilio not configured - SMS not sent');
    return { messageSid: 'demo-sms', status: 'sent' };
  }
  
  try {
    const sms = await client.messages.create({
      from: config.twilio.phoneNumber,
      to: toPhone,
      body: message
    });

    return {
      messageSid: sms.sid,
      status: sms.status
    };
  } catch (error) {
    console.error('Twilio SMS Error:', error);
    throw new Error('Failed to send SMS');
  }
};

/**
 * End proxy session
 */
export const endProxySession = async (sessionSid) => {
  if (!client) return true;
  
  try {
    await client.proxy.v1
      .services(config.twilio.proxyServiceSid)
      .sessions(sessionSid)
      .update({ status: 'closed' });

    return true;
  } catch (error) {
    console.error('Twilio Session End Error:', error);
    return false;
  }
};

/**
 * Get call details
 */
export const getCallDetails = async (callSid) => {
  if (!client) return null;
  
  try {
    const call = await client.calls(callSid).fetch();
    
    return {
      sid: call.sid,
      status: call.status,
      duration: call.duration,
      startTime: call.startTime,
      endTime: call.endTime
    };
  } catch (error) {
    console.error('Twilio Get Call Details Error:', error);
    return null;
  }
};
