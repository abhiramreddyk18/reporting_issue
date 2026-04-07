import api from "./api.js";

export const fetchAdminIssues = async (params = {}) => {
  const { data } = await api.get("/admin/issues", { params });
  return data;
};

export const updateIssueStatus = async (issueId, payload) => {
  const { data } = await api.patch(`/admin/issues/${issueId}/status`, payload);
  return data;
};
