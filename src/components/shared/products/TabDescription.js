import React from "react";

const TabDescription = ({ product }) => {
  const { title, longDesc, highlights } = product ? product : {};
  return (
    <div className="ltn__shop-details-tab-content-inner">
      <h4 className="title-2">{title}</h4>
      {longDesc?.map((paragraph, idx) => (
        <p key={idx}>{paragraph}</p>
      ))}
      {highlights?.length ? (
        <>
          <h5 className="mt-30 mb-20">Product Details</h5>
          <div className="table-responsive">
            <table className="table">
              <tbody>
                {highlights.map(([label, value], idx) => (
                  <tr key={idx}>
                    <td style={{ width: "30%" }}>
                      <strong>{label}</strong>
                    </td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        ""
      )}
    </div>
  );
};

export default TabDescription;
