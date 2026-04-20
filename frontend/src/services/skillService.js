import api from "./api";

export async function listSkills() {
  const { data } = await api.get("/skills");
  return data;
}

export async function createSkill(payload) {
  const { data } = await api.post("/skills", payload);
  return data;
}

export async function updateSkill(id, payload) {
  const { data } = await api.put(`/skills/${id}`, payload);
  return data;
}

export async function deleteSkill(id) {
  const { data } = await api.delete(`/skills/${id}`);
  return data;
}

export async function addLevel(skillId, payload) {
  const { data } = await api.post(`/skills/${skillId}/levels`, payload);
  return data;
}

export async function updateLevel(skillId, levelId, payload) {
  const { data } = await api.put(`/skills/${skillId}/levels/${levelId}`, payload);
  return data;
}

export async function deleteLevel(skillId, levelId) {
  const { data } = await api.delete(`/skills/${skillId}/levels/${levelId}`);
  return data;
}
