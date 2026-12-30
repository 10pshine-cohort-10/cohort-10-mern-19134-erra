function FormInput({ label, name, type, value, onChange, error }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        aria-invalid={error ? "true" : "false"}
      />
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}

export default FormInput;
