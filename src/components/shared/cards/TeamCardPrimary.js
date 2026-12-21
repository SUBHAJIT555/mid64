import Image from "next/image";
import React from "react";

const TeamCardPrimary = ({ teamSingle, isPrimary }) => {
  const { id, name, img, desig, duration } = teamSingle;
  return (
    <div className="ltn__team-item">
      <div className="team-img">
        <Image src={img} alt="Image" width={400} height={400} />
      </div>
      <div className="team-info">
        <h6 className="ltn__secondary-color">
          {isPrimary ? (
            desig
          ) : (
            <>
              {" "}
              {"//"} {desig} {"//"}
            </>
          )}
        </h6>
        <h4>{name}</h4>
      </div>
    </div>
  );
};

export default TeamCardPrimary;
