// src/Button.js
import React from "react";
import "./Button.css";

const Button = ({ label, color, onClick }) => {
  return (
    <button className="randoButts" onClick={onClick} style={{ backgroundColor: color }}>
      {label}
    </button>
  );
};

export default Button;
