const Modal = ({ title, children, onClose }) => (
  <div className="modal-backdrop" onClick={onClose} role="presentation">
    <div className="modal-card" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
      <div className="modal-header">
        <h3>{title}</h3>
        <button type="button" className="text-button" onClick={onClose}>
          Close
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
