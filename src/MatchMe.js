import React, { memo } from "react";
import "./MatchMe.css";

const MatchMe = ({ color }) => {
  return (
    <div>
      <button className="Match" style={{ backgroundColor: color }}>
        Match Me
      </button>
    </div>
  );
};

export default memo(MatchMe);
