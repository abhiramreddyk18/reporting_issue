import api from "./api.js";

export const fetchIssues = async (params = {}) => {
  const { data } = await api.get("/issues", { params });
  return data;
};

export const fetchMyIssues = async () => {
  const { data } = await api.get("/issues/mine");
  return data;
};

export const fetchIssueById = async (issueId) => {
  const { data } = await api.get(`/issues/${issueId}`);
  return data;
};

export const fetchNearbyIssue = async (params) => {
  const { data } = await api.get("/issues/nearby", { params });
  return data;
};

export const createIssue = async (payload) => {
  const { data } = await api.post("/issues", payload);
  return data;
};

export const addReportToIssue = async (issueId, payload) => {
  const { data } = await api.post(`/issues/${issueId}/reports`, payload);
  return data;
};

export const addCommentToIssue = async (issueId, payload) => {
  const { data } = await api.post(`/issues/${issueId}/comments`, payload);
  return data;
};

export const upvoteIssue = async (issueId) => {
  const { data } = await api.post(`/issues/${issueId}/upvote`);
  return data;
};
