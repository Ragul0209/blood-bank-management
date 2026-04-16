const supabase = require('../config/supabase');

// ─── POST /api/requests ────────────────────────────────────────────────────────
const createRequest = async (req, res) => {
  try {
    const { 
        patient_name, blood_group, units, hospital_name, 
        doctor_name, contact_number, urgency, reason, city,
        latitude, longitude
    } = req.body;
    const userId = req.user.id;

    if (!patient_name || !blood_group || !units || !hospital_name || !contact_number || !city) {
      return res.status(400).json({ message: 'Missing required request fields' });
    }

    const { data: newRequest, error } = await supabase
      .from('blood_requests')
      .insert([{
        id: `REQ-${Date.now()}`,
        user_id: userId,
        patient_name,
        blood_group,
        units: parseInt(units),
        hospital_name,
        doctor_name,
        contact_number,
        urgency: urgency || 'Normal',
        reason,
        city,
        latitude: parseFloat(latitude) || null,
        longitude: parseFloat(longitude) || null,
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json({ 
      success: true,
      message: 'Blood request created successfully', 
      request: newRequest 
    });
  } catch (err) {
    console.error('[Create Request Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ─── GET /api/requests/my ──────────────────────────────────────────────────────
const getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data: requests, error } = await supabase
      .from('blood_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.status(200).json({ success: true, data: requests });
  } catch (err) {
    console.error('[Get My Requests Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ─── GET /api/requests/:id ─────────────────────────────────────────────────────
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: request, error } = await supabase
      .from('blood_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !request) return res.status(404).json({ message: 'Blood request not found' });
    return res.status(200).json({ success: true, request });
  } catch (err) {
    console.error('[Get Request By ID Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const { data: requests, error } = await supabase
      .from('blood_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.status(200).json({ success: true, data: requests });
  } catch (err) {
    console.error('[Get All Requests Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const respondToRequest = async (req, res) => {
  try {
    const { request_id, response } = req.body;
    const donor_id = req.user.id;

    if (!request_id || !['accepted', 'rejected'].includes(response)) {
      return res.status(400).json({ message: 'Invalid request_id or response' });
    }

    const { data, error } = await supabase
      .from('donor_responses')
      .upsert([{ donor_id, request_id, response }], { onConflict: ['donor_id', 'request_id'] })
      .select()
      .single();

    if (error) throw error;
    return res.status(200).json({ success: true, message: `Request ${response}`, data });
  } catch (err) {
    console.error('[Respond to Request Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const getMyResponses = async (req, res) => {
  try {
    const donor_id = req.user.id;
    const { data: responses, error } = await supabase
      .from('donor_responses')
      .select('*')
      .eq('donor_id', donor_id);

    if (error) throw error;
    return res.status(200).json({ success: true, data: responses });
  } catch (err) {
    console.error('[Get My Responses Error]', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const { sendDonorAlertEmail } = require('../utils/email');

const notifyDonor = async (req, res) => {
  try {
    const { donor_email, donor_name, request_data } = req.body;

    if (!donor_email || !request_data) {
      return res.status(400).json({ message: 'Missing donor email or request details' });
    }

    // Call the real email service
    await sendDonorAlertEmail(donor_email, donor_name, request_data);

    return res.status(200).json({ success: true, message: 'Emergency email sent to donor' });
  } catch (err) {
    console.error('[Notify Donor Error]', err.message);
    return res.status(500).json({ message: 'Failed to send emergency email alert' });
  }
};

module.exports = { 
  createRequest, getMyRequests, getRequestById, 
  getAllRequests, respondToRequest, getMyResponses,
  notifyDonor 
};
