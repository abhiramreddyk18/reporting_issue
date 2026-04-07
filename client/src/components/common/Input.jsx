const Input = ({ label, id, error, as = "input", ...props }) => {
  const Component = as;

  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <Component id={id} className="input" {...props} />
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
};

export default Input;
