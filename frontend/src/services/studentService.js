import api from "./api";

export async function createProgress(payload) {
  const { data } = await api.post("/student/progress", payload);
  return data;
}

export async function listMyProgress() {
  const { data } = await api.get("/student/progress");
  return data;
}

export async function reEvaluateProgress(progressId, payload) {
  const { data } = await api.put(`/student/progress/${progressId}/re-evaluate`, payload);
  return data;
}

export async function requestMentor(payload) {
  const { data } = await api.post("/student/mentor-requests", payload);
  return data;
}

export async function listMyMentorRequests() {
  const { data } = await api.get("/student/mentor-requests");
  return data;
}

