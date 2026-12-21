import Image from "next/image";
import Link from "next/link";
import React from "react";

const TeamCard = ({ teamSingle }) => {
  const { id, name, img, desig, duration } = teamSingle;
  return (
    <div className="ltn__team-item ltn__team-item-3">
      <div className="team-img">
        <Image src={img} alt="Image" width={400} height={400} />
      </div>
      <div className="team-info">
        <h6 className="ltn__secondary-color">
          {"//"} {desig} {"//"}
        </h6>
        <h4>
          <Link href={`/team/${id}`}>{name}</Link>
        </h4>
      </div>
    </div>
  );
};

export default TeamCard;
