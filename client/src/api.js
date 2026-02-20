const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Quiz
  getQuestions: (subject, grade) => request(`/quiz/questions?subject=${subject}&grade=${grade}`),
  submitQuiz: (data) => request('/quiz/submit', { method: 'POST', body: JSON.stringify(data) }),

  // Games
  gameStatus: (subject, grade) => request(`/games/status?subject=${subject}&grade=${grade}`),
  recordGame: (data) => request('/games/record', { method: 'POST', body: JSON.stringify(data) }),
  saveGameResult: (data) => request('/games/result', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request('/games/profile'),
  devRecordGame: (data) => request('/games/dev-record', { method: 'POST', body: JSON.stringify(data) }),

  // Drawings
  getDrawingCategories: () => request('/drawings/categories'),
  getSketches: (category) => request(`/drawings/sketches/${category}`),
  saveDrawing: (data) => request('/drawings/save', { method: 'POST', body: JSON.stringify(data) }),
  getMyDrawings: () => request('/drawings/my-drawings'),
  loadDrawing: (id) => request(`/drawings/load/${id}`),
  deleteDrawing: (id) => request(`/drawings/${id}`, { method: 'DELETE' }),
};
