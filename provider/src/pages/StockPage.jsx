import React, {
  useEffect,
  useState,
} from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API_BASE =
  "http://localhost:5000/api";

const StockPage = () => {
  const { token } =
    useBusinessAuth();

  const [rows, setRows] =
    useState([]);

  useEffect(() => {
    if (!token) return;

    axios
      .get(`${API_BASE}/stock`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) =>
        setRows(res.data)
      )
      .catch(console.error);
  }, [token]);

  const grouped = rows.reduce(
    (acc, row) => {
      if (!acc[row.itemName]) {
        acc[row.itemName] = [];
      }

      acc[row.itemName].push(row);

      return acc;
    },
    {}
  );

  return (
    <div className="dashboard">
      <h2>
        Stock By FIFO Batches
      </h2>

      {Object.entries(
        grouped
      ).map(([item, batches]) => {
        const totalQty =
          batches.reduce(
            (sum, b) =>
              sum +
              b.quantityAvailable,
            0
          );

        return (
          <div
            key={item}
            className="card"
          >
            <h3>
              {item}
            </h3>

            <p>
              Total Stock:
              {" "}
              {totalQty}
            </p>

            <table>
              <thead>
                <tr>
                  <th>
                    Purchase Date
                  </th>
                  <th>
                    Available
                  </th>
                  <th>
                    Original
                  </th>
                  <th>
                    Sold
                  </th>
                  <th>
                    Cost
                  </th>
                </tr>
              </thead>

              <tbody>
                {batches.map(
                  (batch, idx) => (
                    <tr
                      key={`${batch.stockId}-${idx}`}
                    >
                      <td>
                        {new Date(
                          batch.purchaseDate
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        {
                          batch.quantityAvailable
                        }
                      </td>

                      <td>
                        {
                          batch.originalQuantity
                        }
                      </td>

                      <td>
                        {
                          batch.soldQuantity
                        }
                      </td>

                      <td>
                        {batch.unitCost.toFixed(
                          2
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
};

export default StockPage;