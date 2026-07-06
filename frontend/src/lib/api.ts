import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
});

export async function createGuestSession(language = 'hi') {
  const res = await api.post('/auth/guest', { language });
  return res.data;
}

export async function sendMessage(
  message: string,
  sessionId: string | null,
  language = 'hi',
  isHelperMode = false,
  userId?: string | null
) {
  const res = await api.post('/chat/message', {
    message,
    session_id: sessionId,
    language,
    is_helper_mode: isHelperMode,
    user_id: userId,
  });
  return res.data;
}

export async function getSession(sessionId: string) {
  const res = await api.get(`/chat/session/${sessionId}`);
  return res.data;
}

export async function clearSession(sessionId: string) {
  const res = await api.delete(`/chat/session/${sessionId}`);
  return res.data;
}

export async function getSchemes(category?: string, search?: string) {
  const params: any = {};
  if (category) params.category = category;
  if (search) params.search = search;
  const res = await api.get('/schemes/', { params });
  return res.data;
}

export async function getStories(districtCode?: string) {
  const params: any = { limit: 4 };
  if (districtCode) params.district_code = districtCode;
  const res = await api.get('/stories/', { params });
  return res.data;
}

export async function getOffices(districtCode?: string, schemeCategory?: string) {
  const params: any = {};
  if (districtCode) params.district_code = districtCode;
  if (schemeCategory) params.scheme_category = schemeCategory;
  const res = await api.get('/offices/', { params });
  return res.data;
}

export async function createApplication(userId: string, schemeId: string, schemeName: string) {
  const res = await api.post('/applications/', {
    user_id: userId,
    scheme_id: schemeId,
    scheme_name: schemeName,
  });
  return res.data;
}

export async function getUserApplications(userId: string) {
  const res = await api.get(`/applications/user/${userId}`);
  return res.data;
}

export async function updateApplicationStatus(appId: string, status: string, rejectionReason?: string) {
  const res = await api.patch(`/applications/${appId}`, {
    status,
    rejection_reason: rejectionReason,
  });
  return res.data;
}

export async function explainRejection(rejectionText: string, language = 'hi', schemeName?: string) {
  const res = await api.post('/applications/explain-rejection', {
    rejection_text: rejectionText,
    language,
    scheme_name: schemeName,
  });
  return res.data;
}

export async function verifyDocument(imageB64: string, documentType: string, userName?: string) {
  const res = await api.post('/documents/verify', {
    image_b64: imageB64,
    document_type: documentType,
    user_name: userName,
  });
  return res.data;
}

export async function generateChecklistPDF(userName: string, schemes: any[], language = 'en') {
  const res = await api.post('/documents/checklist/pdf', {
    user_name: userName,
    schemes,
    language,
  }, { responseType: 'blob' });
  return res.data;
}

export async function updateProfile(userId: string, data: any) {
  const res = await api.patch(`/auth/profile/${userId}`, data);
  return res.data;
}

export async function upgradeGuestSession(sessionId: string, phone: string, name?: string) {
  const res = await api.post('/auth/upgrade', {
    session_id: sessionId,
    phone,
    name,
  });
  return res.data;
}
