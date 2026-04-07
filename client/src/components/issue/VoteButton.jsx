import Button from "../common/Button.jsx";

const VoteButton = ({ onClick, isSubmitting }) => (
  <Button onClick={onClick} disabled={isSubmitting}>
    {isSubmitting ? "Saving vote..." : "Upvote issue"}
  </Button>
);

export default VoteButton;
