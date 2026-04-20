import api from "./api";

export async function createProgress(payload) {
  const { data } = await api.post("/student/progress", payload);
  return data;
}

export async function listMyProgress() {
  const { data } = await api.get("/student/progress");
  return data;
}

export async function reEvaluate(id, score) {
  const { data } = await api.put(`/student/progress/${id}/re-evaluate`, { score });
  return data;
}

export async function analyzeGap(payload) {
  const { data } = await api.post("/student/analyze", payload);
  return data;
}

export async function listMentors(skill) {
  const { data } = await api.get("/student/mentors", { params: skill ? { skill } : {} });
  return data;
}

export async function requestMentor(payload) {
  const { data } = await api.post("/student/mentor-requests", payload);
  return data;
}

export async function myMentorRequests() {
  const { data } = await api.get("/student/mentor-requests");
  return data;
}
