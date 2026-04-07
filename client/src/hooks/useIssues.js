import { useEffect, useState } from "react";

import { fetchIssues } from "../services/issueService.js";

const useIssues = (params) => {
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadIssues = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchIssues(params);

        if (isMounted) {
          setIssues(data.issues || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.response?.data?.message || "Failed to load issues");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadIssues();

    return () => {
      isMounted = false;
    };
  }, [params?.category, params?.status]);

  return {
    issues,
    isLoading,
    error,
    setIssues
  };
};

export default useIssues;
