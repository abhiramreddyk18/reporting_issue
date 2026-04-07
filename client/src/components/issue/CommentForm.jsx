import { useState } from "react";

import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import { getErrorMessage } from "../../utils/helpers.js";

const CommentForm = ({ onSubmit, isSubmitting }) => {
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await onSubmit({ body });
      setBody("");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Failed to add comment"));
    }
  };

  return (
    <form className="card form-stack" onSubmit={handleSubmit}>
      <h3>Discussion</h3>
      <Input
        id="comment-body"
        label="Add your response"
        as="textarea"
        rows="4"
        placeholder="Share what you noticed, suggest a fix, or support this issue."
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      {error ? <small className="field-error">{error}</small> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Posting..." : "Post comment"}
      </Button>
    </form>
  );
};

export default CommentForm;
